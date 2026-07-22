// ============================================================
// PerfilScreen — Perfil del usuario
// ============================================================
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MaraiCard } from '../../components/common/MaraiCard';
import { MaraiHeader } from '../../components/common/MaraiHeader';
import { MaraiButton } from '../../components/common/MaraiButton';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';
import { Colors } from '../../constants/colors';
import { Theme } from '../../constants/theme';

type ProfileNavItem = {
  label: string;
  icon: string;
  screen: string;
  color?: string;
};

const PROFILE_ITEMS: ProfileNavItem[] = [
  { label: 'Coeficiente de Sensibilidad', icon: 'analytics-outline', screen: 'EditarPerfil' },
  { label: 'Editar Perfil', icon: 'create-outline', screen: 'EditarPerfil' },
  { label: 'APIs Conectadas', icon: 'link-outline', screen: 'MisConexiones' },
  { label: 'Notificaciones y horarios no molestar', icon: 'notifications-outline', screen: 'ConfigNotificaciones' },
  { label: 'Seguridad y 2FA', icon: 'lock-closed-outline', screen: 'Seguridad' },
];

interface PerfilScreenProps {
  navigation: any;
}

/**
 * Pantalla de perfil principal del usuario en MARAI.
 * Muestra la seccion de avatar del usuario, su nombre, el tipo de plan contratado,
 * un panel de conexiones rapidas de salud y una lista de opciones para navegar a las sub-pantallas
 * del area de configuracion.
 */
