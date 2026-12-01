import { useId } from "react";

type Props = {
  label: string;
  name: string;
  type?: "text" | "email" | "password";
  multiline?: boolean;
  optional?: boolean;
  defaultValue?: string;
  autoComplete?: string;
  placeholder?: string;
  hint?: string;
  errors?: string[];
  maxLength?: number;
};

const controlStyles =
  "w-full rounded-control border border-line-strong bg-surface px-3 text-base text-ink placeholder:text-ink-muted/70 transition-colors duration-150 focus-visible:border-accent focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-accent aria-invalid:border-danger";

export function TextField({
  label,
  name,
  type = "text",
  multiline = false,
  optional = false,
  defaultValue,
  autoComplete,
  placeholder,
  hint,
  errors,
  maxLength,
}: Props) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const hasError = Boolean(errors?.length);
  const describedBy = [hasError ? errorId : null, hint ? hintId : null].filter(Boolean).join(" ");
  const shared = {
    id,
    name,
    defaultValue,
    placeholder,
    maxLength,
    autoComplete,
    "aria-invalid": hasError || undefined,
    "aria-required": optional ? undefined : true,
    "aria-describedby": describedBy || undefined,
  } as const;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
        {optional && <span className="ml-1.5 font-normal text-ink-muted">(opcional)</span>}
      </label>
      {multiline ? (
        <textarea {...shared} rows={3} className={`${controlStyles} resize-y py-2.5`} />
      ) : (
        <input {...shared} type={type} className={`${controlStyles} h-11`} />
      )}
      {hint && (
        <p id={hintId} className="text-xs text-ink-muted">
          {hint}
        </p>
      )}
      {hasError && (
        <p id={errorId} role="alert" className="text-sm text-danger">
          {errors?.join(" ")}
        </p>
      )}
    </div>
  );
}
