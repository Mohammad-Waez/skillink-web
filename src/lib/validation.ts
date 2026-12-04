import { z } from 'zod';
import type { OfferType, SessionType } from '@/api/types';
import { toWesternDigits } from './format';

export const nameSchema = z
  .string({ required_error: 'الاسم مطلوب' })
  .trim()
  .min(1, 'الاسم مطلوب')
  .max(100, 'الاسم لا يزيد عن 100 حرف');

const emailSchema = z
  .string({ required_error: 'البريد الإلكتروني مطلوب' })
  .trim()
  .min(1, 'البريد الإلكتروني مطلوب')
  .email('صيغة البريد الإلكتروني غير صحيحة');

/** 8 to 15 digits with an optional leading +. Arabic-Indic digits are converted first. */
const phoneSchema = z
  .string({ required_error: 'رقم الهاتف مطلوب' })
  .trim()
  .min(1, 'رقم الهاتف مطلوب')
  .transform((v) => toWesternDigits(v).replace(/[\s-]/g, ''))
  .refine((v) => /^\+?\d{8,15}$/.test(v), 'رقم الهاتف من 8 إلى 15 رقماً، ويجوز أن يبدأ بـ +');

const passwordSchema = z
  .string({ required_error: 'كلمة المرور مطلوبة' })
  .min(8, 'كلمة المرور لا تقل عن 8 أحرف')
  .max(64, 'كلمة المرور لا تزيد عن 64 حرفاً');

const sessionPreferenceSchema = z.enum(['ONLINE', 'IN_PERSON', 'BOTH']);

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'كلمة المرور مطلوبة'),
});

export const registerUserSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  phone: phoneSchema,
  password: passwordSchema,
  sessionPreference: sessionPreferenceSchema,
});

export const registerCompanySchema = z.object({
  companyName: nameSchema,
  email: emailSchema,
  phone: phoneSchema,
  password: passwordSchema,
});

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterUserInput = z.input<typeof registerUserSchema>;
export type RegisterUserValues = z.output<typeof registerUserSchema>;
export type RegisterCompanyInput = z.input<typeof registerCompanySchema>;
export type RegisterCompanyValues = z.output<typeof registerCompanySchema>;

export const profileSchema = z.object({
  name: nameSchema,
  sessionPreference: sessionPreferenceSchema,
  location: z.string().trim().max(100, 'الموقع لا يزيد عن 100 حرف'),
});
export type ProfileValues = z.infer<typeof profileSchema>;

export const skillSchema = z.object({
  categoryId: z.string().min(1, 'اختر التصنيف'),
  description: z
    .string()
    .trim()
    .min(1, 'اكتب وصفاً قصيراً للمهارة')
    .max(500, 'الوصف لا يزيد عن 500 حرف'),
});
export type SkillValues = z.infer<typeof skillSchema>;

const wholeNumber = (label: string, min: number, max: number) =>
  z
    .number({ invalid_type_error: `${label}: أدخل رقماً صحيحاً` })
    .int(`${label}: أعداد صحيحة فقط`)
    .min(min, `${label}: لا تقل عن ${min}`)
    .max(max, `${label}: لا تزيد عن ${max}`);

const HOUR_MS = 3_600_000;

/** datetime-local gives local time. The lesson must be more than 1 hour ahead and within 90 days. */
const lessonAtField = z
  .string()
  .min(1, 'اختر تاريخ الدرس ووقته')
  .superRefine((value, ctx) => {
    const time = new Date(value).getTime();
    if (Number.isNaN(time)) {
      ctx.addIssue({ code: 'custom', message: 'التاريخ غير صحيح' });
      return;
    }
    const now = Date.now();
    if (time < now + HOUR_MS + 60_000) {
      ctx.addIssue({ code: 'custom', message: 'يجب أن يكون الدرس بعد ساعة من الآن على الأقل' });
    } else if (time > now + 90 * 24 * HOUR_MS) {
      ctx.addIssue({ code: 'custom', message: 'يجب أن يكون الدرس خلال 90 يوماً من الآن' });
    }
  });

const offerSessionType = z.enum(['ONLINE', 'IN_PERSON']);

/** Service offers carry deliveryDays; lesson offers carry lessonAt. The other field is never sent. */
export const offerSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('SERVICE'),
    hours: wholeNumber('الساعات', 1, 100),
    deliveryDays: wholeNumber('أيام التسليم', 1, 90),
    sessionType: offerSessionType,
  }),
  z.object({
    type: z.literal('LESSON'),
    hours: wholeNumber('الساعات', 1, 100),
    lessonAt: lessonAtField,
    sessionType: offerSessionType,
  }),
]);

/** The form keeps both fields so switching the type does not lose what was typed. */
export interface OfferFormValues {
  type: OfferType;
  hours: number;
  deliveryDays: number;
  lessonAt: string;
  sessionType: SessionType;
}

export const createRequestSchema = z.object({
  description: z.string().trim().min(1, 'صف ما تريده').max(1000, 'الوصف لا يزيد عن 1000 حرف'),
});
export type CreateRequestValues = z.infer<typeof createRequestSchema>;

export const disputeReasonSchema = z.object({
  reason: z.string().trim().min(10, 'السبب لا يقل عن 10 أحرف').max(1000, 'السبب لا يزيد عن 1000 حرف'),
});
export type DisputeReasonValues = z.infer<typeof disputeReasonSchema>;

export const disputeReplySchema = z.object({
  reply: z.string().trim().min(1, 'اكتب ردك').max(1000, 'الرد لا يزيد عن 1000 حرف'),
});
export type DisputeReplyValues = z.infer<typeof disputeReplySchema>;

export const ratingSchema = z.object({
  stars: z.number({ invalid_type_error: 'اختر عدد النجوم' }).int().min(1, 'اختر عدد النجوم').max(5),
  comment: z.string().trim().max(500, 'التعليق لا يزيد عن 500 حرف'),
});

export const buyHoursSchema = z.object({ hours: wholeNumber('الساعات', 1, 100) });
export type BuyHoursValues = z.infer<typeof buyHoursSchema>;

export const addEmployeeSchema = z.object({ email: emailSchema });
export type AddEmployeeValues = z.infer<typeof addEmployeeSchema>;

