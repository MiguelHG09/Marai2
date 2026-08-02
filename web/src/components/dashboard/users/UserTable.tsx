import React, { useEffect, useState } from 'react';
import styles from './UserTable.module.css';
import { supabase } from '../../../supabase';
import Modal from '../../common/Modal';
import modalStyles from '../../common/Modal.module.css';

export default function UserTable({ onUpdate }: { onUpdate?: () => void }) {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [activeFilter, setActiveFilter] = useState('Todos');
  const itemsPerPage = 10;

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [activeDropdownId, setActiveDropdownId] = useState<string | null>(null);

  // Advanced Filters State
  const [advFilters, setAdvFilters] = useState({
    dateFrom: '',
    dateTo: '',
    region: '',
    ageGroup: ''
  });
  const [tempFilters, setTempFilters] = useState({ ...advFilters });

  // Dynamically extract regions
  const uniqueRegions = Array.from(new Set(users.map(u => u.region).filter(Boolean)));

  useEffect(() => {
    const handleClickOutside = () => setActiveDropdownId(null);
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeFilter]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;
      if (!token) {
        setLoading(false);
        return;
      }

      const res = await fetch(`http://localhost:8001/api/v1/admin/users`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (data.status === 'success') {
        setUsers(data.users);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);


  const handleDeleteUser = async () => {
    if (!selectedUser) return;
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;
      
      const res = await fetch(`http://localhost:8001/api/v1/admin/users/${selectedUser.id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      if (res.ok) {
        setUsers(users.filter(u => u.id !== selectedUser.id));
        setIsDeleteModalOpen(false);
        setSelectedUser(null);
        if (onUpdate) onUpdate();
      } else {
        throw new Error('Failed to delete user');
      }
    } catch (err) {
      console.error('Error deleting user:', err);
    }
  };

  const handleToggleActive = async (user: any) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;
      
      const res = await fetch(`http://localhost:8001/api/v1/admin/users/${user.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ is_active: !user.is_active })
      });
      
      if (res.ok) {
        setActiveDropdownId(null);
        fetchUsers();
        if (onUpdate) onUpdate();
      }
    } catch (error) {
      console.error('Error toggling user status:', error);
    }
  };

  const calculateAge = (dob: string | undefined) => {
    if (!dob) return null;
    const diff = Date.now() - new Date(dob).getTime();
    return Math.abs(new Date(diff).getUTCFullYear() - 1970);
  };

  const filteredUsers = users.filter(u => {
    // Basic Tabs Filter
    if (activeFilter && activeFilter !== 'Todos') {
      if (activeFilter === 'Activos' && !u.is_active) return false;
      if (activeFilter === 'Suspendidos' && u.is_active) return false;
    }

    // Advanced Filters
    if (advFilters.dateFrom) {
      if (new Date(u.created_at) < new Date(advFilters.dateFrom)) return false;
    }
    if (advFilters.dateTo) {
      // Create a Date object for dateTo and set it to the end of the day (23:59:59.999)
      const toDate = new Date(advFilters.dateTo);
      toDate.setUTCHours(23, 59, 59, 999);
      if (new Date(u.created_at) > toDate) return false;
    }
    if (advFilters.region && u.region !== advFilters.region) return false;
    
    if (advFilters.ageGroup) {
      const age = calculateAge(u.date_of_birth);
      if (age === null) return false; // Or true if we don't want to hide users without DOB
      if (advFilters.ageGroup === '18-24' && (age < 18 || age > 24)) return false;
      if (advFilters.ageGroup === '25-34' && (age < 25 || age > 34)) return false;
      if (advFilters.ageGroup === '35-44' && (age < 35 || age > 44)) return false;
      if (advFilters.ageGroup === '45+' && age < 45) return false;
    }

    return true;
  });

  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const paginatedUsers = filteredUsers.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className={styles.container}>
      <div className={styles.filters}>
        <div className={styles.tabs}>
          {['Todos', 'Activos', 'Suspendidos'].map(tab => (
            <button 
              key={tab}
              className={`${styles.tab} ${activeFilter === tab ? styles.tabActive : ''}`}
              onClick={() => setActiveFilter(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
        <button className={styles.advancedFilterBtn} onClick={() => { setTempFilters(advFilters); setIsFilterModalOpen(true); }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="4" y1="21" x2="4" y2="14"></line><line x1="4" y1="10" x2="4" y2="3"></line><line x1="12" y1="21" x2="12" y2="12"></line><line x1="12" y1="8" x2="12" y2="3"></line><line x1="20" y1="21" x2="20" y2="16"></line><line x1="20" y1="12" x2="20" y2="3"></line><line x1="1" y1="14" x2="7" y2="14"></line><line x1="9" y1="8" x2="15" y2="8"></line><line x1="17" y1="16" x2="23" y2="16"></line></svg>
          Filtros avanzados
          {(advFilters.region || advFilters.ageGroup || advFilters.dateFrom || advFilters.dateTo) && (
            <span style={{ background: '#7F77DD', color: 'white', borderRadius: '50%', padding: '0 6px', fontSize: '10px', marginLeft: '4px' }}>•</span>
          )}
        </button>
      </div>

      <div className={styles.card}>
        <div className={styles.header}>
          <h3 className={styles.title}>Listado de Usuarios</h3>
        </div>
        
        <table className={styles.table}>
          <thead>
            <tr>
              <th className={styles.th}>Usuario</th>
              <th className={styles.th}>Correo</th>
              <th className={styles.th}>Edad</th>
              <th className={styles.th}>Región</th>
              <th className={styles.th}>Registro</th>
              <th className={styles.th}>Último Acceso</th>
              <th className={styles.th}>Estado</th>
              <th className={styles.th} style={{ textAlign: 'right' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: '2rem' }}>
                  Cargando usuarios...
                </td>
              </tr>
            ) : paginatedUsers.map((u, i) => (
              <tr key={u.id || i} className={styles.tr}>
                <td className={styles.td}>
                  <div className={styles.userCell}>
                    <div className={styles.avatar}>
                       {u.name.charAt(0).toUpperCase()}
                    </div>
                    <span className={styles.userName}>{u.name}</span>
                  </div>
                </td>
                <td className={`${styles.td} ${styles.email}`}>{u.email}</td>
                <td className={styles.td}>{calculateAge(u.date_of_birth) ?? '-'}</td>
                <td className={styles.td}>{u.region || '-'}</td>
                <td className={`${styles.td} ${styles.dateText}`}>{new Date(u.created_at).toLocaleDateString()}</td>
                <td className={`${styles.td} ${styles.dateText}`}>{new Date(u.last_sign_in_at).toLocaleDateString()}</td>
                <td className={styles.td}>
                  <span className={`${styles.statusBadge} ${u.is_active ? styles.statusActive : styles.statusSuspended}`}>
                    {u.is_active ? 'Activo' : 'Suspendido'}
                  </span>
                </td>
                <td className={styles.td}>
                  <div className={styles.actions}>
                    <div className={styles.dropdownContainer}>
                      <button className={styles.actionBtn} onClick={(e) => { e.stopPropagation(); setActiveDropdownId(activeDropdownId === u.id ? null : u.id); }}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="1"></circle><circle cx="12" cy="5" r="1"></circle><circle cx="12" cy="19" r="1"></circle></svg>
                      </button>
                      {activeDropdownId === u.id && (
                        <div className={styles.dropdownMenu}>
                          <button 
                            className={styles.dropdownItem}
                            onClick={(e) => { e.stopPropagation(); handleToggleActive(u); }}
                          >
                            {u.is_active ? 'Suspender usuario' : 'Reactivar usuario'}
                          </button>
                          <button 
                            className={styles.dropdownItem}
                            onClick={() => {
                              setSelectedUser(u);
                              setIsDeleteModalOpen(true);
                              setActiveDropdownId(null);
                            }}
                          >
                            Borrar usuario
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className={styles.footer}>
          <span>Mostrando {filteredUsers.length} usuarios</span>
          <div className={styles.pagination}>
            <button 
              className={styles.pageBtn} 
              disabled={currentPage === 1}
              style={{ opacity: currentPage === 1 ? 0.5 : 1, cursor: currentPage === 1 ? 'not-allowed' : 'pointer' }}
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            >
              ← Anterior
            </button>
            
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <button 
                key={page}
                className={`${styles.pageBtn} ${currentPage === page ? styles.pageBtnActive : ''}`}
                onClick={() => setCurrentPage(page)}
              >
                {page}
              </button>
            ))}

            <button 
              className={styles.pageBtn}
              disabled={currentPage === totalPages || totalPages === 0}
              style={{ opacity: currentPage === totalPages || totalPages === 0 ? 0.5 : 1, cursor: currentPage === totalPages || totalPages === 0 ? 'not-allowed' : 'pointer' }}
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            >
              Siguiente →
            </button>
          </div>
        </div>
      </div>



      {/* Modal de Eliminar */}
      <Modal 
        isOpen={isDeleteModalOpen} 
        onClose={() => setIsDeleteModalOpen(false)} 
        title="Eliminar Usuario Definitivamente"
        footer={
          <>
            <button className={`${modalStyles.modalBtn} ${modalStyles.modalBtnCancel}`} onClick={() => setIsDeleteModalOpen(false)}>Cancelar</button>
            <button className={`${modalStyles.modalBtn} ${modalStyles.modalBtnDanger}`} onClick={handleDeleteUser}>Sí, eliminar usuario</button>
          </>
        }
      >
        {selectedUser && (
          <div>
            <p style={{ color: '#dc2626', fontWeight: 600, marginBottom: '1rem' }}>⚠️ Advertencia de pérdida de datos</p>
            <p style={{ marginBottom: '1rem', lineHeight: 1.5 }}>
              ¿Estás seguro de que deseas eliminar permanentemente a <strong>{selectedUser.name}</strong> ({selectedUser.email})?
            </p>
            <p style={{ fontSize: '0.9rem', color: '#64748b', lineHeight: 1.5 }}>
              Esta acción eliminará de forma irreversible toda su información personal, historial de biometría, agenda y registros de la IA. Si solo deseas restringir su acceso, considera usar la opción "Suspender" en su lugar.
            </p>
          </div>
        )}
      </Modal>

      {/* Modal Filtros Avanzados */}
      <Modal 
        isOpen={isFilterModalOpen} 
        onClose={() => setIsFilterModalOpen(false)} 
        title="Filtros Avanzados"
        footer={
          <>
            <button 
              className={`${modalStyles.modalBtn} ${modalStyles.modalBtnCancel}`} 
              onClick={() => {
                setAdvFilters({ dateFrom: '', dateTo: '', region: '', ageGroup: '' });
                setIsFilterModalOpen(false);
              }}
            >
              Limpiar
            </button>
            <button 
              className={`${modalStyles.modalBtn} ${modalStyles.modalBtnSubmit}`} 
              onClick={() => {
                setAdvFilters(tempFilters);
                setIsFilterModalOpen(false);
              }}
            >
              Aplicar Filtros
            </button>
          </>
        }
      >
        <div className={styles.formGroup}>
          <label className={styles.formLabel}>Fecha de Registro (Desde)</label>
          <input 
            type="date" 
            className={styles.formInput} 
            value={tempFilters.dateFrom} 
            onChange={(e) => setTempFilters(p => ({ ...p, dateFrom: e.target.value }))}
          />
        </div>
        <div className={styles.formGroup}>
          <label className={styles.formLabel}>Fecha de Registro (Hasta)</label>
          <input 
            type="date" 
            className={styles.formInput} 
            value={tempFilters.dateTo} 
            onChange={(e) => setTempFilters(p => ({ ...p, dateTo: e.target.value }))}
          />
        </div>
        <div className={styles.formGroup}>
          <label className={styles.formLabel}>Región / País</label>
          <select 
            className={styles.formSelect}
            value={tempFilters.region} 
            onChange={(e) => setTempFilters(p => ({ ...p, region: e.target.value }))}
          >
            <option value="">Todas las regiones</option>
            {uniqueRegions.map((region: any) => (
              <option key={region} value={region}>{region}</option>
            ))}
          </select>
        </div>
        <div className={styles.formGroup}>
          <label className={styles.formLabel}>Rango de Edad</label>
          <select 
            className={styles.formSelect}
            value={tempFilters.ageGroup} 
            onChange={(e) => setTempFilters(p => ({ ...p, ageGroup: e.target.value }))}
          >
            <option value="">Cualquier edad</option>
            <option value="18-24">18 - 24 años</option>
            <option value="25-34">25 - 34 años</option>
            <option value="35-44">35 - 44 años</option>
            <option value="45+">45+ años</option>
          </select>
        </div>
      </Modal>

    </div>
  );
}
