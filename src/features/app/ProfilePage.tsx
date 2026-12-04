import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Camera } from 'lucide-react';
import { clientApi } from '@/api/client';
import { qk } from '@/api/queryKeys';
import { useAuth } from '@/auth/AuthContext';
import { PageHeader } from '@/components/PageHeader';
import { RatingStars } from '@/components/RatingStars';
import { UserBadges } from '@/components/UserBadges';
import { Alert } from '@/components/ui/Alert';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { ErrorState } from '@/components/ui/ErrorState';
import { Input, Select } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';
import { formatDate, formatHours } from '@/lib/format';
import { SESSION_LABEL } from '@/lib/labels';
import { profileSchema, type ProfileValues } from '@/lib/validation';
import { ProfileIncompleteBanner } from './ProfileIncompleteBanner';
import { useMyProfile } from './queries';

const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
const AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

function AvatarUploader({ name, avatarUrl }: { name: string; avatarUrl: string | null }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const { refreshUser } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  // Revoke the object URL when the preview changes or the component unmounts.
  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const upload = useMutation({
    mutationFn: (f: File) => clientApi.uploadAvatar(f),
    onSuccess: async () => {
      setFile(null);
      await Promise.all([queryClient.invalidateQueries({ queryKey: qk.profile }), refreshUser()]);
      toast.success('تم تحديث صورتك الشخصية');
    },
    onError: (err) => toast.error(err),
  });

  const onPick = (e: ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0];
    e.target.value = '';
    if (!picked) return;
    if (!AVATAR_TYPES.includes(picked.type)) {
      setFile(null);
      setFileError('الصيغ المسموحة: JPG أو PNG أو WEBP.');
      return;
    }
    if (picked.size > MAX_AVATAR_BYTES) {
      setFile(null);
      setFileError('حجم الصورة أكبر من 2 ميغابايت.');
      return;
    }
    setFileError(null);
    setFile(picked);
  };

  return (
    <div className="flex flex-wrap items-center gap-5">
      {preview ? (
        <img src={preview} alt="معاينة الصورة الجديدة" className="h-20 w-20 rounded-full object-cover ring-2 ring-accent" />
      ) : (
        <Avatar name={name} src={avatarUrl} size="lg" className="h-20 w-20 text-2xl" />
      )}
      <div className="space-y-2">
        <input ref={inputRef} type="file" accept={AVATAR_TYPES.join(',')} className="sr-only" onChange={onPick} aria-label="اختيار صورة شخصية" />
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => inputRef.current?.click()} disabled={upload.isPending}>
            <Camera className="h-4 w-4" aria-hidden="true" />
            {avatarUrl || file ? 'تغيير الصورة' : 'إضافة صورة'}
          </Button>
          {file && (
            <>
              <Button size="sm" onClick={() => upload.mutate(file)} loading={upload.isPending}>
                حفظ الصورة
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setFile(null)} disabled={upload.isPending}>
                إلغاء
              </Button>
            </>
          )}
        </div>
        <p className={fileError ? 'text-xs font-medium text-danger' : 'text-xs text-muted'} role={fileError ? 'alert' : undefined}>
          {fileError ?? 'JPG أو PNG أو WEBP، بحد أقصى 2 ميغابايت.'}
        </p>
      </div>
    </div>
  );
}

