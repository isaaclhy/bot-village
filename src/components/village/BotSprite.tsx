import { Image, Pressable, StyleSheet, View } from 'react-native';
import { useEffect } from 'react';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { SPRITES, type BotId } from '../../data/demoBots';
import type { BotActivity, WalkPath } from '../../state/botStore';
import { colors } from '../../theme/tokens';
import { NamePill } from './NamePill';
import { SpeechBubble } from './SpeechBubble';

export type BotSpriteModel = {
  id: BotId;
  name: string;
  color: string;
  height: number;
  aspect: number;
  x: number;
  y: number;
  facing: 1 | -1;
  activity: BotActivity;
  selected: boolean;
  callout: string | null;
  walk: WalkPath | null;
  working: boolean;
};

type Props = {
  bot: BotSpriteModel;
  onPress: (id: BotId) => void;
};

function quad(t: number, a: number, b: number, c: number) {
  'worklet';
  const u = 1 - t;
  return u * u * a + 2 * u * t * b + t * t * c;
}

export function BotSprite({ bot, onPress }: Props) {
  const progress = useSharedValue(bot.walk ? 0 : 1);
  const hop = useSharedValue(0);
  const breath = useSharedValue(0);
  const fromX = useSharedValue(bot.walk?.from.x ?? bot.x);
  const fromY = useSharedValue(bot.walk?.from.y ?? bot.y);
  const ctrlX = useSharedValue(bot.walk?.control.x ?? bot.x);
  const ctrlY = useSharedValue(bot.walk?.control.y ?? bot.y);
  const toX = useSharedValue(bot.walk?.to.x ?? bot.x);
  const toY = useSharedValue(bot.walk?.to.y ?? bot.y);
  const walking = useSharedValue(bot.walk ? 1 : 0);
  const facing = useSharedValue(bot.facing);
  const restX = useSharedValue(bot.x);
  const restY = useSharedValue(bot.y);

  useEffect(() => {
    restX.set(bot.x);
    restY.set(bot.y);
    facing.set(bot.facing);
    if (bot.walk) {
      fromX.set(bot.walk.from.x);
      fromY.set(bot.walk.from.y);
      ctrlX.set(bot.walk.control.x);
      ctrlY.set(bot.walk.control.y);
      toX.set(bot.walk.to.x);
      toY.set(bot.walk.to.y);
      walking.set(1);
      progress.set(0);
      progress.set(withTiming(1, { duration: bot.walk.durationMs, easing: Easing.linear }));
    } else {
      walking.set(0);
      progress.set(1);
    }
  }, [bot.facing, bot.walk, bot.x, bot.y, ctrlX, ctrlY, facing, fromX, fromY, progress, restX, restY, toX, toY, walking]);

  useEffect(() => {
    if (bot.activity === 'walkingToUser' || bot.activity === 'walkingHome') {
      hop.set(withRepeat(withSequence(withTiming(1, { duration: 150 }), withTiming(0, { duration: 150 })), -1, false));
      breath.set(0);
    } else if (bot.activity === 'working' || bot.activity === 'atUser') {
      hop.set(withRepeat(withSequence(withTiming(1, { duration: 280 }), withTiming(0, { duration: 280 })), -1, false));
      breath.set(0);
    } else {
      hop.set(withTiming(0, { duration: 180 }));
      breath.set(withRepeat(withTiming(1, { duration: 1500 }), -1, true));
    }
  }, [bot.activity, breath, hop]);

  const wrapStyle = useAnimatedStyle(() => {
    const t = progress.get();
    const x = walking.get() ? quad(t, fromX.get(), ctrlX.get(), toX.get()) : restX.get();
    const y = walking.get() ? quad(t, fromY.get(), ctrlY.get(), toY.get()) : restY.get();
    return {
      position: 'absolute' as const,
      left: x - 46,
      top: y - bot.height - 36,
      zIndex: Math.round(y),
    };
  });

  const bodyStyle = useAnimatedStyle(() => {
    const bounce = hop.get();
    const idle = breath.get();
    const walkingNow = walking.get() === 1;
    const lift = walkingNow ? -5.5 * bounce : bot.activity === 'idle' ? -1.8 * idle : -4.2 * bounce;
    const tilt = walkingNow ? (facing.get() === 1 ? 5 : -5) * bounce : bot.activity === 'working' ? 3 * (bounce - 0.5) : 0;
    const squashX = walkingNow ? 1 + 0.06 * bounce : 1;
    const squashY = walkingNow ? 1 - 0.08 * bounce : 1;
    return {
      transform: [
        { translateY: lift },
        { rotate: `${tilt}deg` },
        { scaleX: facing.get() * squashX },
        { scaleY: squashY },
      ],
    };
  });

  const shadowStyle = useAnimatedStyle(() => {
    const bounce = hop.get();
    const walkingNow = walking.get() === 1;
    const scale = walkingNow ? 1 - 0.22 * bounce : 1 - 0.08 * bounce;
    return {
      transform: [{ scaleX: scale }, { scaleY: scale }],
      opacity: walkingNow ? 0.85 - 0.2 * bounce : 0.9,
    };
  });

  const width = bot.height * bot.aspect;
  const showBubble = Boolean(bot.callout);
  const tail = bot.x > 196 ? 'right' : 'left';
  const dotColor = bot.working ? colors.workingDot : bot.activity === 'atUser' ? colors.waitingDot : bot.color;

  return (
    <Animated.View style={[wrapStyle, styles.wrap]} pointerEvents="box-none">
      <Pressable onPress={() => onPress(bot.id)} hitSlop={6} style={styles.hit}>
        {showBubble ? (
          <View style={[styles.bubble, tail === 'right' ? styles.bubbleRight : styles.bubbleLeft]}>
            <SpeechBubble text={bot.callout ?? ''} tail={tail} />
          </View>
        ) : null}
        <View style={styles.stage}>
          <Animated.View style={[styles.shadow, shadowStyle]} />
          {bot.selected ? <View style={styles.sel} /> : null}
          <Animated.View style={[{ width, height: bot.height }, bodyStyle]}>
            <Image source={SPRITES[bot.id]} style={{ width, height: bot.height }} resizeMode="contain" />
          </Animated.View>
          <View style={styles.pill}>
            <NamePill name={bot.name} color={dotColor} pulsing={bot.working} />
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: 92,
    height: 92,
    overflow: 'visible',
  },
  hit: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  bubble: {
    position: 'absolute',
    top: 0,
    zIndex: 4,
  },
  bubbleLeft: {
    left: 28,
  },
  bubbleRight: {
    right: 28,
  },
  stage: {
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  shadow: {
    position: 'absolute',
    width: 18,
    height: 5.2,
    borderRadius: 10,
    backgroundColor: 'rgba(50,60,25,0.28)',
    bottom: 16,
  },
  sel: {
    position: 'absolute',
    width: 31.5,
    height: 11.4,
    borderRadius: 16,
    backgroundColor: 'rgba(59,130,246,0.78)',
    bottom: 13,
    shadowColor: '#3b82f6',
    shadowOpacity: 0.5,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
  pill: {
    marginTop: 3,
  },
});
