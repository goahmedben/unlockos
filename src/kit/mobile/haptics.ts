// One haptic pattern per moment, so the app feels the same everywhere. Silent on web.
import * as Haptics from 'expo-haptics';

export type HapticMoment = 'listening' | 'thinking' | 'found' | 'done' | 'error' | 'tap' | 'switch' | 'warning';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Plays the pattern for a moment: listening (a firm tap), thinking (a light tick), found (two quick taps), done (success), error, warning, tap, switch. */
export async function haptic(moment: HapticMoment) {
  try {
    switch (moment) {
      case 'listening': return await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      case 'thinking': return await Haptics.selectionAsync();
      case 'found': await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); await wait(90); return await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      case 'done': return await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      case 'error': return await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      case 'warning': return await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      case 'switch': await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Rigid); await wait(120); return await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);
      default: return await Haptics.selectionAsync();
    }
  } catch {
    // No haptics engine (web, simulator): nothing to do.
  }
}
