import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { Hourglass } from 'lucide-react';
import { errorMessages } from '@/api/errors';
import { useAuth } from '@/auth/AuthContext';
import { Alert } from '@/components/ui/Alert';
import { Button, buttonStyles } from '@/components/ui/Button';
import { Input, PasswordInput } from '@/components/ui/Input';
import {
  registerCompanySchema,
  type RegisterCompanyInput,
  type RegisterCompanyValues,
} from '@/lib/validation';
import { useDocumentTitle } from '@/lib/useDocumentTitle';

function WaitingForApproval({ companyName }: { companyName: string }) {
  return (
    <div className="text-center">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-sun-100 text-sun-600 dark:bg-warning-soft dark:text-sun-300">
        <Hourglass className="h-8 w-8" aria-hidden="true" />
      </span>
      <h1 className="mt-6 text-3xl font-bold">طلبك بانتظار موافقة المدير</h1>
      <p className="mt-3 text-muted">
        استلمنا تسجيل شركة <strong className="text-ink-strong">{companyName}</strong>. لا يمكنك تسجيل الدخول قبل أن
        يراجع مدير المنصة الطلب ويوافق عليه. بعد الموافقة ادخل بحسابك وادفع ثمن الباقة لتبدأ بإضافة موظفيك.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/login" className={buttonStyles({ variant: 'primary' })}>
          الذهاب إلى تسجيل الدخول
        </Link>
        <Link to="/" className={buttonStyles({ variant: 'outline' })}>
          العودة إلى الرئيسية
        </Link>
      </div>
    </div>
  );
}

export function RegisterCompanyPage() {
  useDocumentTitle('تسجيل شركة');
  const { registerCompany } = useAuth();
  const [serverMessages, setServerMessages] = useState<string[]>([]);
  const [submittedName, setSubmittedName] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterCompanyInput, unknown, RegisterCompanyValues>({
    resolver: zodResolver(registerCompanySchema),
    defaultValues: { companyName: '', email: '', phone: '', password: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setServerMessages([]);
    try {
      await registerCompany({ ...values, email: values.email.trim() });
      setSubmittedName(values.companyName);
    } catch (err) {
      setServerMessages(errorMessages(err));
    }
  });

  if (submittedName) return <WaitingForApproval companyName={submittedName} />;

  return (
    <div>
      <h1 className="text-3xl font-bold">تسجيل شركة</h1>
      <p className="mt-2 text-muted">
        تشترك الشركة في باقة، فيتبادل موظفوها المهارات داخل المنصة. يراجع المدير الطلب قبل تفعيل الحساب.
      </p>

      <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
        {serverMessages.length > 0 && <Alert tone="danger" messages={serverMessages} />}

        <Input
          label="اسم الشركة"
          autoComplete="organization"
          maxLength={100}
          required
          error={errors.companyName?.message}
          {...register('companyName')}
        />
        <Input
          label="البريد الإلكتروني"
          type="email"
          autoComplete="email"
          inputMode="email"
          ltr
          required
          placeholder="company@example.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          label="رقم الهاتف"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          ltr
          required
          placeholder="0551112233"
          hint="من 8 إلى 15 رقماً."
          error={errors.phone?.message}
          {...register('phone')}
        />
        <PasswordInput
          label="كلمة المرور"
          autoComplete="new-password"
          required
          hint="من 8 إلى 64 حرفاً."
          error={errors.password?.message}
          {...register('password')}
        />

        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          إرسال طلب التسجيل
        </Button>
      </form>

      <div className="mt-8 space-y-2 border-t border-line pt-6 text-sm text-muted">
        <p>
          لديك حساب؟{' '}
          <Link to="/login" className="font-semibold text-primary hover:underline">
            سجّل الدخول
          </Link>
        </p>
        <p>
          تريد حساباً فردياً؟{' '}
          <Link to="/register" className="font-semibold text-primary hover:underline">
            أنشئ حساباً فردياً
          </Link>
        </p>
      </div>
    </div>
  );
}
