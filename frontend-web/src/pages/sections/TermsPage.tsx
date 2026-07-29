import React from 'react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import { Colors } from '../../constants/colors';

export default function TermsPage() {
  return (
    <div style={{ backgroundColor: Colors.background, minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main style={{ flex: 1, padding: '4rem 2rem', maxWidth: '800px', margin: '0 auto' }}>
        <h1 style={{ color: Colors.primaryDark, marginBottom: '2rem' }}>Términos y Condiciones</h1>
        <p style={{ color: Colors.textSecondary, marginBottom: '1rem', lineHeight: '1.6' }}>
          Bienvenido a Marai. Al acceder y utilizar nuestra plataforma, aceptas cumplir con los siguientes términos y condiciones.
          Por favor, léelos cuidadosamente antes de usar nuestros servicios.
        </p>
        
        <h2 style={{ color: Colors.textDarkWarm, marginTop: '2rem', marginBottom: '1rem' }}>1. Uso del Servicio</h2>
        <p style={{ color: Colors.textSecondary, marginBottom: '1rem', lineHeight: '1.6' }}>
          Marai proporciona una plataforma de bienestar digital, integración corporativa B2B y sistema de recompensas. 
          Al registrarte, te comprometes a proveer información real y utilizar el servicio de forma lícita y respetuosa.
        </p>

        <h2 style={{ color: Colors.textDarkWarm, marginTop: '2rem', marginBottom: '1rem' }}>2. Planes y Suscripciones</h2>
        <p style={{ color: Colors.textSecondary, marginBottom: '1rem', lineHeight: '1.6' }}>
          Ofrecemos planes gratuitos y premium. Las condiciones de facturación, renovación automática y cancelación 
          están sujetas a las normativas de las pasarelas de pago correspondientes. 
        </p>

        <h2 style={{ color: Colors.textDarkWarm, marginTop: '2rem', marginBottom: '1rem' }}>3. Modificaciones</h2>
        <p style={{ color: Colors.textSecondary, marginBottom: '1rem', lineHeight: '1.6' }}>
          Nos reservamos el derecho de modificar estos términos en cualquier momento. Te notificaremos de cambios 
          sustanciales a través de la plataforma o por correo electrónico.
        </p>
      </main>
      <Footer />
    </div>
  );
}
