import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { FieldDef } from "@/lib/qr-content";
import { cn } from "@/lib/utils";

function FieldInput({
  field,
  value,
  onChange,
}: {
  field: FieldDef;
  value: string;
  onChange: (v: string) => void;
}) {
  const id = `field-${field.key}`;
  const inputClass = "h-10 bg-card";
  if (field.type === "textarea") {
    return (
      <Textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={field.placeholder}
        className="min-h-20 bg-card"
      />
    );
  }
  if (field.type === "select") {
    return (
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(inputClass, "rounded-md border border-input px-3 text-sm")}
      >
        {(field.options ?? []).map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    );
  }
  if (field.type === "checkbox") {
    return (
      <label htmlFor={id} className="flex h-10 items-center gap-2 text-sm text-muted-foreground">
        <input
          id={id}
          type="checkbox"
          checked={value === "true"}
          onChange={(e) => onChange(e.target.checked ? "true" : "false")}
          className="h-4 w-4 accent-primary"
        />
        {field.label}
      </label>
    );
  }
  return (
    <Input
      id={id}
      type={
        field.type === "number" ? "number" : field.type === "password" ? "password" : field.type
      }
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={field.placeholder}
      className={inputClass}
    />
  );
}

/** Renders the dynamic input fields for one content type. */
export function ContentFields({
  fields,
  values,
  onChange,
}: {
  fields: FieldDef[];
  values: Record<string, string>;
  onChange: (key: string, value: string) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {fields.map((field) => (
        <div
          key={field.key}
          className={cn("flex flex-col gap-1.5", field.half ? "sm:col-span-1" : "sm:col-span-2")}
        >
          {field.type !== "checkbox" ? (
            <Label htmlFor={`field-${field.key}`} className="text-xs text-muted-foreground">
              {field.label}
            </Label>
          ) : null}
          <FieldInput
            field={field}
            value={values[field.key] ?? ""}
            onChange={(v) => onChange(field.key, v)}
          />
          {field.hint ? <p className="text-xs text-muted-foreground/80">{field.hint}</p> : null}
        </div>
      ))}
    </div>
  );
}
