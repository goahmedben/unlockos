import { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ViewStyle } from 'react-native';

type Props = {
  children: ReactNode;
  /** Height of anything fixed above this view (a header), so the composer lands right above the keyboard. */
  offset?: number;
  style?: ViewStyle;
};

/** Keeps a composer or a form above the keyboard on iOS and Android. A plain view on web. */
export function KeyboardSafe({ children, offset = 0, style }: Props) {
  return (
    <KeyboardAvoidingView
      style={[{ flex: 1 }, style]}
      behavior={Platform.OS === 'ios' ? 'padding' : Platform.OS === 'android' ? 'height' : undefined}
      keyboardVerticalOffset={offset}
    >
      {children}
    </KeyboardAvoidingView>
  );
}
