import { FlaskConical } from 'lucide-react';
import { Alert } from './Alert';

/** Every payment screen carries this: no real money moves in this version. */
export function SimulationNotice({ className }: { className?: string }) {
  return (
    <Alert tone="warning" className={className}>
      <span className="flex items-center gap-2 font-semibold">
        <FlaskConical className="h-4 w-4" aria-hidden="true" />
        دفع محاكى
      </span>
      <p>هذه العملية تجريبية ولا يُخصم بها أي مبلغ حقيقي. تُسجَّل في سجل المدفوعات ويُطبَّق أثرها فقط.</p>
    </Alert>
  );
}
