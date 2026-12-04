import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { errorMessages } from '@/api/errors';
import { useAuth } from '@/auth/AuthContext';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input, PasswordInput, Select } from '@/components/ui/Input';
import { SESSION_LABEL } from '@/lib/labels';
import { registerUserSchema, type RegisterUserInput, type RegisterUserValues } from '@/lib/validation';
import { useDocumentTitle } from '@/lib/useDocumentTitle';

export function RegisterPage() {
  useDocumentTitle('إنشاء حساب فردي');
  const { registerUser } = useAuth();
  const [serverMessages, setServerMessages] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterUserInput, unknown, RegisterUserValues>({
    resolver: zodResolver(registerUserSchema),
    defaultValues: { name: '', email: '', phone: '', password: '', sessionPreference: 'BOTH' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setServerMessages([]);
    try {
      // The new account is signed in right away and GuestOnly sends it to /app.
      await registerUser({ ...values, email: values.email.trim() });
    } catch (err) {
      setServerMessages(errorMessages(err));
    }
  });

  return (
    <div>
      <h1 className="text-3xl font-bold">إنشاء حساب فردي</h1>
      <p className="mt-2 text-muted">سجّل مجاناً وتستلم هدية ترحيبية من الساعات لتبدأ بها.</p>

      <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
        {serverMessages.length > 0 && <Alert tone="danger" messages={serverMessages} />}

        <Input
          label="الاسم"
          autoComplete="name"
          maxLength={100}
          required
          error={errors.name?.message}
          {...register('name')}
        />
        <Input
          label="البريد الإلكتروني"
          type="email"
          autoComplete="email"
          inputMode="email"
          ltr
          required
          placeholder="name@example.com"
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
          placeholder="0501234567"
          hint="يظهر للطرف الآخر فقط داخل اتفاقية قائمة. من 8 إلى 15 رقماً."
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
        <Select
          label="نوع الجلسات المفضّل"
          error={errors.sessionPreference?.message}
          {...register('sessionPreference')}
        >
          {(['BOTH', 'ONLINE', 'IN_PERSON'] as const).map((value) => (
            <option key={value} value={value}>
              {SESSION_LABEL[value]}
            </option>
          ))}
        </Select>

        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          إنشاء الحساب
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
          تمثّل شركة؟{' '}
          <Link to="/register-company" className="font-semibold text-primary hover:underline">
            سجّل شركتك
          </Link>
        </p>
      </div>
    </div>
  );
}
