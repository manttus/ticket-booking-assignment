export default function Avatar({ name, className }: { name: string; className: string }) {
  return (
    <span aria-hidden className={`grid h-12 w-12 place-items-center rounded-full text-lg font-bold ${className}`}>
      {name[0]}
    </span>
  );
}
