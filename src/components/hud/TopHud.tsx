import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useEffect } from 'react';
import Svg, { Path } from 'react-native-svg';
import { colors, fonts } from '../../theme/tokens';

type Props = {
  topInset: number;
  doneCount: number;
  activeCount: number;
  onDonePress: () => void;
  onActivePress: () => void;
};

function formatDate(date = new Date()): string {
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export function TopHud({ topInset, doneCount, activeCount, onDonePress, onActivePress }: Props) {
  const pulse = useSharedValue(1);

  useEffect(() => {
    pulse.set(withRepeat(withTiming(0.45, { duration: 800 }), -1, true));
  }, [pulse]);

  const dotStyle = useAnimatedStyle(() => ({
    opacity: pulse.get(),
    transform: [{ scale: 0.85 + pulse.get() * 0.25 }],
  }));

  return (
    <View pointerEvents="box-none" style={[styles.row, { top: topInset + 8 }]}>
      <View style={styles.datePill}>
        <Text style={styles.dateText}>{formatDate()}</Text>
      </View>
      <View style={styles.right}>
        <Pressable onPress={onDonePress}>
          <LinearGradient colors={[colors.gold, colors.goldDeep]} style={styles.donePill}>
            <Svg viewBox="0 0 24 24" width={15} height={15}>
              <Path
                d="M12 2.5l2.8 6 6.5.7-4.9 4.4 1.4 6.5L12 16.7 6.2 20.1l1.4-6.5L2.7 9.2l6.5-.7z"
                fill="#ffc83a"
                stroke="#b8740a"
                strokeWidth={1.4}
                strokeLinejoin="round"
              />
            </Svg>
            <Text style={styles.doneText}>{doneCount} done</Text>
          </LinearGradient>
        </Pressable>
        <Pressable onPress={onActivePress}>
          <LinearGradient colors={[colors.tealTop, colors.tealBottom]} style={styles.activePill}>
            <Animated.View style={[styles.activeDot, dotStyle]} />
            <Text style={styles.activeText}>{activeCount} active</Text>
          </LinearGradient>
        </Pressable>
      </View>
    </View>
  );
}

const pillShadow = {
  shadowColor: '#503719',
  shadowOpacity: 0.12,
  shadowRadius: 10,
  shadowOffset: { width: 0, height: 4 },
};

const styles = StyleSheet.create({
  row: {
    position: 'absolute',
    left: 14,
    right: 14,
    height: 30,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 40,
  },
  datePill: {
    height: 30,
    borderRadius: 15,
    paddingHorizontal: 13,
    justifyContent: 'center',
    backgroundColor: colors.creamSoft,
    borderWidth: 1.5,
    borderColor: colors.white,
    ...pillShadow,
  },
  dateText: {
    color: colors.brown,
    fontSize: 13,
    fontFamily: fonts.fredoka,
  },
  right: {
    flexDirection: 'row',
    gap: 6,
  },
  donePill: {
    height: 30,
    borderRadius: 15,
    paddingLeft: 8,
    paddingRight: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.9)',
  },
  doneText: {
    color: colors.goldText,
    fontSize: 13,
    fontFamily: fonts.fredoka,
  },
  activePill: {
    height: 30,
    borderRadius: 15,
    paddingLeft: 9,
    paddingRight: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.9)',
  },
  activeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.tealDot,
  },
  activeText: {
    color: colors.white,
    fontSize: 13,
    fontFamily: fonts.fredoka,
  },
});
