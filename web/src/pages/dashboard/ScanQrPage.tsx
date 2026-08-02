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

export default function ScanQrPage() {
  const [result, setResult] = useState<ScanResult>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const processingRef = useRef(false);

  useEffect(() => {
    const scanner = new Html5Qrcode(READER_ELEMENT_ID);
    scannerRef.current = scanner;

    async function handleDecoded(qrToken: string) {
      if (processingRef.current) return;
      processingRef.current = true;

      try {
        await scanner.pause(true);
      } catch {
        // el scanner puede ya estar detenido si el componente se está desmontando
      }

      try {
        const response = await qrService.validateQrToken(qrToken);
        setResult({ type: 'success', message: `${response.mensaje} (${response.servicio})` });
      } catch (err) {
        setResult({ type: 'error', message: err instanceof Error ? err.message : 'No se pudo validar el código.' });
      }

      setTimeout(() => {
        setResult(null);
        processingRef.current = false;
        scanner.resume();
      }, RESULT_DISPLAY_MS);
    }

    scanner
      .start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: 250 },
        (decodedText) => {
          handleDecoded(decodedText);
        },
        () => {
          // errores de decodificación por frame — se ignoran, son esperados mientras no hay QR en cuadro
        }
      )
      .catch((err) => {
        setCameraError(
          err instanceof Error ? err.message : 'No se pudo acceder a la cámara. Revisa los permisos del navegador.'
        );
      });

    return () => {
      scanner
        .stop()
        .then(() => scanner.clear())
        .catch(() => {
          // el scanner puede no haber llegado a iniciar
        });
    };
  }, []);

  return (
    <DashboardShell>
      <DashboardHeader title="Escanear QR" planLabel="Valida el código del cliente para registrar la conversión" />

      {cameraError && (
        <p className={styles.footerText} style={{ color: Colors.danger }}>
          {cameraError}
        </p>
      )}

      <div className={styles.scannerCard} style={{ backgroundColor: Colors.white, boxShadow: `0 1px 8px ${Colors.shadow}` }}>
        <div id={READER_ELEMENT_ID} className={styles.reader} />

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
