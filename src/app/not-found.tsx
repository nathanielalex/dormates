// app/not-found.tsx

import Link from "next/link";
// The hero component is in the same file, so no need to import it separately.
// Let's assume the hero component is in "@/components/not-found/hero" as per your image
import NotFoundHero from "@/components/not-found/hero"; 

// 1. Import the image file directly
import notFoundImage from "@/assets/not-found.jpg";

export default function NotFound() {
  return (
    <main
      className="min-h-[100svh] grid grid-rows-[auto_1fr_auto] p-4 md:p-6 bg-background text-foreground"
      aria-labelledby="notfound-title"
    >
      <h1 id="notfound-title" className="sr-only">
        Page not found
      </h1>

      <header className="flex items-start justify-between text-[10px] md:text-xs uppercase tracking-wide text-muted-foreground">
        <p>Oops! We can&apos;t find that page.</p>
        <p className="hidden sm:block">Oops! We can&apos;t find that page.</p>
      </header>

      <section className="relative flex items-end justify-end">
        {/* 2. Pass the .src property of the imported image */}
        <NotFoundHero src={notFoundImage.src} />
      </section>

      <footer className="flex items-center justify-between">
        <p className="font-sans font-semibold text-xl md:text-2xl tracking-tight">
          NOT <span className="text-primary">FOUND.</span>
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm font-medium hover:bg-accent/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Go home
        </Link>
      </footer>
    </main>
  );
}