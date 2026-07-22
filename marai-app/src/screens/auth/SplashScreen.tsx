// ============================================================
// SplashScreen — Pantalla de bienvenida con capibara durmiendo
// ============================================================
import React, { useEffect } from 'react';
import { View, Text, Image, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/AuthNavigator';
import { Colors } from '../../constants/colors';
import { Theme } from '../../constants/theme';

const { width, height } = Dimensions.get('window');

type Props = {
  navigation: NativeStackNavigationProp<AuthStackParamList, 'Splash'>;
};

/**
 * Pantalla de bienvenida (Splash Screen) con animacion o ilustracion de carga.
 * Muestra al usuario un mensaje de exito despues del registro o carga inicial y le redirige
 * a la pantalla de bienvenida principal (WelcomeScreen) despues de un breve lapso de tiempo.
 */
export default function SplashScreen({ navigation }: Props) {
  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.replace('Welcome');
    }, 2500);
    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <LinearGradient
      colors={Colors.gradientBlueSky}
      style={styles.container}
    >
      <View style={styles.content}>
        <Image
          source={require('../../../assets/images/login.png')}
          style={styles.mascot}
          resizeMode="contain"
        />
        <Text style={styles.message}>¡Has iniciado tu perfil{'\n'}exitosamente!</Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: Theme.spacing.xl,
  },
  mascot: {
    width: width * 0.55,
    height: width * 0.55,
    marginBottom: Theme.spacing.xl,
  },
  message: {
    fontFamily: Theme.fonts.bold,
    fontSize: Theme.fontSize['2xl'],
    color: '#3A6B8A',
    textAlign: 'center',
    lineHeight: 34,
  },
});
