"use client";

export function Dial({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  display,
  assumption,
  hint,
  subhint,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  display: string;
  assumption?: boolean;
  hint?: string;
  subhint?: string;
}) {
  return (
    <div className="dial" title={hint}>
      <div className="dial-head">
        <span className="dial-label">
          {label}
          {assumption && (
            <span className="pencil" title={hint}>
              ✎
            </span>
          )}
        </span>
        <span className="dial-val">{display}</span>
      </div>
      <input
        className="range"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
      />
      {/* Always show context inline — never hover-only (mobile can't hover). */}
      {(subhint ?? hint) && <p className="dial-sub">{subhint ?? hint}</p>}
    </div>
  );
}

export function SegMini<T extends string | number>({
  options,
  value,
  onChange,
}: {
  options: { label: string; value: T }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="seg-mini">
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          data-on={o.value === value}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
