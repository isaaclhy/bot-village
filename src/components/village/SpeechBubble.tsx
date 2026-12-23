import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../../theme/tokens';

type Props = {
  text: string;
  tail?: 'left' | 'right';
};

export function SpeechBubble({ text, tail = 'left' }: Props) {
  return (
    <View style={styles.wrap}>
      <View style={styles.bubble}>
        <Text style={styles.text} numberOfLines={1}>
          {text}
        </Text>
      </View>
      <View style={[styles.tail, tail === 'right' ? styles.tailRight : styles.tailLeft]} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
  },
  bubble: {
    minHeight: 22,
    borderRadius: 11,
    backgroundColor: colors.white,
    paddingHorizontal: 9,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#f0e6d4',
    shadowColor: '#3c2814',
    shadowOpacity: 0.14,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  text: {
    color: colors.brownDeep,
    fontSize: 11,
    fontFamily: fonts.fredoka,
    flexShrink: 0,
  },
  tail: {
    width: 9,
    height: 7,
    backgroundColor: colors.white,
    marginTop: -1,
    transform: [{ rotate: '45deg' }],
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#f0e6d4',
  },
  tailLeft: {
    alignSelf: 'flex-start',
    marginLeft: 12,
  },
  tailRight: {
    alignSelf: 'flex-end',
    marginRight: 12,
  },
});
