import { Select } from './Input';

interface StatusFilterProps<T extends string> {
  value: T | '';
  options: Record<T, string>;
  onChange: (value: T | '') => void;
  label?: string;
}

/** A "status" dropdown with an "all" option, shared by the request, agreement and dispute lists. */
export function StatusFilter<T extends string>({ value, options, onChange, label = 'الحالة' }: StatusFilterProps<T>) {
  return (
    <div className="w-full sm:max-w-xs">
      <Select label={label} value={value} onChange={(e) => onChange(e.target.value as T | '')}>
        <option value="">الكل</option>
        {(Object.keys(options) as T[]).map((key) => (
          <option key={key} value={key}>
            {options[key]}
          </option>
        ))}
      </Select>
    </div>
  );
}
