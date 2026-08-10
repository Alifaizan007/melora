import { useEffect, useState, type ReactNode } from "react";
import { MeloraNav } from "./MeloraNav";
import { MeloraFooter } from "./MeloraFooter";
import { useLenis } from "./useLenis";

function AmbientLuxuryField() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      <div className="absolute inset-0 bg-[#f5efe7]" />
      <div
        className="absolute inset-0 md:hidden"
        style={{
          background:
            "radial-gradient(circle at 12% 10%, rgba(255,255,255,.92), transparent 38%), radial-gradient(circle at 88% 72%, rgba(235,207,193,.26), transparent 46%)",
        }}
      />
      <div
        className="absolute -left-[18rem] top-[-12rem] hidden h-[45rem] w-[45rem] rounded-full opacity-70 blur-3xl md:block"
        style={{
          background:
            "radial-gradient(circle, rgba(255,255,255,.96), rgba(236,222,204,.58) 44%, transparent 72%)",
        }}
      />
      <div
        className="absolute -right-[20rem] top-[28vh] hidden h-[52rem] w-[52rem] rounded-full opacity-55 blur-3xl md:block"
        style={{
          background:
            "radial-gradient(circle, rgba(255,248,235,.92), rgba(206,177,139,.24) 48%, transparent 72%)",
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(73,53,39,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(73,53,39,.06) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage:
            "linear-gradient(to bottom, transparent, black 12%, black 88%, transparent)",
        }}
      />
    </div>
  );
}

export function PageShell({
  children,
  smooth = true,
}: {
  children: ReactNode;
  smooth?: boolean;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  useLenis(smooth && !menuOpen);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#f5efe7] text-[#241b16]">
      <AmbientLuxuryField />
      <main className="relative z-10">
        <MeloraNav menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
        {children}
        <MeloraFooter />
      </main>
    </div>
  );
}
