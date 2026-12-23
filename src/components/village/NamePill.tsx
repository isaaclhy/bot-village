import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useEffect } from 'react';
import { colors, fonts } from '../../theme/tokens';

type Props = {
  name: string;
  color: string;
  pulsing?: boolean;
  variant?: 'bot' | 'you' | 'soft';
};

export function NamePill({ name, color, pulsing = false, variant = 'bot' }: Props) {
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (pulsing) {
      pulse.set(withRepeat(withTiming(0.35, { duration: 620 }), -1, true));
    } else {
      pulse.set(withTiming(1, { duration: 180 }));
    }
  }, [pulsing, pulse]);

  const dotStyle = useAnimatedStyle(() => ({
    opacity: pulse.get(),
    transform: [{ scale: pulsing ? 0.85 + pulse.get() * 0.3 : 1 }],
  }));

  if (variant === 'you') {
    return (
      <View style={styles.you}>
        <Text style={styles.youText}>You</Text>
      </View>
    );
  }

  if (variant === 'soft') {
    return (
      <View style={styles.soft}>
        <Text style={styles.softText}>{name}</Text>
      </View>
    );
  }

  return (
    <View style={styles.bot}>
      <Animated.View style={[styles.dot, { backgroundColor: color }, dotStyle]} />
      <Text style={styles.botText}>{name}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bot: {
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.namePill,
    paddingHorizontal: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1.5 },
  },
  dot: {
    width: 4.5,
    height: 4.5,
    borderRadius: 3,
  },
  botText: {
    color: colors.white,
    fontSize: 8.5,
    fontFamily: fonts.fredoka,
    letterSpacing: 0.1,
  },
  you: {
    height: 20,
    borderRadius: 10,
    paddingHorizontal: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.woodTop,
    borderWidth: 1.5,
    borderColor: '#e8b84a',
  },
  youText: {
    color: colors.goldYou,
    fontSize: 12,
    fontFamily: fonts.fredoka,
    letterSpacing: 0.3,
  },
  soft: {
    height: 16,
    borderRadius: 8,
    paddingHorizontal: 7,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,253,248,0.94)',
    borderWidth: 1.2,
    borderColor: '#b9a487',
    borderStyle: 'dashed',
  },
  softText: {
    color: '#5a4330',
    fontSize: 9,
    fontFamily: fonts.fredoka,
  },
});
