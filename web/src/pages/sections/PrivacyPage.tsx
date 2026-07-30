import React from 'react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import { Colors } from '../../constants/colors';

export default function PrivacyPage() {
  return (
    <div style={{ backgroundColor: Colors.background, minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main style={{ flex: 1, padding: '4rem 2rem', maxWidth: '800px', margin: '0 auto' }}>
        <h1 style={{ color: Colors.primaryDark, marginBottom: '2rem' }}>Política de Privacidad</h1>
        <p style={{ color: Colors.textSecondary, marginBottom: '1rem', lineHeight: '1.6' }}>
          En Marai valoramos profundamente tu privacidad. Esta política describe cómo recopilamos, usamos y 
          protegemos tu información personal y de salud, en cumplimiento con las regulaciones de protección de datos aplicables.
        </p>
        
        <h2 style={{ color: Colors.textDarkWarm, marginTop: '2rem', marginBottom: '1rem' }}>1. Información que recopilamos</h2>
        <p style={{ color: Colors.textSecondary, marginBottom: '1rem', lineHeight: '1.6' }}>
          Recopilamos información básica de cuenta (nombre, correo), así como datos opcionales de salud, 
          bienestar y rutinas, siempre con tu consentimiento explícito. 
        </p>

        <h2 style={{ color: Colors.textDarkWarm, marginTop: '2rem', marginBottom: '1rem' }}>2. Uso de la Información</h2>
        <p style={{ color: Colors.textSecondary, marginBottom: '1rem', lineHeight: '1.6' }}>
          Utilizamos tu información para personalizar tu experiencia en la plataforma, alimentar nuestros motores de 
          recomendación impulsados por IA y facilitar el sistema de beneficios con partners aliados.
        </p>

        <h2 style={{ color: Colors.textDarkWarm, marginTop: '2rem', marginBottom: '1rem' }}>3. Seguridad y Privacidad (RLS)</h2>
        <p style={{ color: Colors.textSecondary, marginBottom: '1rem', lineHeight: '1.6' }}>
          Implementamos protocolos de seguridad a nivel de base de datos (Row Level Security) que aseguran 
          que únicamente tú puedes acceder a tu historial clínico y datos personales. Tus datos no se venden a terceros.
        </p>
      </main>
      <Footer />
    </div>
  );
}
