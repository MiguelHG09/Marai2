import capybaraImage from '../../assets/thinking_image.png';
import ConsultaSolicitud from '../common/ConsultaSolicitud';

export default function RegisterInfoPanel() {
  return (
    <aside style={{ backgroundColor: '#F7F4EB', padding: '3rem', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', overflowY: 'auto' }}>
      <div style={{ maxWidth: '400px', margin: '0 auto' }}>

        <h1 style={{ color: '#0D9488', fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '2rem', letterSpacing: '2px' }}>
          MARAI
        </h1>

        <h2 style={{ fontSize: '2.5rem', fontWeight: '800', color: '#78350F', marginBottom: '1rem' }}>
          Unete a Marai
        </h2>

        <p style={{ color: '#92400E', fontSize: '1.1rem', marginBottom: '3rem', lineHeight: '1.5' }}>
          Conecta tu servicio de bienestar con miles de colaboradores que lo necesitan hoy.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', marginBottom: '3rem' }}>

          <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
            <div style={{ backgroundColor: '#10B981', color: 'white', borderRadius: '50%', width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '0.25rem' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
            </div>
            <div>
              <h4 style={{ fontWeight: 'bold', color: '#78350F', marginBottom: '0.25rem' }}>Motor IA de recomendacion</h4>
              <p style={{ color: '#92400E', fontSize: '0.9rem', lineHeight: '1.4' }}>Aparece frente al usuario correcto en el momento preciso segun su estado emocional.</p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
            <div style={{ backgroundColor: '#10B981', color: 'white', borderRadius: '50%', width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '0.25rem' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
            </div>
            <div>
              <h4 style={{ fontWeight: 'bold', color: '#78350F', marginBottom: '0.25rem' }}>Dashboard de metricas en tiempo real</h4>
              <p style={{ color: '#92400E', fontSize: '0.9rem', lineHeight: '1.4' }}>Visualiza impresiones, clics y conversiones con datos claros y exportables.</p>
            </div>
          </div>

        </div>

        <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', marginBottom: '2rem' }}>
          <img src={capybaraImage} alt="Capibara de Marai" style={{ width: '60px', height: 'auto', objectFit: 'contain' }} />
          <div>
            <h5 style={{ fontWeight: 'bold', color: '#78350F', marginBottom: '0.25rem' }}>Bienvenido a la familia</h5>
            <p style={{ color: '#92400E', fontSize: '0.85rem', lineHeight: '1.4' }}>Mas de 500 partners ya confian en Marai para crecer.</p>
          </div>
        </div>

        {/* MODULO DE CONSULTA AÑADIDO */}
        <div style={{ borderTop: '2px dashed #E5E7EB', paddingTop: '2rem' }}>
          <ConsultaSolicitud />
        </div>

      </div>
    </aside>
  );
}