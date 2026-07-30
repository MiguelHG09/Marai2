import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { supabase } from './src/supabase';
import { Session } from '@supabase/supabase-js';

export default function App() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [profileData, setProfileData] = useState<any>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) fetchUserProfile(session.user.id);
    });

    supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) fetchUserProfile(session.user.id);
    });
  }, []);

  // PRUEBA DE LECTURA (Read)
  const fetchUserProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .schema('security.users')
        .from('user_profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) throw error;
      setProfileData(data);
    } catch (error: any) {
      console.log('Error leyendo perfil:', error.message);
    }
  };

  // PRUEBA DE ESCRITURA (Registro en Auth y DB)
  const handleSignUp = async () => {
    setLoading(true);
    try {
      // 1. Crear usuario en el Auth nativo de Supabase
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: email,
        password: password,
      });

      if (authError) throw authError;
      if (!authData.user) throw new Error('No se devolvió un usuario');

      // 2. Escribir en tu tabla personalizada security.users
      const { error: dbUserError } = await supabase
        .schema('security')
        .from('users')
        .insert({
          id: authData.user.id,
          role_id: 1, // Usuario Final (El que sembramos)
          email: email,
          plan_type: 'regular',
          terms_accepted_at: new Date().toISOString(),
        });

      if (dbUserError) throw dbUserError;

      // 3. Escribir en tu tabla security.users.user_profiles
      const { error: profileError } = await supabase
        .schema('security.users')
        .from('user_profiles')
        .insert({
          user_id: authData.user.id,
          first_name: 'Usuario',
          last_name: 'Pionero',
          date_of_birth: '1995-05-15',
          gender: 'No especificado',
          base_sensitivity_score: 50.0,
        });

      if (profileError) throw profileError;

      Alert.alert('¡Éxito!', 'Usuario registrado y guardado en la base de datos.');
    } catch (error: any) {
      Alert.alert('Error en Registro', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) Alert.alert('Error en Login', error.message);
    setLoading(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setProfileData(null);
  };

  if (session && session.user) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>¡Conexión Exitosa! 🚀</Text>
        <Text style={styles.text}>Autenticado como: {session.user.email}</Text>
        
        <View style={styles.card}>
          <Text style={styles.subtitle}>Datos Leídos de la DB (Esquema security.users):</Text>
          {profileData ? (
            <>
              <Text style={styles.text}>Nombre: {profileData.first_name} {profileData.last_name}</Text>
              <Text style={styles.text}>Nacimiento: {profileData.date_of_birth}</Text>
            </>
          ) : (
            <ActivityIndicator color="#00ff00" />
          )}
        </View>

        <TouchableOpacity style={styles.buttonLogout} onPress={handleLogout}>
          <Text style={styles.buttonText}>Cerrar Sesión</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>MVP Marai - Pruebas</Text>
      
      <TextInput
        style={styles.input}
        placeholder="Correo electrónico"
        placeholderTextColor="#999"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
      />
      <TextInput
        style={styles.input}
        placeholder="Contraseña"
        placeholderTextColor="#999"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
        <Text style={styles.buttonText}>{loading ? 'Cargando...' : 'Iniciar Sesión'}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.button, styles.buttonOutline]} onPress={handleSignUp} disabled={loading}>
        <Text style={styles.buttonTextOutline}>Registrar y Escribir en DB</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1E1E1E', padding: 20, justifyContent: 'center' },
  title: { color: '#FFF', fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  subtitle: { color: '#00FFCC', fontSize: 16, fontWeight: 'bold', marginBottom: 10 },
  text: { color: '#FFF', fontSize: 14, marginBottom: 5 },
  input: { backgroundColor: '#333', color: '#FFF', padding: 15, borderRadius: 8, marginBottom: 15 },
  button: { backgroundColor: '#00FFCC', padding: 15, borderRadius: 8, alignItems: 'center', marginBottom: 15 },
  buttonText: { color: '#000', fontWeight: 'bold', fontSize: 16 },
  buttonOutline: { backgroundColor: 'transparent', borderWidth: 1, borderColor: '#00FFCC' },
  buttonTextOutline: { color: '#00FFCC', fontWeight: 'bold', fontSize: 16 },
  buttonLogout: { backgroundColor: '#FF4444', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 20 },
  card: { backgroundColor: '#2A2A2A', padding: 15, borderRadius: 8, marginTop: 20 },
});


/*import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { supabase } from './src/supabase';
import { Session } from '@supabase/supabase-js';

export default function App() {
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    // Verificamos si ya hay una sesión guardada al abrir la app
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    // Escuchamos cambios (cuando el usuario hace login o logout)
    supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
  }, []);

  return (
    <View style={styles.container}>
      {session && session.user ? (
        <Text style={styles.text}>
          ¡Conectado a Marai APP! ID del usuario: {session.user.id}
        </Text>
      ) : (
        <Text style={styles.text}>
          Bienvenido a Marai APP.  No hay sesión activa.
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1E1E1E', // Un color base para que no te ciegue el blanco
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  text: {
    color: '#FFFFFF',
    fontSize: 16,
    textAlign: 'center',
  },
});*/



/*import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';

export default function App() {
  return (
    <View style={styles.container}>
      <Text>Open up App.tsx to start working on your app!</Text>
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});*/
