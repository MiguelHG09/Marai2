import * as Calendar from 'expo-calendar';

import { supabase } from '../supabase';

export type CalendarSyncStatus =
    | 'success'
    | 'permission_denied'
    | 'no_calendars'
    | 'no_events'
    | 'up_to_date';

export interface CalendarSyncResult {
    status: CalendarSyncStatus;
    readCount: number;
    insertedCount: number;
    syncedAt: string;
}

type CalendarEventInsert = {
    user_id: string;
    event_title: string;
    event_description: string | null;
    start_time: string;
    end_time: string;
    duration_minutes: number;
};

const normalizeDate = (value: string | Date): string => {
    return new Date(value).toISOString();
};

const canonicalTimestamp = (value: string | Date): string => {
    if (value instanceof Date) {
        return value.toISOString().slice(0, 16);
    }

    return value.trim().replace(' ', 'T').slice(0, 16);
};

const createEventKey = (
    title: string,
    startTime: string | Date,
    endTime: string | Date,
): string => {
    return [
        title.trim().toLocaleLowerCase(),
        canonicalTimestamp(startTime),
        canonicalTimestamp(endTime),
    ].join('|');
};

export const calendarService = {
    async syncUpcomingEvents(userId: string): Promise<CalendarSyncResult> {
        if (!userId) {
            throw new Error('No se encontró el usuario autenticado.');
        }

        const syncedAt = new Date().toISOString();

        const permission = await Calendar.requestCalendarPermissions();

        if (!permission.granted) {
            return {
                status: 'permission_denied',
                readCount: 0,
                insertedCount: 0,
                syncedAt,
            };
        }

        const calendars = await Calendar.getCalendars(
            Calendar.EntityTypes.EVENT,
        );

        if (calendars.length === 0) {
            return {
                status: 'no_calendars',
                readCount: 0,
                insertedCount: 0,
                syncedAt,
            };
        }

        const startDate = new Date();
        startDate.setHours(0, 0, 0, 0);

        const endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + 7);

        const events = await Calendar.listEvents(
            calendars,
            startDate,
            endDate,
        );

        if (events.length === 0) {
            return {
                status: 'no_events',
                readCount: 0,
                insertedCount: 0,
                syncedAt,
            };
        }

        const startRange = startDate.toISOString();
        const endRange = endDate.toISOString();

        const { data: existingEvents, error: fetchError } = await supabase
            .schema('health')
            .from('calendar_events_logs')
            .select('event_title, start_time, end_time')
            .eq('user_id', userId)
            .lt('start_time', endRange)
            .gt('end_time', startRange);

        if (fetchError) {
            throw new Error(
                `No se pudieron consultar los eventos guardados: ${fetchError.message}`,
            );
        }

        const knownKeys = new Set<string>();

        for (const event of existingEvents ?? []) {
            knownKeys.add(
                createEventKey(
                    event.event_title,
                    event.start_time,
                    event.end_time,
                ),
            );
        }

        const rowsToInsert: CalendarEventInsert[] = [];

        for (const event of events) {
            const startTime = normalizeDate(event.startDate);
            const endTime = normalizeDate(event.endDate);

            const startMilliseconds = new Date(startTime).getTime();
            const endMilliseconds = new Date(endTime).getTime();

            if (
                Number.isNaN(startMilliseconds) ||
                Number.isNaN(endMilliseconds) ||
                endMilliseconds < startMilliseconds
            ) {
                continue;
            }

            const eventTitle = event.title?.trim() || 'Sin título';
            const eventKey = createEventKey(
                eventTitle,
                startTime,
                endTime,
            );

            if (knownKeys.has(eventKey)) {
                continue;
            }

            knownKeys.add(eventKey);

            rowsToInsert.push({
                user_id: userId,
                event_title: eventTitle,
                event_description: event.notes?.trim() || null,
                start_time: startTime,
                end_time: endTime,
                duration_minutes: Math.round(
                    (endMilliseconds - startMilliseconds) / 60000,
                ),
            });
        }

        if (rowsToInsert.length === 0) {
            return {
                status: 'up_to_date',
                readCount: events.length,
                insertedCount: 0,
                syncedAt,
            };
        }

        const { error: insertError } = await supabase
            .schema('health')
            .from('calendar_events_logs')
            .insert(rowsToInsert);

        if (insertError) {
            throw new Error(
                `No se pudieron guardar los eventos: ${insertError.message}`,
            );
        }

        return {
            status: 'success',
            readCount: events.length,
            insertedCount: rowsToInsert.length,
            syncedAt,
        };
    },
};