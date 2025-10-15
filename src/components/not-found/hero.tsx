export default function NotFoundHero({ src = "@/assets/not-found.jpg" }: { src?: string }) {
  // If src fails to load, the second URL will be used automatically by the browser.
  const backgrounds =
    src && src !== "/warm-botanical-shapes.jpg"
      ? `url('${src}'), url('/warm-botanical-shapes.jpg')`
      : `url('/warm-botanical-shapes.jpg')`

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
