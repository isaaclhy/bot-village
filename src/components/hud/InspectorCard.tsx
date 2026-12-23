import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { SPRITES } from '../../data/demoBots';
import { botStatusLabel, type Bot } from '../../state/botStore';
import { colors, fonts } from '../../theme/tokens';

type Props = {
  bot: Bot;
  top: number;
  onClose: () => void;
  onSendHome: () => void;
};

export function InspectorCard({ bot, top, onClose, onSendHome }: Props) {
  const waiting = bot.activity === 'atUser' || bot.attention !== 'none';

  return (
    <View style={[styles.card, { top }]}>
      <Pressable onPress={onClose} style={styles.close} hitSlop={8}>
        <Text style={styles.closeText}>×</Text>
      </Pressable>
      <View style={styles.head}>
        <View style={styles.thumb}>
          <Image source={SPRITES[bot.id]} style={styles.thumbImg} resizeMode="contain" />
        </View>
        <View style={styles.meta}>
          <Text style={styles.name}>{bot.name}</Text>
          <View style={styles.subRow}>
            <Svg viewBox="0 0 24 24" width={11} height={11}>
              <Path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0113 0c0 4.8-6.5 11-6.5 11z" fill={colors.brownMuted} />
              <Circle cx={12} cy={10} r={2.4} fill={colors.cream} />
            </Svg>
            <Text style={styles.sub}>{bot.location}</Text>
          </View>
        </View>
      </View>
      <View style={styles.pills}>
        <View style={styles.tan}>
          <View style={styles.tanDot} />
          <Text style={styles.tanText}>{botStatusLabel(bot)}</Text>
        </View>
        <View style={styles.blue}>
          <Svg viewBox="0 0 24 24" width={11} height={11}>
            <Circle cx={10.5} cy={10.5} r={5.5} fill="none" stroke={colors.blueText} strokeWidth={2.8} />
            <Path d="M15 15l5.5 5.5" stroke={colors.blueText} strokeWidth={3} strokeLinecap="round" />
          </Svg>
          <Text style={styles.blueText}>{bot.tool}</Text>
        </View>
      </View>
      {waiting ? (
        <Pressable onPress={onSendHome} style={styles.action}>
          <Text style={styles.actionText}>Mark seen / send home</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    position: 'absolute',
    right: 14,
    width: 172,
    backgroundColor: colors.cream,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: colors.inspectorBorder,
    paddingTop: 10,
    paddingHorizontal: 11,
    paddingBottom: 10,
    zIndex: 40,
    shadowColor: '#503719',
    shadowOpacity: 0.16,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 10 },
  },
  close: {
    position: 'absolute',
    right: 9,
    top: 7,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.closeBg,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  closeText: {
    color: colors.brownMuted,
    fontSize: 14,
    lineHeight: 16,
    fontFamily: fonts.fredoka,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  thumb: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.chipBg,
    borderWidth: 2,
    borderColor: colors.white,
    overflow: 'hidden',
  },
  thumbImg: {
    position: 'absolute',
    left: 3.5,
    top: 4,
    width: 33,
    height: 36,
  },
  meta: {
    flex: 1,
    paddingRight: 12,
  },
  name: {
    color: colors.brownDeep,
    fontSize: 16,
    lineHeight: 18,
    fontFamily: fonts.fredoka,
  },
  subRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 1,
  },
  sub: {
    color: colors.brownMuted,
    fontSize: 11.5,
    fontFamily: fonts.fredokaMedium,
  },
  pills: {
    flexDirection: 'row',
    gap: 5,
    marginTop: 8,
  },
  tan: {
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.tanPill,
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  tanDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.amberDot,
  },
  tanText: {
    color: colors.tanText,
    fontSize: 10.5,
    fontFamily: fonts.fredoka,
  },
  blue: {
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.bluePill,
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  blueText: {
    color: colors.blueText,
    fontSize: 10.5,
    fontFamily: fonts.fredoka,
  },
  action: {
    marginTop: 8,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.tanPill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    color: colors.tanText,
    fontSize: 11,
    fontFamily: fonts.fredoka,
  },
});
