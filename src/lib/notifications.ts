/** Optional browser notifications. Permission is only ever requested from a user click. */
export type NotificationState = 'unsupported' | 'default' | 'granted' | 'denied';

export function notificationState(): NotificationState {
  if (typeof Notification === 'undefined') return 'unsupported';
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotificationState> {
  if (typeof Notification === 'undefined') return 'unsupported';
  return Notification.requestPermission();
}

/** Shows a notification only while the app is open and permission was granted. */
export function showBrowserNotification(body: string): void {
  if (notificationState() !== 'granted') return;
  try {
    new Notification('مهارة بمهارة', { body, icon: '/favicon.png', lang: 'ar', dir: 'rtl' });
  } catch {
    // Some browsers throw when notifications are created outside a service worker. Toasts still show.
  }
}
