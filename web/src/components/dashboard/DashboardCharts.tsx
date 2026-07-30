import React from 'react';
import styles from './DashboardCharts.module.css';

export default function DashboardCharts() {
  return (
    <div className={styles.container}>
      
      {/* 1. Gráfico de Actividad Reciente */}
      <div className={styles.card}>
        <h3 className={styles.title}>Actividad Reciente del Sistema</h3>
        <p className={styles.subtitle}>Últimos 7 días</p>
        <div className={styles.chartArea}>
          <svg className={styles.chartSvg} viewBox="0 0 500 200" preserveAspectRatio="none">
            {/* Grid lines */}
            <line x1="0" y1="50" x2="500" y2="50" className={styles.axis} strokeDasharray="4" />
            <line x1="0" y1="100" x2="500" y2="100" className={styles.axis} strokeDasharray="4" />
            <line x1="0" y1="150" x2="500" y2="150" className={styles.axis} strokeDasharray="4" />
            
            {/* Línea Verde (QRs) */}
            <polyline className={styles.lineQrs} points="0,120 80,90 160,100 240,60 320,40 400,10 480,30" />
            <circle cx="80" cy="90" r="4" fill="#5DCAA5" />
            <circle cx="240" cy="60" r="4" fill="#5DCAA5" />
            <circle cx="400" cy="10" r="4" fill="#5DCAA5" />
            
            {/* Línea Morada (Usuarios) */}
            <polyline className={styles.lineNuevos} points="0,170 80,150 160,165 240,140 320,150 400,120 480,140" />
            
            {/* Línea Naranja (Suscripciones) */}
            <polyline className={styles.lineSubs} points="0,190 80,185 160,190 240,180 320,185 400,170 480,175" />
          </svg>
        </div>
        <div className={styles.legend}>
          <div className={styles.legendItem}>
            <div className={styles.legendColor} style={{ backgroundColor: '#7F77DD' }}></div>
            <span>Nuevos usuarios</span>
          </div>
          <div className={styles.legendItem}>
            <div className={styles.legendColor} style={{ backgroundColor: '#5DCAA5' }}></div>
            <span>QRs escaneados</span>
          </div>
          <div className={styles.legendItem}>
            <div className={styles.legendColor} style={{ backgroundColor: '#EF9F27' }}></div>
            <span>Suscripciones</span>
          </div>
        </div>
      </div>

      {/* 2. Distribución de Usuarios */}
      <div className={styles.card}>
        <h3 className={styles.title}>Distribución de Usuarios</h3>
        <div className={styles.donutContainer}>
          <div className={styles.donutWrapper}>
            <div className={styles.donutInner}>14.2K</div>
          </div>
          <div className={styles.donutLegend}>
            <div className={styles.donutLegendItem}>
              <div className={styles.donutLabel}>
                <div className={styles.donutDot} style={{ backgroundColor: '#E5E7EB' }}></div>
                <span>Regular (Free)</span>
              </div>
              <span className={styles.donutValue}>68%</span>
            </div>
            <div className={styles.donutLegendItem}>
              <div className={styles.donutLabel}>
                <div className={styles.donutDot} style={{ backgroundColor: '#7F77DD' }}></div>
                <span>Premium B2C</span>
              </div>
              <span className={styles.donutValue}>22%</span>
            </div>
            <div className={styles.donutLegendItem}>
              <div className={styles.donutLabel}>
                <div className={styles.donutDot} style={{ backgroundColor: '#5DCAA5' }}></div>
                <span>B2B (Empresa)</span>
              </div>
              <span className={styles.donutValue}>10%</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Solicitudes Pendientes */}
      <div className={styles.card}>
        <h3 className={styles.title} style={{ marginBottom: '1.5rem' }}>Solicitudes Pendientes</h3>
        <div className={styles.requestList}>
          
          <div className={styles.requestItem}>
            <div className={styles.requestLeft}>
              <div className={styles.requestDot} style={{ backgroundColor: '#F59E0B' }}></div>
              <span className={styles.requestText}>14 solicitudes de Partners nuevos</span>
            </div>
            <a href="#" className={styles.requestLink}>Ver →</a>
          </div>

          <div className={styles.requestItem}>
            <div className={styles.requestLeft}>
              <div className={styles.requestDot} style={{ backgroundColor: '#F59E0B' }}></div>
              <span className={styles.requestText}>3 contratos B2B por activar</span>
            </div>
            <a href="#" className={styles.requestLink}>Ver →</a>
          </div>

          <div className={styles.requestItem}>
            <div className={styles.requestLeft}>
              <div className={styles.requestDot} style={{ backgroundColor: '#EF4444' }}></div>
              <span className={styles.requestText}>2 cuentas reportadas</span>
            </div>
            <a href="#" className={styles.requestLink}>Ver →</a>
          </div>

          <div className={styles.requestItem}>
            <div className={styles.requestLeft}>
              <div className={styles.requestDot} style={{ backgroundColor: '#10B981' }}></div>
              <span className={styles.requestText}>8 Partners aprobados hoy</span>
            </div>
            <a href="#" className={styles.requestLink}>Ver →</a>
          </div>

        </div>
      </div>

    </div>
  );
}
