import { cn } from "@/lib/cn";

type FieldProps = {
  label: string;
  name?: string;
  id?: string;
  required?: boolean;
  placeholder?: string;
  type?: string;
  defaultValue?: string | number;
  min?: number;
};

export function Field({
  label,
  name,
  id,
  required,
  placeholder,
  type = "text",
  defaultValue,
  min,
}: FieldProps) {
  const fieldId = id ?? name;
  return (
    <div>
      <label className="label" htmlFor={fieldId}>
        {label}
      </label>
      <input
        id={fieldId}
        name={name}
        type={type}
        className="input"
        required={required}
        placeholder={placeholder}
        defaultValue={defaultValue}
        min={min}
      />
    </div>
  );
}

type SelectProps = {
  label: string;
  id: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  children: React.ReactNode;
  className?: string;
};

export function SelectField({
  label,
  id,
  name,
  value,
  defaultValue,
  onChange,
  children,
  className,
}: SelectProps) {
  return (
    <div className={className}>
      <label className="label" htmlFor={id}>
        {label}
      </label>
      <select
        id={id}
        name={name}
        className="select w-full"
        value={value}
        defaultValue={defaultValue}
        onChange={onChange}
      >
        {children}
      </select>
    </div>
  );
}

type TextareaProps = {
  label: string;
  id: string;
  name?: string;
  rows?: number;
  required?: boolean;
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  onChange?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  mono?: boolean;
};

export function TextareaField({
  label,
  id,
  name,
  rows = 3,
  required,
  value,
  defaultValue,
  placeholder,
  onChange,
  mono,
}: TextareaProps) {
  return (
    <div>
      <label className="label" htmlFor={id}>
        {label}
      </label>
      <textarea
        id={id}
        name={name}
        rows={rows}
        className={cn("input", mono && "font-mono text-xs")}
        required={required}
        value={value}
        defaultValue={defaultValue}
        placeholder={placeholder}
        onChange={onChange}
      />
    </div>
  );
}
