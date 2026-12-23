import { Image, Pressable, StyleSheet, View } from 'react-native';
import { useMemo } from 'react';
import {
  GestureDetector,
  useCompetingGestures,
  useLongPressGesture,
  usePanGesture,
  usePinchGesture,
  useSimultaneousGestures,
  useTapGesture,
} from 'react-native-gesture-handler';
import Animated, {
  clamp,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { SPRITES, VILLAGE_BG, type BotId } from '../../data/demoBots';
import { colors, LAYOUT_HEIGHT, LAYOUT_WIDTH, NEW_AGENT, YOU_HOME } from '../../theme/tokens';
import { coverScale } from '../../utils/paths';
import { BotSprite, type BotSpriteModel } from './BotSprite';
import { NamePill } from './NamePill';

export type VillageCanvasProps = {
  bots: BotSpriteModel[];
  selectedBotId: string | null;
  screenWidth: number;
  screenHeight: number;
  onSelectBot: (id: BotId | null) => void;
  onNewAgent: () => void;
  onLongPressYou?: () => void;
};

export function VillageCanvas({
  bots,
  selectedBotId,
  screenWidth,
  screenHeight,
  onSelectBot,
  onNewAgent,
  onLongPressYou,
}: VillageCanvasProps) {
  const zoom = useSharedValue(1);
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const startZoom = useSharedValue(1);
  const startTx = useSharedValue(0);
  const startTy = useSharedValue(0);

  const baseScale = coverScale(screenWidth, screenHeight, LAYOUT_WIDTH, LAYOUT_HEIGHT);

  const clampNow = (nextX: number, nextY: number, nextZoom: number) => {
    'worklet';
    const scale = baseScale * nextZoom;
    const mapW = LAYOUT_WIDTH * scale;
    const mapH = LAYOUT_HEIGHT * scale;
    const maxX = Math.max(0, (mapW - screenWidth) / 2);
    const maxY = Math.max(0, (mapH - screenHeight) / 2);
    return {
      x: clamp(nextX, -maxX, maxX),
      y: clamp(nextY, -maxY, maxY),
    };
  };

  const pan = usePanGesture({
    minDistance: 8,
    onActivate: () => {
      startTx.set(tx.get());
      startTy.set(ty.get());
    },
    onUpdate: (event) => {
      const next = clampNow(startTx.get() + event.translationX, startTy.get() + event.translationY, zoom.get());
      tx.set(next.x);
      ty.set(next.y);
    },
  });

  const pinch = usePinchGesture({
    onActivate: () => {
      startZoom.set(zoom.get());
    },
    onUpdate: (event) => {
      const nextZoom = clamp(startZoom.get() * event.scale, 1, 2.6);
      zoom.set(nextZoom);
      const next = clampNow(tx.get(), ty.get(), nextZoom);
      tx.set(next.x);
      ty.set(next.y);
    },
  });

  const doubleTap = useTapGesture({
    numberOfTaps: 2,
    onActivate: () => {
      zoom.set(withTiming(1, { duration: 220 }));
      tx.set(withTiming(0, { duration: 220 }));
      ty.set(withTiming(0, { duration: 220 }));
    },
  });

  const youLongPress = useLongPressGesture({
    minDuration: 450,
    onActivate: () => {
      if (onLongPressYou) scheduleOnRN(onLongPressYou);
    },
  });

  const mapGestures = useSimultaneousGestures(pan, pinch);
  const canvasGesture = useCompetingGestures(doubleTap, mapGestures);

  const mapStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: tx.get() }, { translateY: ty.get() }, { scale: baseScale * zoom.get() }],
  }));

  const sorted = useMemo(() => [...bots].sort((a, b) => a.y - b.y), [bots]);
  const youWidth = YOU_HOME.height * (38.43 / 40);

  return (
    <View style={styles.root}>
      <GestureDetector gesture={canvasGesture}>
        <Animated.View style={styles.stage}>
          <Animated.View
            style={[
              styles.map,
              {
                width: LAYOUT_WIDTH,
                height: LAYOUT_HEIGHT,
                marginLeft: -LAYOUT_WIDTH / 2,
                marginTop: -LAYOUT_HEIGHT / 2,
              },
              mapStyle,
            ]}
          >
            <Pressable onPress={() => onSelectBot(null)} style={styles.bgPress}>
              <Image source={VILLAGE_BG} style={styles.bg} resizeMode="cover" />
            </Pressable>

            <View
              pointerEvents="box-none"
              style={[
                styles.youWrap,
                { left: YOU_HOME.x - 32, top: YOU_HOME.y - YOU_HOME.height - 8, zIndex: Math.round(YOU_HOME.y) },
              ]}
            >
              <GestureDetector gesture={youLongPress}>
                <Pressable onPress={() => onSelectBot(null)} style={styles.youHit}>
                  <View style={styles.youRing} />
                  <View style={styles.youShadow} />
                  <Image source={SPRITES.you} style={{ width: youWidth, height: YOU_HOME.height }} resizeMode="contain" />
                  <View style={styles.youPill}>
                    <NamePill name="You" color={colors.goldYou} variant="you" />
                  </View>
                </Pressable>
              </GestureDetector>
            </View>

            {sorted.map((bot) => (
              <BotSprite
                key={bot.id}
                bot={{ ...bot, selected: bot.id === selectedBotId }}
                onPress={(id) => onSelectBot(id)}
              />
            ))}

            <Pressable
              onPress={onNewAgent}
              style={[styles.newAgent, { left: NEW_AGENT.x, top: NEW_AGENT.y, zIndex: Math.round(NEW_AGENT.y) }]}
            >
              <NamePill name="New Agent" color="#b9a487" variant="soft" />
            </Pressable>
          </Animated.View>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.grass,
    overflow: 'hidden',
  },
  stage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  map: {
    position: 'absolute',
    left: '50%',
    top: '50%',
  },
  bgPress: {
    ...StyleSheet.absoluteFill,
  },
  bg: {
    width: LAYOUT_WIDTH,
    height: LAYOUT_HEIGHT,
  },
  youWrap: {
    position: 'absolute',
    width: 64,
    alignItems: 'center',
  },
  youHit: {
    alignItems: 'center',
  },
  youRing: {
    position: 'absolute',
    width: 50,
    height: 16.8,
    borderRadius: 25,
    backgroundColor: 'rgba(240,184,60,0.72)',
    top: YOU_HOME.height - 8,
    shadowColor: '#f5be46',
    shadowOpacity: 0.55,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 0 },
  },
  youShadow: {
    position: 'absolute',
    width: 24,
    height: 6.8,
    borderRadius: 12,
    backgroundColor: 'rgba(50,60,25,0.28)',
    top: YOU_HOME.height - 4,
  },
  youPill: {
    marginTop: 5,
  },
  newAgent: {
    position: 'absolute',
    marginLeft: -36,
  },
});
