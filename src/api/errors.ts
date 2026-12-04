import type { ErrorEnvelope } from './types';

/** Normalized API failure. `messages` always holds at least one entry. */
export class ApiError extends Error {
  readonly statusCode: number;
  readonly messages: string[];
  readonly error: string;
  readonly path: string | null;

  constructor(init: { statusCode: number; messages: string[]; error?: string; path?: string }) {
    super(init.messages[0] ?? 'Error');
    this.name = 'ApiError';
    this.statusCode = init.statusCode;
    this.messages = init.messages.length > 0 ? init.messages : ['Error'];
    this.error = init.error ?? '';
    this.path = init.path ?? null;
  }
}

export const NETWORK_ERROR_MESSAGE = 'تعذّر الاتصال بالخادم. تحقق من الاتصال بالإنترنت ثم حاول مرة أخرى.';
const FALLBACK_MESSAGE = 'حدث خطأ غير متوقع. حاول مرة أخرى.';

export function apiErrorFromEnvelope(body: Partial<ErrorEnvelope>, fallbackStatus: number): ApiError {
  const raw = body.message;
  const messages = Array.isArray(raw) ? raw : raw ? [raw] : [];
  return new ApiError({
    statusCode: body.statusCode ?? fallbackStatus,
    messages,
    error: body.error,
    path: body.path,
  });
}

/** Known server messages from the API collection, translated for display. Unknown ones pass through. */
const KNOWN_MESSAGES: Record<string, string> = {
  'Invalid email or password': 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
  'Invalid refresh token, please login again': 'انتهت الجلسة. سجّل الدخول من جديد.',
  Unauthorized: 'يلزم تسجيل الدخول.',
  'You do not have permission for this action': 'ليست لديك صلاحية لهذا الإجراء.',
  'User not found': 'المستخدم غير موجود.',
  'You already added this skill': 'أضفت هذه المهارة من قبل.',
  'Primary skill cannot be deleted until you add another skill you offer':
    'لا يمكن حذف المهارة الأساسية قبل أن تضيف مهارة أخرى تقدّمها.',
  'Category is not available': 'هذا التصنيف غير متاح.',
  'You already have an open request for this skill': 'لديك طلب مفتوح لهذه المهارة بالفعل.',
  'Only a delivered agreement can be disputed': 'لا يمكن الاعتراض إلا على اتفاقية تم تسليمها.',
  'You already rated this agreement': 'قيّمت هذه الاتفاقية من قبل.',
  'This dispute is not waiting for your reply': 'هذا الاعتراض لا ينتظر ردّك.',
  'You can cancel only after the delivery date has passed': 'لا يمكن الإلغاء إلا بعد انتهاء موعد التسليم.',
  'Company is not approved yet': 'الشركة لم تُعتمد بعد.',
  'Pay for the package before adding employees': 'ادفع ثمن الباقة قبل إضافة الموظفين.',
  'Only a pending company can be reviewed': 'يمكن مراجعة الشركات قيد الانتظار فقط.',
  'Already exists: name': 'هذا الاسم موجود مسبقاً.',
  'property phone should not exist': 'لا يمكن تعديل رقم الهاتف.',
  'Only JPG, PNG or WEBP images are allowed': 'الصور المسموحة: JPG أو PNG أو WEBP فقط.',
  'The lesson time has already passed': 'فات موعد هذا الدرس، فلا يمكن قبول العرض.',
  'The lesson must be at least one hour from now': 'يجب أن يكون الدرس بعد ساعة من الآن على الأقل.',
  'The lesson must be within 90 days': 'يجب أن يكون الدرس خلال 90 يوماً من الآن.',
  'lessonAt is only for lessons': 'موعد الدرس خاص بعروض الدروس فقط.',
  'deliveryDays is only for services': 'أيام التسليم خاصة بعروض الخدمات فقط.',
  'Request has expired': 'انتهت صلاحية الطلب.',
  'A delivery file is required for a service': 'تسليم الخدمة يحتاج إلى ملف.',
  'File content does not match its type': 'محتوى الملف لا يطابق نوعه.',
  'Allowed files: PDF, PNG, JPG, WEBP, ZIP, DOCX, XLSX, PPTX': 'الملفات المسموحة: PDF وPNG وJPG وWEBP وZIP وDOCX وXLSX وPPTX.',
  'File too large': 'الملف أكبر من الحد المسموح (10 ميغابايت).',
  'You can mark the lesson as done only after its scheduled time': 'لا يمكنك تأكيد انتهاء الجلسة قبل موعدها.',
  'A lesson does not take a delivery file': 'الدرس لا يحتاج إلى ملف تسليم.',
  'This agreement has no delivery file': 'لا يوجد ملف تسليم لهذه الاتفاقية.',
  'Provide categoryId or q': 'اختر تصنيفاً أو اكتب كلمة للبحث.',
  'Search text is too short': 'كلمة البحث قصيرة جداً.',
  'Company registered. Waiting for admin approval.': 'تم تسجيل الشركة وهي بانتظار موافقة المدير.',
};

function translate(message: string): string {
  if (KNOWN_MESSAGES[message]) return KNOWN_MESSAGES[message];
  const notAction = /^Action not allowed: (request|agreement) is not (\w+)$/.exec(message);
  if (notAction) return 'هذا الإجراء غير متاح في الحالة الحالية.';
  const activeUser = /^User has (\d+) active agreement\(s\) or open dispute\(s\)/.exec(message);
  if (activeUser) return `لدى المستخدم ${activeUser[1]} اتفاقية نشطة أو نزاع مفتوح. انتظر حتى تنتهي قبل التعطيل.`;
  return message;
}

/**
 * Messages ready to show to the person. `exact` keeps the server text untouched
 * (used for the login 403 message, which the product wants shown as-is).
 */
export function errorMessages(error: unknown, options: { exact?: boolean } = {}): string[] {
  if (error instanceof ApiError) {
    if (error.statusCode === 0) return [NETWORK_ERROR_MESSAGE];
    return options.exact ? error.messages : error.messages.map(translate);
  }
  return [FALLBACK_MESSAGE];
}
