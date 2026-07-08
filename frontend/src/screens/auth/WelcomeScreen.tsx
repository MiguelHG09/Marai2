// ============================================================
// WelcomeScreen — Pantalla de inicio con logo y botones de acceso
// ============================================================
import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/AuthNavigator';
import { MaraiHeaderStrip } from '../../components/common/MaraiHeader';
import { MaraiButton } from '../../components/common/MaraiButton';
import { Colors } from '../../constants/colors';
import { Theme } from '../../constants/theme';

const { width } = Dimensions.get('window');

type Props = {
  navigation: NativeStackNavigationProp<AuthStackParamList, 'Welcome'>;
};

/**
 * Pantalla de bienvenida principal (WelcomeScreen) de la aplicacion MARAI.
 * Muestra el eslogan de la marca y proporciona las opciones de acceso rapido
 * para nuevos usuarios (registro/onboarding) o usuarios existentes (login).
 */
export default function WelcomeScreen({ navigation }: Props) {
  return (
    <View style={styles.container}>
      <MaraiHeaderStrip />

      <View style={styles.content}>
        {/* Ilustración principal (Mascota + Logo integrado) */}
        <Image
          source={require('../../../assets/images/login.png')}
          style={styles.mascot}
          resizeMode="contain"
        />

        <Text style={styles.tagline}>Cuida a Marai. Cuídate a ti.</Text>

        {/* Botones */}
        <View style={styles.buttonsContainer}>
          <MaraiButton
            title="Soy nuevo / Empezar"
            onPress={() => navigation.navigate('OnboardingPersonal')}
            variant="primary"
          />
          <View style={styles.buttonSpacing} />
          <MaraiButton
            title="Ya tengo cuenta"
            onPress={() => navigation.navigate('Login')}
            variant="secondary"
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background, // Gris cálido/crema #F1EFE8
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Theme.spacing.xl,
    paddingBottom: Theme.spacing.xxl,
  },
  mascot: {
    width: width * 0.8,
    height: (width * 0.8) * (251 / 323),
    alignSelf: 'center',
    marginTop: Theme.spacing.lg,
    marginBottom: Theme.spacing.md,
  },
  tagline: {
    fontFamily: Theme.fonts.regular,
    fontSize: Theme.fontSize.sm,
    color: '#8A827B', // Gris/marrón claro
    marginBottom: Theme.spacing.xxl,
    textAlign: 'center',
  },
  buttonsContainer: {
    width: '100%',
  },
  buttonSpacing: {
    height: Theme.spacing.md,
  },
});
