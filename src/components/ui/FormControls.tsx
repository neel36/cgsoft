import {
  forwardRef,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { cn } from "@/lib/utils/format";

const baseControlClass =
  "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1020] px-3.5 py-2.5 text-sm text-[#111827] dark:text-[#F8FAFC] placeholder:text-slate-400 focus:border-[#2563EB] dark:focus:border-[#22D3EE] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 disabled:opacity-60";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, hint, leftIcon, className, id, ...props },
  ref
) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-300"
        >
          {label}
        </label>
      )}
      <div className="relative">
        {leftIcon && (
          <div className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
            {leftIcon}
          </div>
        )}
        <input
          ref={ref}
          id={id}
          className={cn(baseControlClass, leftIcon ? "pl-10" : "", className)}
          aria-invalid={Boolean(error)}
          {...props}
        />
      </div>
      {hint && !error && <p className="text-xs text-slate-500">{hint}</p>}
      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
});

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea({ label, error, hint, className, id, ...props }, ref) {
    return (
      <div className="space-y-1.5">
        {label && (
          <label
            htmlFor={id}
            className="block text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-300"
          >
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={id}
          className={cn(baseControlClass, className)}
          aria-invalid={Boolean(error)}
          {...props}
        />
        {hint && !error && <p className="text-xs text-slate-500">{hint}</p>}
        {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
      </div>
    );
  }
);

export interface SelectOption {
  label: string;
  value: string;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options?: SelectOption[];
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, error, options, children, className, id, ...props },
  ref
) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-300"
        >
          {label}
        </label>
      )}
      <select
        ref={ref}
        id={id}
        className={cn(baseControlClass, className)}
        aria-invalid={Boolean(error)}
        {...props}
      >
        {options
          ? options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))
          : children}
      </select>
      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
});

export interface CheckboxProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  description?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  function Checkbox({ label, description, className, ...props }, ref) {
    return (
      <label className={cn("inline-flex items-start gap-2.5 cursor-pointer", className)}>
        <input
          ref={ref}
          type="checkbox"
          className="mt-0.5 h-4 w-4 rounded border-slate-300 dark:border-slate-700 text-[#2563EB] focus:ring-[#2563EB]"
          {...props}
        />
        <span className="text-sm">
          <span className="font-medium text-[#111827] dark:text-[#F8FAFC]">{label}</span>
          {description && (
            <span className="block text-xs text-slate-500 dark:text-slate-400">
              {description}
            </span>
          )}
        </span>
      </label>
    );
  }
);

export function RadioGroup({
  name,
  label,
  value,
  onChange,
  options,
}: {
  name: string;
  label?: string;
  value: string;
  onChange: (nextValue: string) => void;
  options: Array<{ value: string; label: string; description?: string }>;
}) {
  return (
    <fieldset className="space-y-2">
      {label && (
        <legend className="text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-300">
          {label}
        </legend>
      )}
      <div className="grid gap-2 sm:grid-cols-3">
        {options.map((opt) => {
          const checked = value === opt.value;
          return (
            <label
              key={opt.value}
              className={cn(
                "flex items-start gap-2.5 rounded-xl border p-3 cursor-pointer transition-colors",
                checked
                  ? "border-[#2563EB] bg-blue-50/70 dark:border-[#22D3EE] dark:bg-cyan-500/10"
                  : "border-slate-200 dark:border-slate-700 hover:border-slate-300"
              )}
            >
              <input
                type="radio"
                name={name}
                value={opt.value}
                checked={checked}
                onChange={() => onChange(opt.value)}
                className="mt-0.5 h-4 w-4 text-[#2563EB]"
              />
              <span className="text-xs">
                <span className="block font-semibold text-[#111827] dark:text-[#F8FAFC]">
                  {opt.label}
                </span>
                {opt.description && (
                  <span className="block text-slate-500 dark:text-slate-400">
                    {opt.description}
                  </span>
                )}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
