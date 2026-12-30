type Props = { image: string; title: string; subtitle: string };

export default function Banner({ image, title, subtitle }: Props) {
  return (
    <header className="relative h-56 overflow-hidden rounded-card bg-[#3d0f12] text-white">
      <img
        src={image}
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
      />
      {/* Darkens the left side so the text stays readable on any photo. */}
      <div className="absolute inset-0 bg-linear-to-r from-black/60 via-black/25 to-transparent" />

      <div className="relative flex h-full flex-col justify-center px-8">
        <h2 className="text-4xl font-extrabold sm:text-5xl">{title}</h2>
        <p className="mt-3 text-lg font-medium">{subtitle}</p>
      </div>
    </header>
  );
}
