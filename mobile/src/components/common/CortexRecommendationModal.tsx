import React, { useState, useEffect, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { Theme } from '../../constants/theme';
import { MaraiButton } from './MaraiButton';

const { width } = Dimensions.get('window');

interface CortexRecommendationModalProps {
  visible: boolean;
  onClose: () => void;
  mockRecommendation: string;
}

export const CortexRecommendationModal: React.FC<CortexRecommendationModalProps> = ({
  visible,
  onClose,
  mockRecommendation,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedCard, setSelectedCard] = useState<number | null>(null);

  // Animated values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const flipAnim = useRef(new Animated.Value(0)).current;
  const crossfadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      setStep(1);
      setSelectedCard(null);
      fadeAnim.setValue(0);
      flipAnim.setValue(0);
      crossfadeAnim.setValue(0);

      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }).start();

      Animated.loop(
        Animated.sequence([
          Animated.delay(600),
          Animated.timing(crossfadeAnim, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.delay(600),
          Animated.timing(crossfadeAnim, {
            toValue: 0,
            duration: 2000,
            useNativeDriver: true,
          }),
        ])
      ).start();


      const timer = setTimeout(() => {
        setStep(2);
      }, 7000);

      return () => clearTimeout(timer);
    }
  }, [visible]);

  const handleCardPress = (index: number) => {
    if (selectedCard !== null) return;
    setSelectedCard(index);


    Animated.timing(flipAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start(() => {

      setTimeout(() => {
        setStep(3);
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }).start();
      }, 400);
    });
  };

  const frontInterpolate = flipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  const backInterpolate = flipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['180deg', '360deg'],
  });

  const frontAnimatedStyle = {
    transform: [{ rotateY: frontInterpolate }],
  };

  const backAnimatedStyle = {
    transform: [{ rotateY: backInterpolate }],
  };

  const renderCard = (index: number) => {
    const isSelected = selectedCard === index;
    const isOtherSelected = selectedCard !== null && selectedCard !== index;

    if (isOtherSelected) return <View key={index} style={[styles.cardWrapper, { opacity: 0 }]} />;

    return (
      <TouchableOpacity
        key={index}
        activeOpacity={0.9}
        onPress={() => handleCardPress(index)}
        style={[styles.cardWrapper, isSelected && styles.cardWrapperSelected]}
      >
        <Animated.View style={[styles.card, styles.cardFront, isSelected && frontAnimatedStyle]}>
          <View style={styles.cardInnerFront}>
            <Ionicons name="sparkles" size={24} color={Colors.white} />
            <Text style={styles.cardFrontText}>AMAI</Text>
          </View>
        </Animated.View>

        {isSelected && (
          <Animated.View style={[styles.card, styles.cardBack, backAnimatedStyle]}>
            <View style={styles.cardInnerBack}>
              <Ionicons name="leaf" size={40} color={Colors.primary} />
            </View>
          </Animated.View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={28} color={Colors.textMuted} />
          </TouchableOpacity>

          {step === 1 && (
            <Animated.View style={[styles.stepContainer, { opacity: fadeAnim }]}>
              <Text style={styles.title}>Analizando tus factores...</Text>
              <Text style={styles.subtitle}>Estamos preparando un consejo para ti.</Text>

              <View style={styles.imageStackContainer}>
                <Animated.Image
                  source={require('../../../assets/images/thinking_image.png')}
                  style={[styles.mascotImage, { position: 'absolute', opacity: crossfadeAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) }]}
                  resizeMode="contain"
                />
                <Animated.Image
                  source={require('../../../assets/images/idea_image.png')}
                  style={[styles.mascotImage, { position: 'absolute', opacity: crossfadeAnim }]}
                  resizeMode="contain"
                />
              </View>
            </Animated.View>
          )}

          {step === 2 && (
            <View style={styles.stepContainer}>
              <Text style={styles.title}>Elige una carta</Text>
              <Text style={styles.subtitle}>Tu recomendación del día está lista.</Text>

              <View style={styles.cardsRow}>
                {[0, 1, 2].map(renderCard)}
              </View>
            </View>
          )}

          {step === 3 && (
            <Animated.View style={[styles.stepContainer, styles.finalStep, { opacity: fadeAnim }]}>
              <View style={styles.finalCard}>
                <Ionicons name="star" size={40} color={'#F59E0B'} style={{ marginBottom: 16 }} />
                <Text style={styles.finalCardTitle}>Tu recomendación</Text>
                <Text style={styles.finalCardText}>{mockRecommendation}</Text>
              </View>

              <MaraiButton
                title="Entendido, ¡gracias!"
                onPress={onClose}
                style={styles.closeBtn}
              />
            </Animated.View>
          )}

        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Theme.spacing.md,
  },
  modalContainer: {
    width: '100%',
    height: '85%',
    backgroundColor: Colors.white,
    borderRadius: 32,
    padding: Theme.spacing.lg,
    overflow: 'hidden',
  },
  closeButton: {
    position: 'absolute',
    top: 24,
    right: 24,
    zIndex: 10,
    backgroundColor: Colors.surface,
    padding: 8,
    borderRadius: 20,
  },
  stepContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 40,
  },
  title: {
    fontFamily: Theme.fonts.bold,
    fontSize: 26,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontFamily: Theme.fonts.regular,
    fontSize: 16,
    color: Colors.textMuted,
    textAlign: 'center',
    marginBottom: 40,
  },
  imageStackContainer: {
    width: 250,
    height: 250,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mascotImage: {
    width: 250,
    height: 250,
  },
  cardsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  cardWrapper: {
    width: (width - 80) / 3,
    height: 160,
  },
  cardWrapperSelected: {
    width: 200,
    height: 280,
    zIndex: 100,
  },
  card: {
    width: '100%',
    height: '100%',
    borderRadius: 16,
    position: 'absolute',
    backfaceVisibility: 'hidden',
    elevation: 5,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  cardFront: {
    backgroundColor: Colors.primary,
  },
  cardInnerFront: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
    margin: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardFrontText: {
    color: Colors.white,
    fontFamily: Theme.fonts.bold,
    marginTop: 8,
    letterSpacing: 2,
    fontSize: 12,
  },
  cardBack: {
    backgroundColor: Colors.primaryPastel || '#FDF2F8',
  },
  cardInnerBack: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: Colors.primary,
    margin: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
  },
  finalStep: {
    justifyContent: 'flex-start',
    paddingTop: 60,
  },
  finalCard: {
    width: '100%',
    backgroundColor: Colors.primaryPastel || '#FDF2F8',
    borderRadius: 24,
    padding: Theme.spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.primaryLight,
    marginBottom: 40,
  },
  finalCardTitle: {
    fontFamily: Theme.fonts.bold,
    fontSize: 22,
    color: Colors.primaryDark || Colors.primary,
    marginBottom: 16,
  },
  finalCardText: {
    fontFamily: Theme.fonts.regular,
    fontSize: 18,
    color: Colors.textPrimary,
    textAlign: 'center',
    lineHeight: 28,
  },
  closeBtn: {
    width: '100%',
  },
});
