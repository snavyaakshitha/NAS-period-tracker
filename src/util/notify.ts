import { Platform } from 'react-native';
import { AppData } from '../state/types';
import { planNotifications } from '../engine/notifyPlan';

export async function syncNotifications(data: AppData, today: string): Promise<'ok' | 'denied' | 'unsupported'> {
  if (Platform.OS === 'web') return 'unsupported';
  try {
    const N = await import('expo-notifications');
    await N.cancelAllScheduledNotificationsAsync();
    if (!data.settings.notifications) return 'ok';
    const perm = await N.requestPermissionsAsync();
    if (!perm.granted) return 'denied';
    N.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }) });
    try {
      await N.setNotificationCategoryAsync('checkin', [
        { identifier: 'yes', buttonTitle: 'Yes, log', options: { opensAppToForeground: true } },
        { identifier: 'no', buttonTitle: 'No', options: { opensAppToForeground: false } },
        { identifier: 'unsure', buttonTitle: 'Not sure', options: { opensAppToForeground: false } },
      ]);
    } catch { /* categories are optional */ }
    for (const n of planNotifications(data, today)) {
      const [y, m, d] = n.date.split('-').map(Number);
      await N.scheduleNotificationAsync({
        content: { title: n.title, body: n.body, categoryIdentifier: 'checkin', sound: false },
        trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: new Date(y, m - 1, d, n.hour, 0, 0) },
      });
    }
    return 'ok';
  } catch { return 'unsupported'; }
}
