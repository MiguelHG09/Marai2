// ============================================================
// OnboardingPersonalScreen — Paso 1/3: Datos Personales
// ============================================================
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Modal,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { AuthStackParamList } from '../../../navigation/AuthNavigator';
import { MaraiHeaderStrip } from '../../../components/common/MaraiHeader';
import { MaraiButton } from '../../../components/common/MaraiButton';
import { MaraiInput } from '../../../components/common/MaraiInput';
import { MaraiCard } from '../../../components/common/MaraiCard';
import { Colors } from '../../../constants/colors';
import { Theme } from '../../../constants/theme';

type Props = {
  navigation: NativeStackNavigationProp<AuthStackParamList, 'OnboardingPersonal'>;
};

// Componente de progreso de pasos rediseñado
const StepIndicator = ({ currentStep }: { currentStep: number }) => (
  <View style={stepStyles.container}>
    {[1, 2, 3, 4].map((step) => (
      <View
        key={step}
        style={[
          stepStyles.dot,
          step === currentStep ? stepStyles.dotActive : stepStyles.dotInactive,
        ] as any}
      />
    ))}
  </View>
);

const stepStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  dot: {
    width: 45,
    height: 8,
    borderRadius: Theme.radius.full,
  },
  dotActive: {
    backgroundColor: '#1D9E75',
  },
  dotInactive: {
    backgroundColor: '#BCCDC8',
  },
});

const GENDERS = ['Femenino', 'Masculino', 'No binario', 'Prefiero no decirlo'];

/**
 * Pantalla del paso 1 de onboarding para nuevos usuarios en MARAI.*/
