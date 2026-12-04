import { Link } from 'react-router-dom';
import { Alert } from '@/components/ui/Alert';
import { buttonStyles } from '@/components/ui/Button';
import { useMyProfile } from './queries';

/** Shown until the user has at least one OFFER skill: requests cannot be sent before that. */
export function ProfileIncompleteBanner() {
  const { data } = useMyProfile();
  if (!data || data.profileComplete) return null;
  return (
    <Alert tone="warning" title="ملفك غير مكتمل">
      <p>أضف مهارة واحدة على الأقل تقدّمها ليكتمل ملفك. لا يمكنك إرسال طلبات قبل ذلك، ولا يظهر ملفك لمن يبحث عن مهارتك.</p>
      <Link to="/app/skills" className={buttonStyles({ variant: 'accent', size: 'sm', className: 'mt-3' })}>
        أضف مهارة تقدّمها
      </Link>
    </Alert>
  );
}
