import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, fonts } from '../../theme/tokens';

type Props = {
  botName: string;
  value: string;
  bottom: number;
  onChange: (text: string) => void;
  onSend: () => void;
};

export function ComposerBar({ botName, value, bottom, onChange, onSend }: Props) {
  return (
    <View style={[styles.bar, { bottom }]}>
      <View style={styles.chip}>
        <View style={styles.dot} />
        <Text style={styles.chipText}>{botName}</Text>
      </View>
      <View style={styles.sep} />
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={`Message ${botName}...`}
        placeholderTextColor={colors.brownSoft}
        style={styles.input}
        returnKeyType="send"
        onSubmitEditing={onSend}
      />
      <Pressable onPress={onSend} style={styles.send}>
        <Text style={styles.sendText}>Send</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 14,
    right: 14,
    height: 58,
    borderRadius: 29,
    backgroundColor: 'rgba(255,253,248,0.97)',
    borderWidth: 2,
    borderColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 8,
    paddingRight: 7,
    zIndex: 40,
    shadowColor: '#5a3c1e',
    shadowOpacity: 0.14,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
  },
  chip: {
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.chipBg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingLeft: 11,
    paddingRight: 13,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.chipDot,
  },
  chipText: {
    color: colors.blueText,
    fontSize: 15,
    fontFamily: fonts.fredoka,
  },
  sep: {
    width: 1.5,
    height: 24,
    backgroundColor: colors.divider,
    marginHorizontal: 11,
  },
  input: {
    flex: 1,
    fontSize: 16,
    fontFamily: fonts.fredokaMedium,
    color: colors.brownDeep,
    paddingVertical: 0,
  },
  send: {
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.send,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.sendLip,
    shadowOpacity: 1,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 3 },
  },
  sendText: {
    color: colors.white,
    fontSize: 15,
    fontFamily: fonts.fredoka,
  },
});
