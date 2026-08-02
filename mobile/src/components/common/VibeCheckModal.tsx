// ============================================================
// VibeCheckModal — Modal interactivo de Vibe Check
// ============================================================
import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { Theme } from '../../constants/theme';
import { MaraiButton } from './MaraiButton';

import { useAuth } from '../../context/AuthContext';

const { width } = Dimensions.get('window');

/**
 * Propiedades para el componente VibeCheckModal.
 */
interface VibeCheckModalProps {
  /** Indica si el modal es visible */
  visible: boolean;
  /** Funcion que se ejecuta para cerrar el modal */
  onClose: () => void;
  /** Indice de animo inicial opcional (0: Genial, 4: Estresado) */
  initialMoodIndex?: number | null;
  /** Funcion de callback que se ejecuta al terminar el Vibe Check, devolviendo la vibrancia, el estado, la descripcion y factores */
  onComplete: (vibranciaChange: number, finalVibrancia: number, estadoMascota: string, selectedMoodDesc: string, factors: string[]) => void;
}

const MOODS = [
  { value: 1, label: 'Estresado', image: require('../../../assets/images/estadito5.png'), baseScore: 10, desc: 'Crítico' },
  { value: 2, label: 'Mal',       image: require('../../../assets/images/estadito4.png'), baseScore: 25, desc: 'Crítico' },
  { value: 3, label: 'Regular',   image: require('../../../assets/images/estadito3.png'), baseScore: 50, desc: 'Estrés' },
  { value: 4, label: 'Bien',      image: require('../../../assets/images/estadito2.png'), baseScore: 75, desc: 'Alerta' },
  { value: 5, label: 'Genial',    image: require('../../../assets/images/estadito1.png'), baseScore: 95, desc: 'Óptimo' },
];

const FACTORS = [
  { id: 'trafico', label: 'Tráfico', type: 'estresor', value: -15 },
  { id: 'trabajo', label: 'Trabajo pesado', type: 'estresor', value: -20 },
  { id: 'cansancio', label: 'Falta de sueño', type: 'estresor', value: -15 },
  { id: 'ejercicio', label: 'Hice ejercicio', type: 'boost', value: 15 },
  { id: 'alimentacion', label: 'Comí saludable', type: 'boost', value: 10 },
  { id: 'estudio', label: 'Estudio/Tareas', type: 'estresor', value: -10 },
];

/**
 * Modal interactivo que guia al usuario a traves de un "Vibe Check" de tres pasos:
 * 1. Seleccion del estado de animo del dia.
 * 2. Seleccion de factores que influyen en su bienestar.
 * 3. Visualizacion del resultado de la mascota (optimo, alerta, estres, critico) y guardado.
 */