export default function OnboardingPersonalScreen({ navigation }: Props) {
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showTerms, setShowTerms] = useState(false);
  const [region, setRegion] = useState('');

  // Date Picker states
  const [date, setDate] = useState(new Date(2000, 0, 1));
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [dateSelected, setDateSelected] = useState(false);

  // Gender state
  const [genero, setGenero] = useState('');
  const [showGenderSelect, setShowGenderSelect] = useState(false);

  const [errors, setErrors] = useState({
    nombre: '', apellido: '', fechaNacimiento: '', email: '', password: '', genero: ''
  });

  const handleDateChange = (selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    if (selectedDate) {
      setDate(selectedDate);
      setDateSelected(true);
    }
  };

  const handleDismiss = () => {
    setShowDatePicker(false);
  };

  const formatDate = (d: Date) => {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const validate = () => {
    const e = { nombre: '', apellido: '', fechaNacimiento: '', email: '', password: '', genero: '' };
    if (!nombre.trim()) e.nombre = 'Requerido';
    if (!apellido.trim()) e.apellido = 'Requerido';
    if (!dateSelected) e.fechaNacimiento = 'Requerido';
    if (!genero) e.genero = 'Requerido';
    if (!password) {
      e.password = 'La contraseña es requerida';
    } else if (password.length < 8) {
      e.password = 'Mínimo 8 caracteres';
    } else if (!/[!@#$%^&*(),.?":{}|<>_\-\\\/\[\]]/.test(password)) {
      e.password = 'Requiere al menos 1 carácter especial';
    }
    setErrors(e);
    return !Object.values(e).some(Boolean);
  };

  const handleNext = () => {
    if (!validate()) return;
    setShowTerms(true);
  };

  const handleAcceptTerms = () => {
    setShowTerms(false);
    navigation.navigate('OnboardingHealth', {
      nombre,
      apellido,
      email,
      fechaNacimiento: formatDate(date),
      password,
      genero,
      region
    });
  };

  return (
    <View style={styles.container}>
      <MaraiHeaderStrip />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Navegación superior */}
        <View style={styles.navRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backCircle}>
            <Ionicons name="arrow-back" size={20} color="#1D9E75" />
          </TouchableOpacity>
          <StepIndicator currentStep={1} />
        </View>

        <MaraiCard style={styles.card}>
          {/* Banner de Cabecera */}
          <View style={styles.cardHeaderBanner}>
            <Text style={styles.cardHeaderTitle}>Datos Personales</Text>
          </View>

          <MaraiInput
            label="Nombre"
            placeholder=""
            value={nombre}
            onChangeText={setNombre}
            autoCapitalize="words"
            error={errors.nombre}
            inputStyle={styles.inputStyle}
            focusedBorderColor="#7F77DD"
          />
          <MaraiInput
            label="Apellido"
            placeholder=""
            value={apellido}
            onChangeText={setApellido}
            autoCapitalize="words"
            error={errors.apellido}
            inputStyle={styles.inputStyle}
            focusedBorderColor="#7F77DD"
          />

          <MaraiInput
            label="Región (Opcional)"
            placeholder="Ej: Norteamérica, Europa, LATAM..."
            value={region}
            onChangeText={setRegion}
            autoCapitalize="words"
            inputStyle={styles.inputStyle}
            focusedBorderColor="#7F77DD"
          />

          {/* Fecha de Nacimiento Selector */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Fecha de Nacimiento</Text>
            <TouchableOpacity
              style={[styles.inputSelector, errors.fechaNacimiento ? styles.inputError : null]}
              onPress={() => setShowDatePicker(true)}
              activeOpacity={0.7}
            >
              <Text style={[styles.selectorText, !dateSelected && styles.placeholderText]}>
                {dateSelected ? formatDate(date) : "YYYY-MM-DD"}
              </Text>
              <Ionicons name="calendar-outline" size={20} color="#7B746E" />
            </TouchableOpacity>
            {errors.fechaNacimiento ? <Text style={styles.errorText}>{errors.fechaNacimiento}</Text> : null}

            {showDatePicker && (
              <DateTimePicker
                value={date}
                mode="date"
                display="spinner"
                onValueChange={(event: any, selectedDate?: Date) => handleDateChange(selectedDate)}
                onDismiss={handleDismiss}
                maximumDate={new Date()}
              />
            )}
          </View>

          {/* Género Selector */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Género</Text>
            <TouchableOpacity
              style={[styles.inputSelector, errors.genero ? styles.inputError : null]}
              onPress={() => setShowGenderSelect(!showGenderSelect)}
              activeOpacity={0.7}
            >
              <Text style={[styles.selectorText, !genero && styles.placeholderText]}>
                {genero || "Selecciona tu género"}
              </Text>
              <Ionicons name={showGenderSelect ? "chevron-up" : "chevron-down"} size={20} color="#7B746E" />
            </TouchableOpacity>
            {errors.genero ? <Text style={styles.errorText}>{errors.genero}</Text> : null}

            {showGenderSelect && (
              <View style={styles.dropdown}>
                {GENDERS.map((g) => (
                  <TouchableOpacity
                    key={g}
                    style={styles.dropdownItem}
                    onPress={() => {
                      setGenero(g);
                      setShowGenderSelect(false);
                    }}
                  >
                    <Text style={styles.dropdownText}>{g}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          <MaraiInput
            label="Correo electrónico"
            placeholder="example@email.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            error={errors.email}
            inputStyle={styles.inputStyle}
            focusedBorderColor="#7F77DD"
          />

          <MaraiInput
            label="Contraseña"
            placeholder="••••••••"
            value={password}
            onChangeText={setPassword}
            isPassword
            error={errors.password}
            inputStyle={styles.inputStyle}
            focusedBorderColor="#7F77DD"
          />

          <View style={styles.buttonSpacing} />
          <MaraiButton title="Siguiente →" onPress={handleNext} variant="primary" />
        </MaraiCard>
      </ScrollView>

      {/* Modal de Términos y Condiciones */}
      <Modal visible={showTerms} transparent={true} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Privacidad y Salud Mental</Text>
            
            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
              <Text style={styles.modalText}>
                MARAI procesa información sensible relacionada a tu bienestar emocional y salud mental para poder personalizar sus recomendaciones y análisis.
                {'\n\n'}
                Al continuar, aceptas que:
                {'\n'}• Tus datos serán almacenados de forma segura y encriptada.
                {'\n'}• MARAI no sustituye la atención médica ni psicológica profesional.
                {'\n'}• Tus datos no serán vendidos a terceros.
                {'\n\n'}
                Al hacer clic en "Aceptar", confirmas que has leído y aceptas nuestros Términos y Condiciones y Política de Privacidad.
              </Text>
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => setShowTerms(false)}>
                <Text style={styles.modalCancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalAccept} onPress={handleAcceptTerms}>
                <Text style={styles.modalAcceptText}>Acepto</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E6E5EC',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Theme.spacing.lg,
    paddingTop: Theme.spacing.md,
    paddingBottom: Theme.spacing.xxl,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    minHeight: 44,
    marginBottom: Theme.spacing.lg,
    marginTop: Theme.spacing.sm,
  },
  backCircle: {
    position: 'absolute',
    left: 0,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#B3DAD0',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  card: {
    backgroundColor: '#CCE3DC',
    borderRadius: 32,
    padding: Theme.spacing.lg,
    marginBottom: Theme.spacing.lg,
    borderWidth: 0,
    elevation: 0,
    shadowColor: 'transparent',
    shadowOpacity: 0,
  },
  cardHeaderBanner: {
    backgroundColor: '#B5DAD0',
    borderRadius: 16,
    paddingVertical: Theme.spacing.md,
    alignItems: 'center',
    marginBottom: Theme.spacing.lg,
  },
  cardHeaderTitle: {
    fontFamily: Theme.fonts.bold,
    fontSize: Theme.fontSize.base,
    color: '#534AB7',
  },
  inputStyle: {
    backgroundColor: '#E5E4EB',
    borderWidth: 0,
    borderRadius: Theme.radius.md,
    elevation: 0,
    shadowColor: 'transparent',
  },
  inputContainer: {
    marginBottom: Theme.spacing.md,
  },
  label: {
    fontFamily: Theme.fonts.semiBold,
    fontSize: Theme.fontSize.sm,
    color: Colors.textSecondary,
    marginBottom: 6,
  },
  inputSelector: {
    backgroundColor: '#E5E4EB',
    height: 48,
    borderRadius: Theme.radius.md,
    paddingHorizontal: Theme.spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  inputError: {
    borderWidth: 1,
    borderColor: Colors.danger,
  },
  selectorText: {
    fontFamily: Theme.fonts.regular,
    fontSize: Theme.fontSize.base,
    color: Colors.textPrimary,
  },
  placeholderText: {
    color: '#9CA3AF',
  },
  errorText: {
    fontFamily: Theme.fonts.regular,
    fontSize: Theme.fontSize.xs,
    color: Colors.danger,
    marginTop: 4,
  },
  dropdown: {
    backgroundColor: '#FFFFFF',
    borderRadius: Theme.radius.md,
    marginTop: 4,
    borderWidth: 1,
    borderColor: '#E5E4EB',
    overflow: 'hidden',
  },
  dropdownItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  dropdownText: {
    fontFamily: Theme.fonts.regular,
    fontSize: Theme.fontSize.base,
    color: Colors.textPrimary,
  },
  buttonSpacing: {
    height: Theme.spacing.md,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Theme.spacing.lg,
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: Theme.radius.xl,
    padding: Theme.spacing.xl,
    width: '100%',
    maxHeight: '80%',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  modalTitle: {
    fontFamily: Theme.fonts.bold,
    fontSize: Theme.fontSize.lg,
    color: Colors.textPrimary,
    marginBottom: Theme.spacing.md,
    textAlign: 'center',
  },
  modalScroll: {
    marginBottom: Theme.spacing.lg,
  },
  modalText: {
    fontFamily: Theme.fonts.regular,
    fontSize: Theme.fontSize.sm,
    color: Colors.textMuted,
    lineHeight: 22,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Theme.spacing.md,
  },
  modalCancel: {
    paddingVertical: Theme.spacing.sm,
    paddingHorizontal: Theme.spacing.md,
    borderRadius: Theme.radius.full,
  },
  modalCancelText: {
    fontFamily: Theme.fonts.medium,
    fontSize: Theme.fontSize.base,
    color: Colors.textMuted,
  },
  modalAccept: {
    backgroundColor: '#1D9E75',
    paddingVertical: Theme.spacing.sm,
    paddingHorizontal: Theme.spacing.lg,
    borderRadius: Theme.radius.full,
  },
  modalAcceptText: {
    fontFamily: Theme.fonts.bold,
    fontSize: Theme.fontSize.base,
    color: '#FFFFFF',
  },
});
