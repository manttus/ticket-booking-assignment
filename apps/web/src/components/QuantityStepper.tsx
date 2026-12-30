type Props = {
  label: string;
  value: number;
  max: number;
  onChange: (value: number) => void;
};

export default function QuantityStepper({ label, value, max, onChange }: Props) {
  const step = "h-10 w-10 cursor-pointer text-xl disabled:cursor-default disabled:opacity-30";
  return (
    <div className="flex items-center rounded-button border border-line">
      <button type="button" className={step} aria-label={`Fewer ${label}`} disabled={value <= 0} onClick={() => onChange(value - 1)}>
        −
      </button>
      <span className="w-8 text-center text-lg font-bold" aria-live="polite">
        {value}
      </span>
      <button type="button" className={step} aria-label={`More ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)}>
        +
      </button>
    </div>
  );
}
