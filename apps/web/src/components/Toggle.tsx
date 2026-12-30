type Props = { label: string; checked: boolean; onChange: (checked: boolean) => void };

export default function Toggle({ label, checked, onChange }: Props) {
  return (
    <label className="flex cursor-pointer items-center justify-between font-bold">
      {label}
      <input type="checkbox" role="switch" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="relative h-7 w-12 rounded-full bg-line transition-colors after:absolute after:top-1 after:left-1 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-success peer-checked:after:translate-x-5 peer-focus-visible:outline-2 peer-focus-visible:outline-ink" />
    </label>
  );
}
