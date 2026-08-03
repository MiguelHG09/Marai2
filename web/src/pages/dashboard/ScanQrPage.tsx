import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Colors } from '../../constants/colors';
import DashboardShell from '../../components/dashboard/layout/DashboardShell';
import DashboardHeader from '../../components/dashboard/DashboardHeader';
import { qrService } from '../../services/qrService';
import styles from './ScanQrPage.module.css';

const READER_ELEMENT_ID = 'qr-reader';
const RESULT_DISPLAY_MS = 2500;

type ScanResult = { type: 'success' | 'error'; message: string } | null;

// Página "Escanear QR" del portal de partner: usa la cámara del navegador (html5-qrcode) o un código corto manual
// para validar/canjear el código QR que el cliente muestra desde la app móvil.
export default function ScanQrPage() {
  const [result, setResult] = useState<ScanResult>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [manualCode, setManualCode] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const scannerRef = useRef<Html5Qrcode | null>(null);
  const processingRef = useRef(false);

  // Procesa un token leído por la cámara o escrito manualmente: pausa el escáner, lo valida contra el backend
  // y muestra el resultado (éxito/error) antes de reanudar el escaneo.
  async function handleToken(token: string) {
    if (processingRef.current) return;
    processingRef.current = true;
    setIsProcessing(true);

    try {
      if (scannerRef.current?.isScanning) {
        await scannerRef.current.pause(true);
      }
    } catch {}

    try {
      let finalToken = token.trim();
      try {
        const parsed = JSON.parse(finalToken);
        if (parsed && parsed.qr_token) {
          finalToken = parsed.qr_token;
        }
      } catch (e) {
        // Fallback for simple shortcodes or raw tokens
      }

      const response = await qrService.validateQrToken(finalToken);
      setResult({ type: 'success', message: `${response.mensaje} (${response.servicio})` });
      setManualCode(''); // Clear if success
    } catch (err) {
      setResult({ type: 'error', message: err instanceof Error ? err.message : 'No se pudo validar el código.' });
    }

    setTimeout(() => {
      setResult(null);
      processingRef.current = false;
      setIsProcessing(false);
      try {
        if (scannerRef.current?.getState() === 2) { // 2 = PAUSED
          scannerRef.current.resume();
        }
      } catch {}
    }, RESULT_DISPLAY_MS);
  }

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualCode.trim()) {
      handleToken(manualCode);
    }
  };

  // Al montar la página, inicia la cámara trasera del dispositivo y engancha el callback de decodificación.
  useEffect(() => {
    let isMounted = true;
    const scanner = new Html5Qrcode(READER_ELEMENT_ID);
    scannerRef.current = scanner;

    const startScanner = async () => {
      try {
        await scanner.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: 250 },
          (decodedText) => {
            if (isMounted) handleToken(decodedText);
          },
          () => {} // Ignore frame errors
        );
      } catch (err) {
        if (isMounted) {
          setCameraError(
            err instanceof Error ? err.message : 'No se pudo acceder a la cámara.'
          );
        }
      }
    };

    startScanner();

    return () => {
      isMounted = false;
      if (scannerRef.current?.isScanning) {
        scannerRef.current.stop().then(() => {
          scannerRef.current?.clear();
        }).catch(() => {});
      }
    };
  }, []);

  return (
    <DashboardShell>
      <DashboardHeader title="Validar Código" planLabel="Valida el código del cliente escaneando o ingresando el código corto" />

      {cameraError && (
        <p className={styles.footerText} style={{ color: Colors.danger, marginTop: '1rem' }}>
          La cámara está desactivada: {cameraError}
        </p>
      )}

      <div className={styles.scannerCard} style={{ backgroundColor: Colors.white, boxShadow: `0 1px 8px ${Colors.shadow}`, marginTop: cameraError ? '1rem' : '0' }}>
        <div id={READER_ELEMENT_ID} className={styles.reader} />
        
        <div style={{ padding: '20px', borderTop: '1px solid #eee' }}>
          <h4 style={{ marginBottom: '10px', color: Colors.dark }}>¿No tienes cámara o falló el escaneo?</h4>
          <p style={{ fontSize: '0.9rem', color: Colors.textMuted, marginBottom: '15px' }}>
            Pídele al cliente el código corto de 6 caracteres e ingrésalo aquí.
          </p>
          <form onSubmit={handleManualSubmit} style={{ display: 'flex', gap: '10px' }}>
            <input 
              type="text" 
              placeholder="Ej: A7X9K2" 
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value.toUpperCase())}
              maxLength={6}
              disabled={isProcessing}
              style={{ flex: 1, padding: '10px', borderRadius: '4px', border: '1px solid #ccc', textTransform: 'uppercase' }}
            />
            <button 
              type="submit" 
              disabled={!manualCode || isProcessing}
              style={{ padding: '10px 20px', backgroundColor: Colors.primary, color: Colors.white, border: 'none', borderRadius: '4px', cursor: (!manualCode || isProcessing) ? 'not-allowed' : 'pointer', opacity: (!manualCode || isProcessing) ? 0.7 : 1 }}
            >
              Validar Código
            </button>
          </form>
        </div>

        {result && (
          <div
            className={styles.resultBanner}
            style={{
              backgroundColor: result.type === 'success' ? Colors.successLight : Colors.dangerLight,
              color: result.type === 'success' ? Colors.success : Colors.danger
            }}
          >
            {result.message}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
