import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { MeloraNav } from "./MeloraNav";
import { MeloraFooter } from "./MeloraFooter";

export function PolicyLayout({
  title,
  updated,
  children,
}: {
  title: string;
  updated?: string;
  children: ReactNode;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <main className="min-h-screen bg-obsidian text-ivory">
      <MeloraNav menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
      <section className="pt-32 md:pt-40 pb-20 px-4 md:px-10">
        <div className="mx-auto max-w-3xl">
          <p className="text-[0.68rem] tracking-[0.4em] uppercase text-champagne/80">
            Melora Luxe
          </p>
          <h1 className="mt-4 font-serif text-4xl md:text-5xl">{title}</h1>
          {updated && (
            <p className="mt-2 text-xs text-ivory/50">Last updated {updated}</p>
          )}
          <article className="prose-melora mt-10">
            {children}
          </article>
          <div className="mt-12">
            <Link
              to="/"
              className="text-[0.65rem] tracking-[0.3em] uppercase text-ivory/60 hover:text-champagne"
            >
              ← Back to home
            </Link>
          </div>
        </div>
      </section>
      <MeloraFooter />
    </main>
  );
}
