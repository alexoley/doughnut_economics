interface Option<T extends string> {
  value: T;
  label: string;
}

/** A small group of toggle buttons (aria-pressed). Used for view switches. */
export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Option<T>[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="ui-text inline-flex rounded-full bg-panel p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={`min-h-10 rounded-full px-4 text-[0.9rem] font-semibold transition-colors ${
            value === o.value ? 'bg-surface text-ink ring-1 ring-line' : 'text-ink-2 hover:text-ink'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
