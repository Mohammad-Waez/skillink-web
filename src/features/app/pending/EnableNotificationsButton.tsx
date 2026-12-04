import { useState } from 'react';
import { Bell, BellOff, BellRing } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import {
  notificationState,
  requestNotificationPermission,
  type NotificationState,
} from '@/lib/notifications';

/** Asks for permission only after this click. Notifications appear only while the app is open. */
export function EnableNotificationsButton() {
  const [state, setState] = useState<NotificationState>(notificationState);

  if (state === 'unsupported') {
    return <p className="text-sm text-muted">متصفحك لا يدعم إشعارات المتصفح.</p>;
  }
  if (state === 'granted') {
    return (
      <p className="flex items-center gap-2 text-sm font-semibold text-success">
        <BellRing className="h-4 w-4" aria-hidden="true" />
        إشعارات المتصفح مفعّلة وتصلك ما دام التطبيق مفتوحاً.
      </p>
    );
  }
  if (state === 'denied') {
    return (
      <p className="flex items-center gap-2 text-sm text-muted">
        <BellOff className="h-4 w-4" aria-hidden="true" />
        حظر المتصفح الإشعارات. فعّلها من إعدادات الموقع في المتصفح إن أردتها.
      </p>
    );
  }
  return (
    <Button variant="outline" size="sm" onClick={async () => setState(await requestNotificationPermission())}>
      <Bell className="h-4 w-4" aria-hidden="true" />
      تفعيل إشعارات المتصفح
    </Button>
  );
}
