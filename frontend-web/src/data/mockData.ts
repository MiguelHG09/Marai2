import { MetricsData, DayClick, Service, ServiceConversion } from '../types/dashboard.types';

export const metricsData: MetricsData = {
  impressions: {
    title: 'Impresiones',
    value: 1243,
    change: '+12% vs semana anterior',
    isPositive: true,
    variant: 'amber'
  },
  ctr: {
    title: 'Clics CTR',
    value: '8.4%',
    change: '+2.1% vs semana anterior',
    isPositive: true,
    variant: 'amber'
  },
  conversions: {
    title: 'Conversiones',
    value: 23,
    change: '+5 nuevas esta semana',
    isPositive: true,
    variant: 'teal'
  },
  cpa: {
    title: 'CPA',
    value: '$2.17',
    change: '-$0.18 costo por acq.',
    isPositive: false,
    variant: 'teal'
  }
};

export const clicksByDay: DayClick[] = [
  { day: 'Lun', clicks: 120 },
  { day: 'Mar', clicks: 150 },
  { day: 'Mié', clicks: 180 },
  { day: 'Jue', clicks: 140 },
  { day: 'Vie', clicks: 200 },
  { day: 'Sáb', clicks: 170 },
  { day: 'Dom', clicks: 90 }
];

export const servicesData: Service[] = [
  {
    id: 1,
    servicio: 'Yoga Grupal — Mañana',
    categoria: 'Ejercicio',
    impresiones: 542,
    clics: 46,
    conversiones: 10
  },
  {
    id: 2,
    servicio: 'Meditación Guiada 30min',
    categoria: 'Mindfulness',
    impresiones: 456,
    clics: 38,
    conversiones: 8
  },
  {
    id: 3,
    servicio: 'Clase de Stretching',
    categoria: 'Ejercicio',
    impresiones: 245,
    clics: 21,
    conversiones: 5
  }
];

// Debe coincidir con servicesData: mismo id, mismo total de conversiones.
// colorKey referencia una clave de Colors (constants/colors.ts) 
export const conversionsByService: ServiceConversion[] = [
  { id: 1, label: 'Yoga Grupal', value: 10, colorKey: 'primaryDark' },
  { id: 2, label: 'Meditación', value: 8, colorKey: 'plusDark' },
  { id: 3, label: 'Stretching', value: 5, colorKey: 'partner' }
];