export const VibeCheckModal: React.FC<VibeCheckModalProps> = ({
  visible,
  onClose,
  initialMoodIndex,
  onComplete,
}) => {
  const [step, setStep] = useState(1);
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [selectedFactors, setSelectedFactors] = useState<string[]>([]);
  const { user } = useAuth();

  const userEstado = user?.estado || 'optimo';

  // Configuración de colores del modal según el estado de la mascota
  const modalColorConfig = {
    optimo: {
      primaryColor: '#1D9E75',
      pastelBg: '#E7F3EB',
    },
    alerta: {
      primaryColor: '#D97706',
      pastelBg: '#FEF3C7',
    },
    estres: {
      primaryColor: '#EA580C',
      pastelBg: '#FFEDD5',
    },
    critico: {
      primaryColor: '#E24B4A',
      pastelBg: '#FEE2E2',
    },
  }[userEstado] || {
    primaryColor: '#1D9E75',
    pastelBg: '#E7F3EB',
  };

  // Sincronizar el estado seleccionado si se abrió desde la HomeScreen
  useEffect(() => {
    if (visible) {
      setStep(1);
      if (initialMoodIndex !== undefined && initialMoodIndex !== null) {
        setSelectedMood(initialMoodIndex);
      } else {
        setSelectedMood(null);
      }
      setSelectedFactors([]);
    }
  }, [visible, initialMoodIndex]);

  const toggleFactor = (id: string) => {
    setSelectedFactors((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
    );
  };

  // Calcular impacto de Vibrancia según la fórmula simplificada: V = BaseMood + Sum(Factors)
  const calculateResult = () => {
    if (selectedMood === null) return { change: 0, final: 87, estado: 'Óptimo', mascotImage: require('../../../assets/images/marai-optimo.png') };

    const moodObj = MOODS[selectedMood];
    let finalScore = moodObj.baseScore;

    // Aplicar estresores y boosts seleccionados
    selectedFactors.forEach((factorId) => {
      const factor = FACTORS.find((f) => f.id === factorId);
      if (factor) {
        finalScore += factor.value;
      }
    });

    // Acotar el score entre 0 y 100
    finalScore = Math.max(0, Math.min(100, finalScore));

    // Determinar el nuevo estado del capibara
    let estado = 'Óptimo';
    let mascotImage = require('../../../assets/images/marai-optimo.png');
    if (finalScore >= 80) {
      estado = 'Óptimo';
    } else if (finalScore >= 55) {
      estado = 'Alerta';
      mascotImage = require('../../../assets/images/marai-alerta.png');
    } else if (finalScore >= 30) {
      estado = 'Estrés';
      mascotImage = require('../../../assets/images/marai-estres.png');
    } else {
      estado = 'Crítico';
      mascotImage = require('../../../assets/images/marai-critico.png');
    }

    const change = finalScore - 87; // Tomando 87 como valor base mock

    return {
      change,
      final: finalScore,
      estado,
      mascotImage,
    };
  };

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
    } else {
      const res = calculateResult();
      const moodLabel = selectedMood !== null ? MOODS[selectedMood].label : 'Normal';
      const factorsLabels = selectedFactors.map(id => FACTORS.find(f => f.id === id)?.label || id);
      onComplete(res.change, res.final, res.estado, moodLabel, factorsLabels);
      onClose();
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const result = calculateResult();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          {/* Cabecera con Botón Cerrar */}
          <View style={styles.header}>
            <Text style={[styles.title, { color: modalColorConfig.primaryColor }]}>
              {step === 1 && '¿Cómo te sientes hoy?'}
              {step === 2 && '¿Qué influye en tu día?'}
              {step === 3 && '¡Vibe Check Listo!'}
            </Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close-circle" size={28} color={Colors.textMuted} />
            </TouchableOpacity>
          </View>

          {/* Indicador de Pasos (Pills) */}
          <View style={styles.stepsIndicator}>
            <View style={[styles.stepBar, step >= 1 && { backgroundColor: modalColorConfig.primaryColor }]} />
            <View style={[styles.stepBar, step >= 2 && { backgroundColor: modalColorConfig.primaryColor }]} />
            <View style={[styles.stepBar, step >= 3 && { backgroundColor: modalColorConfig.primaryColor }]} />
          </View>

          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            {/* PASO 1: Selección de Estadito */}
            {step === 1 && (
              <View style={styles.stepContainer}>
                <Text style={styles.subtitle}>
                  En una escala del 1 al 5 como te sientes el dia de hoy:
                </Text>

                <View style={styles.moodGrid}>
                  {MOODS.map((mood, idx) => {
                    const isSelected = selectedMood === idx;
                    return (
                      <View key={mood.label} style={styles.moodItemContainer}>
                        <Text style={[
                          styles.moodScaleNumber,
                          isSelected && { color: modalColorConfig.primaryColor }
                        ]}>
                          {mood.value}
                        </Text>
                        <TouchableOpacity
                          style={[
                            styles.moodOval,
                            isSelected && { borderColor: modalColorConfig.primaryColor, backgroundColor: modalColorConfig.pastelBg },
                          ]}
                          activeOpacity={0.8}
                          onPress={() => setSelectedMood(idx)}
                        >
                          <Image
                            source={mood.image}
                            style={styles.moodImage}
                            resizeMode="contain"
                          />
                        </TouchableOpacity>
                        <Text style={[
                          styles.moodScaleLabel,
                          isSelected && { color: modalColorConfig.primaryColor, fontFamily: Theme.fonts.bold }
                        ]}>
                          {mood.label}
                        </Text>
                      </View>
                    );
                  })}
                </View>

                <MaraiButton
                  title="Siguiente"
                  onPress={handleNext}
                  disabled={selectedMood === null}
                  style={styles.actionButton}
                />

                <TouchableOpacity onPress={onClose} style={styles.skipButton}>
                  <Text style={styles.skipText}>
                    Puedes omitir → el sistema usa tu último registro
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {/* PASO 2: Selección de Factores / Estresores */}
            {step === 2 && (
              <View style={styles.stepContainer}>
                <Text style={styles.subtitle}>
                  Selecciona los factores que están impactando tu nivel de energía y bienestar hoy.
                </Text>

                <View style={styles.factorsGrid}>
                  {FACTORS.map((factor) => {
                    const isSelected = selectedFactors.includes(factor.id);
                    return (
                      <TouchableOpacity
                        key={factor.id}
                        style={[
                          styles.factorChip,
                          isSelected && { borderColor: modalColorConfig.primaryColor, backgroundColor: modalColorConfig.pastelBg },
                        ]}
                        onPress={() => toggleFactor(factor.id)}
                        activeOpacity={0.7}
                      >
                        <Text style={[
                          styles.factorLabel,
                          isSelected && { color: modalColorConfig.primaryColor },
                        ]}>
                          {factor.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <View style={styles.buttonRow}>
                  <TouchableOpacity onPress={handleBack} style={styles.backButton}>
                    <Text style={[styles.backButtonText, { color: modalColorConfig.primaryColor }]}>Volver</Text>
                  </TouchableOpacity>

                  <MaraiButton
                    title="Siguiente"
                    onPress={handleNext}
                    style={{ ...styles.nextStepButton, paddingHorizontal: 0 }}
                  />
                </View>
              </View>
            )}

            {/* PASO 3: Resultado del Vibe Check */}
            {step === 3 && (
              <View style={styles.stepContainer}>
                <View style={styles.resultContainer}>
                  {/* Ilustración de la mascota dinámica según el nuevo estado */}
                  <Image
                    source={result.mascotImage}
                    style={styles.resultMascot}
                    resizeMode="contain"
                  />

                  <Text style={styles.resultTitle}>Tu estado de hoy es: {result.estado}</Text>
                  <Text style={styles.resultDesc}>
                    Hemos registrado tu estado de ánimo con éxito.
                  </Text>
                </View>

                <View style={styles.buttonRow}>
                  <TouchableOpacity onPress={handleBack} style={styles.backButton}>
                    <Text style={[styles.backButtonText, { color: modalColorConfig.primaryColor }]}>Volver</Text>
                  </TouchableOpacity>

                  <MaraiButton
                    title="Guardar Registro"
                    onPress={handleNext}
                    style={{ ...styles.nextStepButton, paddingHorizontal: 0 }}
                  />
                </View>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: width * 0.9,
    backgroundColor: '#FAF9F5', // Crema cálido
    borderRadius: Theme.radius.xl,
    padding: Theme.spacing.lg,
    maxHeight: '85%',
    ...Theme.shadow.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Theme.spacing.md,
  },
  title: {
    fontFamily: Theme.fonts.bold,
    fontSize: Theme.fontSize.lg,
    color: Colors.primaryDark,
  },
  closeButton: {
    padding: Theme.spacing.xs,
  },
  stepsIndicator: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Theme.spacing.sm,
    marginBottom: Theme.spacing.lg,
  },
  stepBar: {
    flex: 1,
    height: 6,
    backgroundColor: '#E5E7EB',
    borderRadius: Theme.radius.full,
  },
  stepBarActive: {
    backgroundColor: Colors.primary,
  },
  content: {
    flexGrow: 1,
  },
  stepContainer: {
    alignItems: 'center',
  },
  moodGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: Theme.spacing.xl,
  },
  moodOval: {
    width: (width * 0.76) / 5 - 4,
    height: 64,
    borderRadius: Theme.radius.full,
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    ...Theme.shadow.sm,
    marginBottom: Theme.spacing.xs,
  },
  moodOvalSelected: {
    borderColor: Colors.primary,
    backgroundColor: '#E7F3EB',
  },
  moodImage: {
    width: 44,
    height: 44,
  },
  moodItemContainer: {
    alignItems: 'center',
    flex: 1,
  },
  moodScaleNumber: {
    fontFamily: Theme.fonts.bold,
    fontSize: Theme.fontSize.sm,
    color: Colors.textMuted,
    marginBottom: 4,
  },
  moodScaleNumberActive: {
    color: Colors.primaryDark,
  },
  moodScaleLabel: {
    fontFamily: Theme.fonts.regular,
    fontSize: Theme.fontSize.xs - 2,
    color: Colors.textMuted,
    textAlign: 'center',
  },
  moodScaleLabelActive: {
    fontFamily: Theme.fonts.bold,
    color: Colors.primaryDark,
  },
  actionButton: {
    width: '100%',
    marginBottom: Theme.spacing.md,
  },
  skipButton: {
    marginTop: Theme.spacing.xs,
  },
  skipText: {
    fontFamily: Theme.fonts.semiBold,
    fontSize: Theme.fontSize.sm,
    color: '#7F77DD', // Lavanda del branding
    textDecorationLine: 'underline',
  },
  subtitle: {
    fontFamily: Theme.fonts.regular,
    fontSize: Theme.fontSize.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Theme.spacing.lg,
  },
  factorsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: Theme.spacing.sm,
    marginBottom: Theme.spacing.xl,
  },
  factorChip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: Theme.radius.full,
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.sm,
    ...Theme.shadow.sm,
  },
  factorChipSelected: {
    borderColor: Colors.primary,
    backgroundColor: '#E7F3EB',
  },
  factorLabel: {
    fontFamily: Theme.fonts.semiBold,
    fontSize: Theme.fontSize.sm,
    color: Colors.textSecondary,
  },
  factorLabelSelected: {
    color: Colors.primaryDark,
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    gap: Theme.spacing.md,
  },
  backButton: {
    flex: 1,
    height: Theme.buttonHeight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonText: {
    fontFamily: Theme.fonts.bold,
    fontSize: Theme.fontSize.base,
    color: Colors.textSecondary,
    textDecorationLine: 'underline',
  },
  nextStepButton: {
    flex: 2,
  },
  resultContainer: {
    alignItems: 'center',
    width: '100%',
    marginBottom: Theme.spacing.lg,
  },
  resultMascot: {
    width: 150,
    height: 120,
    marginBottom: Theme.spacing.md,
  },
  resultTitle: {
    fontFamily: Theme.fonts.bold,
    fontSize: Theme.fontSize.lg,
    color: Colors.textPrimary,
    marginBottom: Theme.spacing.xs,
  },
  resultDesc: {
    fontFamily: Theme.fonts.regular,
    fontSize: Theme.fontSize.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Theme.spacing.md,
  },
  impactCard: {
    backgroundColor: '#DCFCE7', // Verde clarito
    borderColor: '#22C55E',
    borderWidth: 1,
    borderRadius: Theme.radius.md,
    padding: Theme.spacing.md,
    alignItems: 'center',
    width: '80%',
    marginTop: Theme.spacing.sm,
  },
  impactValue: {
    fontFamily: Theme.fonts.extraBold,
    fontSize: Theme.fontSize['2xl'],
    color: '#15803d',
  },
  impactLabel: {
    fontFamily: Theme.fonts.semiBold,
    fontSize: Theme.fontSize.xs,
    color: '#166534',
    marginTop: 2,
  },
});
