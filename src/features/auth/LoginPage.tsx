import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { ApiError, errorMessages } from '@/api/errors';
import { useAuth } from '@/auth/AuthContext';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input, PasswordInput } from '@/components/ui/Input';
import { loginSchema, type LoginValues } from '@/lib/validation';
import { useDocumentTitle } from '@/lib/useDocumentTitle';

export function LoginPage() {
  useDocumentTitle('تسجيل الدخول');
  const { login } = useAuth();
  const [serverMessages, setServerMessages] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } });

  const onSubmit = handleSubmit(async (values) => {
    setServerMessages([]);
    try {
      // On success AuthContext stores the session and GuestOnly redirects by role.
      await login(values.email.trim(), values.password);
    } catch (err) {
      // 403 (for example a company still waiting for approval) shows the server message exactly as sent.
      const exact = err instanceof ApiError && err.statusCode === 403;
      setServerMessages(errorMessages(err, { exact }));
    }
  });

  return (
    <div>
      <h1 className="text-3xl font-bold">تسجيل الدخول</h1>
      <p className="mt-2 text-muted">أهلاً بعودتك. أدخل بياناتك لمتابعة تبادل المهارات.</p>

      <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
        {serverMessages.length > 0 && <Alert tone="danger" messages={serverMessages} />}

        <Input
          label="البريد الإلكتروني"
          type="email"
          autoComplete="email"
          inputMode="email"
          ltr
          placeholder="name@example.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <PasswordInput
          label="كلمة المرور"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />

        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          دخول
        </Button>
      </form>

      <div className="mt-8 space-y-2 border-t border-line pt-6 text-sm text-muted">
        <p>
          ليس لديك حساب؟{' '}
          <Link to="/register" className="font-semibold text-primary hover:underline">
            أنشئ حساباً فردياً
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
