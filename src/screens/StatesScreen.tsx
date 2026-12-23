import { useState } from 'react';
import { Linking, Platform, View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Theme, useStyles } from '../kit/theme/tokens';
import { StateView, StateKind } from '../kit/states/StateView';
import { Segmented } from '../kit/controls/Segmented';
import { Button } from '../kit/controls/Button';

// Copy for each state. Short, says what happened and what to do; never blames the user.
const COPY: Record<StateKind, { title: string; body: string }> = {
  empty: { title: 'Start a conversation', body: 'Ask anything, or tap the orb and talk.' },
  offline: { title: "You're offline", body: 'Atlas needs a connection to answer. Your draft is saved.' },
  error: { title: 'Something broke on our side', body: "It's not you. Try again in a moment." },
  permission: { title: "Atlas can't hear you", body: 'Microphone access is off. Turn it on in Settings to talk.' },
};

type Props = {
  /** Show one state. Without it, a picker shows them all (preview). */
  kind?: StateKind;
  onRetry?: () => void;
  onNewChat?: () => void;
  onType?: () => void;
  onReport?: () => void;
};

/** Empty, offline, error and blocked-microphone moments, with the actions that get you out of them. */
export function StatesScreen({ kind: fixed, onRetry, onNewChat, onType, onReport }: Props) {
  const insets = useSafeAreaInsets();
  const styles = useStyles(makeStyles);
  const [picked, setPicked] = useState<StateKind>('empty');
  const kind = fixed ?? picked;
  const copy = COPY[kind];

  const actions = {
    empty: <Button label="New chat" glow="idle" icon="compose" onPress={onNewChat} />,
    offline: <Button label="Try again" variant="secondary" icon="retry" onPress={onRetry} />,
    error: (
      <>
        <Button label="Try again" icon="retry" onPress={onRetry} />
        {onReport && <Button label="Report a problem" variant="ghost" onPress={onReport} />}
      </>
    ),
    permission: (
      <>
        {/* The system settings page for this app (not available on web). */}
        {Platform.OS !== 'web' && <Button label="Open Settings" glow="idle" onPress={() => Linking.openSettings()} />}
        <Button label="Type instead" variant={Platform.OS === 'web' ? 'secondary' : 'ghost'} icon="keyboard" onPress={onType} />
      </>
    ),
  }[kind];

  return (
    <View style={[styles.root, { paddingTop: insets.top + 12, paddingBottom: Math.max(insets.bottom, 18) }]}>
      {!fixed && (
        <View style={{ paddingHorizontal: 16 }}>
          <Segmented<StateKind> label="State" value={picked} onChange={setPicked}
            options={[{ value: 'empty', label: 'Empty' }, { value: 'offline', label: 'Offline' }, { value: 'error', label: 'Error' }, { value: 'permission', label: 'Mic' }]} />
        </View>
      )}
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <StateView kind={kind} title={copy.title} body={copy.body} actions={actions} />
      </View>
    </View>
  );
}

const makeStyles = ({ c }: Theme) => StyleSheet.create({
  root: { flex: 1, backgroundColor: c.bg },
});
