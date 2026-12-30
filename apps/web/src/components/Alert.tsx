type Props = { tone: "danger" | "success"; title: string; children: string };

export default function Alert({ tone, title, children }: Props) {
  const box = tone === "danger" ? "bg-danger-soft text-danger" : "bg-success/10 text-success";
  return (
    <div className={`rounded-button p-4 ${box}`}>
      <strong className="block text-lg">{title}</strong>
      <span className="text-ink">{children}</span>
    </div>
  );
}