export default function PerfilScreen({ navigation }: PerfilScreenProps) {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert(
      'Cerrar sesión',
      '¿Estás seguro que deseas cerrar sesión?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Salir', style: 'destructive', onPress: logout },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <MaraiHeader />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Avatar y datos */}
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user?.nombre?.[0]?.toUpperCase() ?? 'U'}
            </Text>
          </View>
          <Text style={styles.userName}>
            {user?.nombre ?? 'Usuario'} {user?.apellido ?? ''}
          </Text>
          <View style={[styles.planBadge, user?.role_id === 2 && { backgroundColor: Colors.partnerLight }]}>
            <Text style={[styles.planText, user?.role_id === 2 && { color: Colors.partnerDark }]}>
              {user?.role_id === 4 ? '👑 Super Admin' : user?.role_id === 3 ? '🏢 B2B Admin' : user?.role_id === 2 ? '🤝 Partner Afiliado' : user?.plan === 'plus' ? '⭐ Marai Plus' : 'Usuario Final'}
            </Text>
          </View>
        </View>

        {/* Opciones de menú */}
        <View style={styles.menuSection}>
          {PROFILE_ITEMS.map((item) => (
            <TouchableOpacity
              key={item.label}
              style={styles.menuItem}
              onPress={() => navigation.navigate(item.screen)}
              activeOpacity={0.7}
            >
              <Ionicons name={item.icon as any} size={20} color={Colors.primaryDark} style={styles.menuIcon} />
              <Text style={styles.menuLabel}>{item.label}</Text>
              <Text style={styles.menuArrow}>›</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* APIs conectadas rápido */}
        <MaraiCard style={styles.apisCard}>
          <View style={styles.apisRow}>
            {[
              { label: 'Health', connected: true },
              { label: 'Maps', connected: true },
              { label: 'Calendar', connected: false },
            ].map((api) => (
              <View
                key={api.label}
                style={[
                  styles.apiBadge,
                  {
                    backgroundColor: api.connected ? Colors.successLight : Colors.warningLight,
                    flexDirection: 'row' as const,
                    alignItems: 'center' as const,
                    gap: 6,
                  },
                ]}
              >
                <Ionicons
                  name={api.connected ? 'checkmark-circle-outline' : 'warning-outline'}
                  size={14}
                  color={api.connected ? Colors.success : Colors.warning}
                />
                <Text style={[styles.apiText, { color: api.connected ? Colors.success : Colors.warning }]}>
                  {api.label}
                </Text>
              </View>
            ))}
          </View>
        </MaraiCard>

        {/* Plan y Partner */}
        {user?.role_id === 1 && (
          <>
            {user?.plan === 'gratuito' && (
              <MaraiCard style={styles.planCard} variant="plus">
                <TouchableOpacity
                  style={styles.upgradeButton}
                  onPress={() => navigation.navigate('MaraiPlus')}
                  activeOpacity={0.85}
                >
                  <Text style={styles.upgradeText}>Actualizar a Marai Plus L130/mes</Text>
                </TouchableOpacity>
              </MaraiCard>
            )}
          </>
        )}

        {user?.role_id === 2 && (
          <MaraiCard style={styles.planCard} variant="primary">
            <TouchableOpacity
              style={[styles.upgradeButton, { backgroundColor: Colors.partnerDark }]}
              onPress={() => Alert.alert('Panel Partner', 'Próximamente: Administra tu comercio, recompensas y sucursales.')}
              activeOpacity={0.85}
            >
              <Text style={styles.upgradeText}>Acceder al Panel de Partner</Text>
            </TouchableOpacity>
          </MaraiCard>
        )}

        {user?.role_id === 3 && (
          <MaraiCard style={styles.planCard} variant="primary">
            <TouchableOpacity
              style={styles.upgradeButton}
              onPress={() => Alert.alert('B2B Admin', 'Próximamente: Administra tu empresa.')}
              activeOpacity={0.85}
            >
              <Text style={styles.upgradeText}>Panel Empresa (B2B)</Text>
            </TouchableOpacity>
          </MaraiCard>
        )}

        {user?.role_id === 4 && (
          <MaraiCard style={styles.planCard} variant="plus">
            <TouchableOpacity
              style={[styles.upgradeButton, { backgroundColor: '#E24B4A' }]}
              onPress={() => Alert.alert('Super Admin', 'Acceso global concedido.')}
              activeOpacity={0.85}
            >
              <Text style={styles.upgradeText}>Dashboard Root</Text>
            </TouchableOpacity>
          </MaraiCard>
        )}

        {/* Cerrar sesión */}
        <MaraiButton
          title="Cerrar Sesión"
          onPress={handleLogout}
          variant="danger"
          style={styles.logoutButton}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollContent: {
    paddingHorizontal: Theme.spacing.md,
    paddingTop: Theme.spacing.lg,
    paddingBottom: Theme.spacing.xxxl,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: Theme.spacing.xl,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: Colors.primaryPastel,
    borderWidth: 3,
    borderColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Theme.spacing.md,
  },
  avatarText: {
    fontSize: 36,
    fontFamily: Theme.fonts.bold,
    color: Colors.primaryDark,
  },
  userName: {
    fontFamily: Theme.fonts.extraBold,
    fontSize: Theme.fontSize.xl,
    color: Colors.textPrimary,
    marginBottom: Theme.spacing.sm,
  },
  planBadge: {
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.xs,
    borderRadius: Theme.radius.full,
    backgroundColor: Colors.primaryPastel,
  },
  planText: {
    fontFamily: Theme.fonts.semiBold,
    fontSize: Theme.fontSize.sm,
    color: Colors.primaryDark,
  },
  menuSection: {
    marginBottom: Theme.spacing.md,
    gap: Theme.spacing.sm,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Theme.radius.md,
    padding: Theme.spacing.md,
    gap: Theme.spacing.md,
    ...Theme.shadow.sm,
  },
  menuIcon: { width: 24, textAlign: 'center' },
  menuLabel: {
    flex: 1,
    fontFamily: Theme.fonts.semiBold,
    fontSize: Theme.fontSize.sm,
    color: Colors.textPrimary,
  },
  menuArrow: {
    fontSize: 22,
    color: Colors.textMuted,
    fontFamily: Theme.fonts.regular,
  },
  apisCard: {
    padding: Theme.spacing.md,
    marginBottom: Theme.spacing.md,
  },
  apisRow: {
    flexDirection: 'row',
    gap: Theme.spacing.sm,
    flexWrap: 'wrap',
  },
  apiBadge: {
    paddingVertical: 6,
    paddingHorizontal: Theme.spacing.md,
    borderRadius: Theme.radius.full,
  },
  apiText: {
    fontFamily: Theme.fonts.semiBold,
    fontSize: Theme.fontSize.sm,
  },
  planCard: {
    padding: Theme.spacing.md,
    marginBottom: Theme.spacing.md,
  },
  upgradeButton: {
    backgroundColor: Colors.plus,
    borderRadius: Theme.radius.full,
    paddingVertical: Theme.spacing.md,
    alignItems: 'center',
  },
  upgradeText: {
    fontFamily: Theme.fonts.bold,
    fontSize: Theme.fontSize.sm,
    color: Colors.white,
  },
  logoutButton: {
    marginTop: Theme.spacing.sm,
  },
});
