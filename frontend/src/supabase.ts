// ============================================================
// src/supabase.ts — Cliente de Supabase para Marai
// ============================================================
import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_KEY!;

/**
 * Instancia del cliente de Supabase configurada para MARAI.
 * Utiliza AsyncStorage como almacenamiento de sesion persistente en dispositivos moviles,
 * y habilita la renovacion automatica de tokens para mantener al usuario logueado.
 */
export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
