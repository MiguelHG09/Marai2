// generar qr 
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { MaraiHeader } from '../../components/common/MaraiHeader';
import { MaraiCard } from '../../components/common/MaraiCard';
import { MaraiButton } from '../../components/common/MaraiButton';
import { Colors } from '../../constants/colors';
import { Theme } from '../../constants/theme';
import { qrService } from '../../services/qrService';

interface Props {
  navigation: any;
  route: { params: { servicioId: number; servicioNombre: string } };
}

function secondsUntil(isoDate: string): number {
  return Math.max(0, Math.floor((new Date(isoDate).getTime() - Date.now()) / 1000));
}

function formatSeconds(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

// usar servicio - qr

export default function UsarServicioScreen({ navigation, route }: Props) {
  const { servicioId, servicioNombre } = route.params;
  const [qrToken, setQrToken] = useState<string | null>(null);
  const [shortCode, setShortCode] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function generarCodigo() {
    setLoading(true);
    setError(null);
    try {
      const response = await qrService.generarQr(servicioId);
      setQrToken(response.qr_token);
      setShortCode(response.short_code);
      setSecondsLeft(secondsUntil(response.expires_at));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo generar el código QR.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!qrToken || secondsLeft <= 0) return;
    const interval = setInterval(() => {
      setSecondsLeft((current) => Math.max(0, current - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [qrToken, secondsLeft]);

  const expired = qrToken !== null && secondsLeft <= 0;

  return (
    <View style={styles.container}>
      <MaraiHeader title="Usar servicio" showBack onBack={() => navigation.goBack()} />

      <View style={styles.content}>
        <Text style={styles.serviceName}>{servicioNombre}</Text>

        {error && <Text style={styles.errorText}>{error}</Text>}

        {qrToken && !expired ? (
          <MaraiCard style={styles.qrCard}>
            <QRCode 
              value={JSON.stringify({ 
                qr_token: qrToken, 
                servicioId: servicioId, 
                timestamp: Date.now() 
              })} 
              size={220} 
            />
            <Text style={{ fontFamily: Theme.fonts.bold, fontSize: 24, marginTop: 15, letterSpacing: 2, color: Colors.primary }}>
              {shortCode}
            </Text>
            <Text style={styles.expiryText}>Muéstralo al negocio — expira en {formatSeconds(secondsLeft)}</Text>
          </MaraiCard>
        ) : (
          <MaraiCard style={styles.placeholderCard}>
            <Text style={styles.placeholderText}>
              {expired
                ? 'Este código expiró. Genera uno nuevo para volver a intentarlo.'
                : 'Genera un código QR y muéstraselo al negocio para usar este servicio.'}
            </Text>
          </MaraiCard>
        )}

        <MaraiButton
          title={loading ? 'Generando...' : expired || !qrToken ? 'Generar código QR' : 'Generar nuevo código'}
          onPress={generarCodigo}
          loading={loading}
          style={styles.generateButton}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: Theme.spacing.lg,
    paddingTop: Theme.spacing.xl,
  },
  serviceName: {
    fontFamily: Theme.fonts.bold,
    fontSize: Theme.fontSize.lg,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Theme.spacing.lg,
  },
  errorText: {
    fontFamily: Theme.fonts.regular,
    fontSize: Theme.fontSize.sm,
    color: Colors.danger,
    textAlign: 'center',
    marginBottom: Theme.spacing.md,
  },
  qrCard: {
    alignItems: 'center',
    padding: Theme.spacing.xl,
    marginBottom: Theme.spacing.lg,
  },
  expiryText: {
    fontFamily: Theme.fonts.semiBold,
    fontSize: Theme.fontSize.sm,
    color: Colors.textSecondary,
    marginTop: Theme.spacing.md,
    textAlign: 'center',
  },
  placeholderCard: {
    alignItems: 'center',
    padding: Theme.spacing.xl,
    marginBottom: Theme.spacing.lg,
  },
  placeholderText: {
    fontFamily: Theme.fonts.regular,
    fontSize: Theme.fontSize.base,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  generateButton: {
    alignSelf: 'stretch',
  },
});
