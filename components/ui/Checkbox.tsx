import type { InputHTMLAttributes, LabelHTMLAttributes, ReactNode } from "react";

export function Checkbox({
  className = "",
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type">) {
  return <input type="checkbox" className={`bookslot-checkbox ${className}`.trim()} {...props} />;
}

export function CheckboxField({
  label,
  children,
  description,
  labelClassName = "flex cursor-pointer items-center gap-2.5",
  checkboxClassName = "",
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "className"> & {
  label?: ReactNode;
  children?: ReactNode;
  description?: ReactNode;
  labelClassName?: string;
  checkboxClassName?: string;
  labelProps?: LabelHTMLAttributes<HTMLLabelElement>;
}) {
  const copy = children ?? label;
  return (
    <label className={labelClassName}>
      <Checkbox className={`self-center ${checkboxClassName}`.trim()} {...props} />
      {copy != null || description != null ? (
        <span className="min-w-0 text-sm leading-snug">
          {copy != null ? <span className="block">{copy}</span> : null}
          {description != null ? (
            <span className="mt-1 block text-xs font-normal text-muted-foreground">{description}</span>
          ) : null}
        </span>
      ) : null}
    </label>
  );
}