function ProfileForm({ initial }: { initial: ProfileValues }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const { refreshUser } = useAuth();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileValues>({ resolver: zodResolver(profileSchema), defaultValues: initial });

  const save = useMutation({
    mutationFn: clientApi.updateMyProfile,
    onSuccess: async (updated) => {
      queryClient.setQueryData(qk.profile, updated);
      reset({ name: updated.name, sessionPreference: updated.sessionPreference, location: updated.location ?? '' });
      await refreshUser();
      toast.success('تم حفظ التعديلات');
    },
    onError: (err) => toast.error(err),
  });

  const onSubmit = handleSubmit((values) => {
    // The phone number cannot be edited (the server rejects it), and an empty location is simply not sent.
    save.mutate({
      name: values.name,
      sessionPreference: values.sessionPreference,
      ...(values.location ? { location: values.location } : {}),
    });
  });

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5 sm:grid-cols-2">
      <Input label="الاسم" required maxLength={100} error={errors.name?.message} {...register('name')} />
      <Select label="نوع الجلسات المفضّل" error={errors.sessionPreference?.message} {...register('sessionPreference')}>
        {(['BOTH', 'ONLINE', 'IN_PERSON'] as const).map((v) => (
          <option key={v} value={v}>
            {SESSION_LABEL[v]}
          </option>
        ))}
      </Select>
      <div className="sm:col-span-2">
        <Input
          label="الموقع"
          maxLength={100}
          placeholder="المدينة أو الحي"
          hint="اختياري، ويفيد في الجلسات وجهاً لوجه. يظهر للطرف الآخر داخل الاتفاقية."
          error={errors.location?.message}
          {...register('location')}
        />
      </div>
      <div className="sm:col-span-2">
        <Button type="submit" loading={save.isPending} disabled={!isDirty}>
          حفظ التعديلات
        </Button>
      </div>
    </form>
  );
}

export function ProfilePage() {
  const profile = useMyProfile();

  if (profile.isError) {
    return <ErrorState error={profile.error} onRetry={() => void profile.refetch()} retrying={profile.isFetching} />;
  }
  const p = profile.data;
  if (!p) {
    return (
      <>
        <PageHeader title="ملفي الشخصي" />
        <Skeleton className="mb-4 h-40" />
        <Skeleton className="h-64" />
      </>
    );
  }

  const premiumActive = p.untilPremium !== null && new Date(p.untilPremium).getTime() > Date.now();

  return (
    <>
      <PageHeader title="ملفي الشخصي" description="هذا ما يراه الآخرون عنك، وما تتحكم به في حسابك." />
      <div className="mb-6">
        <ProfileIncompleteBanner />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <Card>
            <CardHeader title="الصورة الشخصية" />
            <AvatarUploader name={p.name} avatarUrl={p.avatarUrl} />
          </Card>

          <Card>
            <CardHeader title="البيانات" />
            {/* key remounts the form with fresh defaults if the server data changes elsewhere. */}
            <ProfileForm
              key={p.updatedAt}
              initial={{ name: p.name, sessionPreference: p.sessionPreference, location: p.location ?? '' }}
            />
            <dl className="mt-6 space-y-2 border-t border-line pt-4 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted">البريد الإلكتروني</dt>
                <dd dir="ltr" className="font-semibold">{p.email}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">رقم الهاتف</dt>
                <dd dir="ltr" className="font-semibold">{p.phone}</dd>
              </div>
            </dl>
            <p className="mt-2 text-xs text-muted">لا يمكن تعديل رقم الهاتف. يظهر للطرف الآخر داخل اتفاقية قائمة فقط.</p>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader title="العضوية" />
            {premiumActive && p.untilPremium ? (
              <div className="space-y-2">
                <Badge tone="premium">عضو مميز / موثّق</Badge>
                <p className="text-sm text-ink">مزايا العضوية سارية حتى {formatDate(p.untilPremium)}.</p>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-sm text-ink">لا تملك عضوية مميزة حالياً.</p>
                <p className="text-xs text-muted">العضوية تمنحك شارة «عضو مميز / موثّق» وأفضلية في المطابقة. ليست تحققاً من الهوية.</p>
              </div>
            )}
            {p.company && <Alert tone="info" className="mt-4">مرتبط بشركة: {p.company.name}</Alert>}
          </Card>

          <Card>
            <CardHeader title="الشارات والتقييم" />
            <div className="space-y-4">
              <UserBadges badges={p.badges} />
              <RatingStars value={p.badges.progress.providerRatingAverage} size="md" />
              <ul className="space-y-1.5 text-sm text-ink">
                <li>اتفاقيات مكتملة كمقدّم: <strong>{p.badges.progress.completedAsProvider}</strong></li>
                <li>ساعات مكتسبة بالتقديم: <strong>{formatHours(p.badges.progress.hoursEarned)}</strong></li>
              </ul>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
