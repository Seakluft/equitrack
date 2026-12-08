import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';

/** Light vibration feedback on the phone; does nothing in a browser. */
export const haptic = (kind: 'tap' | 'success' | 'warning' = 'tap') => {
  if (!Capacitor.isNativePlatform()) return;
  const done = () => {};
  if (kind === 'tap') Haptics.impact({ style: ImpactStyle.Light }).catch(done);
  else Haptics.notification({ type: kind === 'success' ? NotificationType.Success : NotificationType.Warning }).catch(done);
};
