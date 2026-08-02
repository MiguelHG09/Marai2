import React, { useEffect, useState } from 'react';
import styles from './DashboardCharts.module.css';
import { adminService, DashboardMetrics } from '../../services/adminService';

export default function DashboardCharts() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);

  useEffect(() => {
    adminService.getDashboardMetrics().then(setMetrics);
  }, []);

  if (!metrics) return null;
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
            
            {/* Línea Morada (Usuarios) - Ahora sí es un poco dinámico basado en la db */}
            {(() => {
              const u = metrics.charts.activity.users;
              const max = Math.max(...u, 1);
              const points = u.map((val, i) => `${i * (500/6)},${180 - (val/max * 100)}`).join(' ');
              return <polyline className={styles.lineNuevos} points={points} />;
            })()}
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
        </div>
      </div>

      {/* 2. Distribución de Roles */}
      <div className={styles.card}>
        <h3 className={styles.title}>Distribución por Roles</h3>
        <div className={styles.donutContainer}>
          <div className={styles.donutWrapper}>
            <div className={styles.donutInner}>{metrics.charts.distribution.total}</div>
          </div>
          <div className={styles.donutLegend}>
            <div className={styles.donutLegendItem}>
              <div className={styles.donutLabel}>
                <div className={styles.donutDot} style={{ backgroundColor: '#7F77DD' }}></div>
                <span>Usuarios Finales</span>
              </div>
              <span className={styles.donutValue}>{metrics.charts.distribution.total > 0 ? Math.round((metrics.charts.distribution.users / metrics.charts.distribution.total) * 100) : 0}%</span>
            </div>
            <div className={styles.donutLegendItem}>
              <div className={styles.donutLabel}>
                <div className={styles.donutDot} style={{ backgroundColor: '#5DCAA5' }}></div>
                <span>Partners Activos</span>
              </div>
              <span className={styles.donutValue}>{metrics.charts.distribution.total > 0 ? Math.round((metrics.charts.distribution.partners / metrics.charts.distribution.total) * 100) : 0}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Alertas y Novedades */}
      <div className={styles.card}>
        <h3 className={styles.title} style={{ marginBottom: '1.5rem' }}>Alertas y Novedades</h3>
        <div className={styles.requestList}>
          
          <div className={styles.requestItem}>
            <div className={styles.requestLeft}>
              <div className={styles.requestDot} style={{ backgroundColor: '#F59E0B' }}></div>
              <span className={styles.requestText}>{metrics.pending_requests.new_partners} solicitudes de Partners nuevos</span>
            </div>
            <a href="/admin/partners" className={styles.requestLink}>Ver →</a>
          </div>

          <div className={styles.requestItem}>
            <div className={styles.requestLeft}>
              <div className={styles.requestDot} style={{ backgroundColor: '#EF4444' }}></div>
              <span className={styles.requestText}>{metrics.pending_requests.inactive_users} usuarios finales inactivos</span>
            </div>
            <a href="/admin/usuarios" className={styles.requestLink}>Ver →</a>
          </div>

          <div className={styles.requestItem}>
            <div className={styles.requestLeft}>
              <div className={styles.requestDot} style={{ backgroundColor: '#EF4444' }}></div>
              <span className={styles.requestText}>{metrics.pending_requests.inactive_partners} partners suspendidos</span>
            </div>
            <a href="/admin/partners" className={styles.requestLink}>Ver →</a>
          </div>

          <div className={styles.requestItem}>
            <div className={styles.requestLeft}>
              <div className={styles.requestDot} style={{ backgroundColor: '#8B5CF6' }}></div>
              <span className={styles.requestText}>{metrics.pending_requests.inactive_services} servicios inactivos/pausados</span>
            </div>
            <a href="/admin/b2b" className={styles.requestLink}>Ver →</a>
          </div>

          <div className={styles.requestItem}>
            <div className={styles.requestLeft}>
              <div className={styles.requestDot} style={{ backgroundColor: '#10B981' }}></div>
              <span className={styles.requestText}>{metrics.pending_requests.new_users_today} nuevos usuarios registrados hoy</span>
            </div>
            <a href="/admin/usuarios" className={styles.requestLink}>Ver →</a>
          </div>

        </div>
      </div>

    </div>
  );
}
