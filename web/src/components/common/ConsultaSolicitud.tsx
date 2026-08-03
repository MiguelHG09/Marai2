import { useState } from 'react';

export default function ConsultaSolicitud() {
    const [trackingId, setTrackingId] = useState('');
    const [statusData, setStatusData] = useState<any>(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        const cleanId = trackingId.replace('$', '').trim().toLowerCase();

        if (cleanId.length !== 8) {
            setError('El codigo debe tener exactamente 8 caracteres.');
            return;
        }

        setLoading(true);
        setError('');
        setStatusData(null);

        try {
            // UNICA URL VALIDA: Apuntando al tunel y usando cleanId
            const url = `https://api.marai.app/api/v1/prospectos/status/${cleanId}`;

            const res = await fetch(url);
            const data = await res.json();

            if (!res.ok) throw new Error(data.detail || 'Solicitud no encontrada');

            setStatusData(data);
        } catch (err: any) {
            setError(err.message === 'Failed to fetch' ? 'Error de conexion con el servidor' : err.message);
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status: string) => {
        if (status === 'approved') return { bg: '#D1FAE5', text: '#065F46', label: 'Aprobado' };
        if (status === 'rejected') return { bg: '#FEE2E2', text: '#991B1B', label: 'Rechazado' };
        return { bg: '#FEF3C7', text: '#92400E', label: 'En Revision' };
    };

    return (
        <div style={{ maxWidth: '500px', margin: '2rem auto', padding: '1.5rem', backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#111827', marginBottom: '1rem' }}>
                Consulta el estado de tu solicitud
            </h3>

            <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                    type="text"
                    placeholder="Ej: f3968da8"
                    value={trackingId}
                    onChange={(e) => setTrackingId(e.target.value)}
                    maxLength={8}
                    style={{ flex: 1, padding: '0.75rem', borderRadius: '6px', border: '1px solid #D1D5DB', textTransform: 'lowercase', fontFamily: 'monospace' }}
                />
                <button
                    type="submit"
                    disabled={loading}
                    style={{ padding: '0 1.5rem', backgroundColor: '#0D9488', color: 'white', borderRadius: '6px', fontWeight: 'bold', border: 'none', cursor: 'pointer' }}
                >
                    {loading ? 'Buscando...' : 'Consultar'}
                </button>
            </form>

            {error && (
                <div style={{ marginTop: '1rem', padding: '0.75rem', backgroundColor: '#FEF2F2', color: '#991B1B', borderRadius: '6px', fontSize: '0.875rem' }}>
                    {error}
                </div>
            )}

            {statusData && (
                <div style={{ marginTop: '1.5rem', padding: '1rem', border: '1px solid #E5E7EB', borderRadius: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                        <span style={{ color: '#4B5563', fontWeight: '500' }}>Estado:</span>
                        <span style={{
                            padding: '0.25rem 0.75rem',
                            borderRadius: '9999px',
                            fontSize: '0.875rem',
                            fontWeight: '600',
                            backgroundColor: getStatusColor(statusData.status).bg,
                            color: getStatusColor(statusData.status).text
                        }}>
                            {getStatusColor(statusData.status).label}
                        </span>
                    </div>

                    {statusData.status === 'rejected' && statusData.rejection_reason && (
                        <div style={{ marginTop: '1rem', padding: '0.75rem', backgroundColor: '#F3F4F6', borderRadius: '6px' }}>
                            <p style={{ fontSize: '0.875rem', color: '#374151', fontWeight: '600', marginBottom: '0.25rem' }}>Motivo de la resolucion:</p>
                            <p style={{ fontSize: '0.875rem', color: '#4B5563' }}>{statusData.rejection_reason}</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}