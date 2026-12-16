import { DEFAULT_HOUSE_FALLBACK_IMAGE } from "@/lib/images"

export default function NotFoundHero({
  src = DEFAULT_HOUSE_FALLBACK_IMAGE,
}: {
  src?: string
}) {
  const backgrounds =
    src && src !== DEFAULT_HOUSE_FALLBACK_IMAGE
      ? `url('${src}'), url('${DEFAULT_HOUSE_FALLBACK_IMAGE}')`
      : `url('${DEFAULT_HOUSE_FALLBACK_IMAGE}')`

  return (
    <div
      aria-hidden="true"
      className="select-none leading-none"
      style={{
        backgroundImage: backgrounds,
        backgroundSize: "cover, cover",
        backgroundPosition: "center, center",
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
      }}
    >
      <span className="block font-sans font-semibold [letter-spacing:-0.02em] text-[42vw] md:text-[28vw] lg:text-[22vw]">
        404
      </span>
    </div>
  )
}
