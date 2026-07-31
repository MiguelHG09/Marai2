import React, { useEffect, useState, useMemo } from 'react';
import styles from './PartnerMainTable.module.css';
import { supabase } from '../../../supabase';
import { useAuth } from '../../../context/AuthContext';
import RevokePartnerModal from './RevokePartnerModal';
import AuditLogModal from './AuditLogModal';
import { FilterOption } from '../../../pages/dashboard/PartnerManagementPage';

interface Partner {
  user_id: string;
  commercial_name: string;
  business_category: string;
  partner_tier: string;
  approval_status: string;
}

interface PartnerMainTableProps {
  filter: FilterOption;
}

export default function PartnerMainTable({ filter }: PartnerMainTableProps) {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  
  // Modals state
  const [revokePartner, setRevokePartner] = useState<Partner | null>(null);
  const [auditPartner, setAuditPartner] = useState<Partner | null>(null);

  const fetchPartners = async () => {
    try {
      setLoading(true);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('No hay sesión activa.');

      const response = await fetch('http://localhost:8000/api/v1/admin/partners', {
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      });
      
      if (!response.ok) {
        throw new Error('Error al cargar partners');
      }
      
      const data = await response.json();
      setPartners(data.partners || []);
    } catch (err) {
      console.error('Error fetching partners:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPartners();
  }, []);

  const filteredPartners = useMemo(() => {
    if (filter === 'Todos') return partners;
    if (filter === 'Activos') return partners.filter(p => p.approval_status === 'approved');
    if (filter === 'Suspendidos') return partners.filter(p => p.approval_status === 'suspended');
    if (filter === 'Rechazados') return partners.filter(p => p.approval_status === 'rejected');
    return partners;
  }, [partners, filter]);

  useEffect(() => {
    const handleExportEvent = () => {
      const csvContent = "data:text/csv;charset=utf-8," 
        + "ID,Negocio,Rubro,Plan,Estado\n"
        + filteredPartners.map(p => `${p.user_id},"${p.commercial_name}","${p.business_category}",${p.partner_tier},${p.approval_status}`).join("\n");
      
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `partners_export_${filter}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };

    window.addEventListener('export-partners', handleExportEvent);
    return () => window.removeEventListener('export-partners', handleExportEvent);
  }, [filteredPartners, filter]);

  const handleRevokeConfirm = async (reason: string) => {
    if (!revokePartner || !user) return;
    
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('No hay sesión activa.');

      const response = await fetch(`http://localhost:8000/api/v1/admin/partners/${revokePartner.user_id}/revoke`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify({ reason })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.detail || 'Error en el servidor al revocar partner.');
      }

      // Refresh list and close modal
      await fetchPartners();
      setRevokePartner(null);
    } catch (err: any) {
      console.error('Error revoking partner:', err);
      alert(`Hubo un error al revocar el partner: ${err.message}`);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h3 className={styles.title}>Todos los Partners</h3>
      </div>
      
      <div className={styles.tableHeaderRow}>
        <div className={styles.col}>ID</div>
        <div className={styles.col}>Negocio</div>
        <div className={styles.col}>Rubro</div>
        <div className={styles.col}>Plan</div>
        <div className={styles.col}>QRs</div>
        <div className={styles.col}>Comisión</div>
        <div className={styles.col}>Estado</div>
        <div className={styles.col}>Acciones</div>
      </div>
      
      {loading ? (
        <div className={styles.loading}>Cargando partners...</div>
      ) : filteredPartners.length === 0 ? (
        <div className={styles.emptyState}>No hay partners que coincidan con este filtro.</div>
      ) : (
        filteredPartners.map((partner) => (
          <div key={partner.user_id} className={styles.tableRow}>
            <div className={styles.cell} title={partner.user_id}>
              {partner.user_id.substring(0, 6).toUpperCase()}
            </div>
            <div className={styles.cell}>{partner.commercial_name}</div>
            <div className={styles.cell}>{partner.business_category}</div>
            <div className={styles.cell} style={{ textTransform: 'capitalize' }}>{partner.partner_tier}</div>
            <div className={styles.cell}>-</div> {/* Mock for MVP */}
            <div className={styles.cell}>-</div> {/* Mock for MVP */}
            <div className={styles.cell}>
              <span className={`${styles.statusBadge} ${partner.approval_status === 'approved' ? styles.statusApproved : styles.statusRejected}`}>
                {partner.approval_status === 'approved' ? 'Activo' : 'Revocado'}
              </span>
            </div>
            <div className={styles.cell}>
              {partner.approval_status === 'approved' ? (
                <button 
                  className={`${styles.actionBtn} ${styles.revokeBtn}`}
                  onClick={() => setRevokePartner(partner)}
                >
                  Revocar
                </button>
              ) : (
                <button 
                  className={styles.actionBtn}
                  onClick={() => setAuditPartner(partner)}
                >
                  Auditoría
                </button>
              )}
            </div>
          </div>
        ))
      )}

      {revokePartner && (
        <RevokePartnerModal 
          partnerId={revokePartner.user_id}
          partnerName={revokePartner.commercial_name}
          onClose={() => setRevokePartner(null)}
          onConfirm={handleRevokeConfirm}
        />
      )}

      {auditPartner && (
        <AuditLogModal 
          partnerId={auditPartner.user_id}
          partnerName={auditPartner.commercial_name}
          onClose={() => setAuditPartner(null)}
        />
      )}
    </div>
  );
}
