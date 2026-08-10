import {
  createFileRoute,
  Link,
  Outlet,
  useNavigate,
  useRouterState,
} from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";
import {
  Bell,
  CalendarDays,
  ExternalLink,
  Inbox,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Sparkles,
  X,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Studio · Melora Luxe" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: AdminLayout,
});

const NAV = [
  {
    to: "/admin",
    label: "Overview",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    to: "/admin/bookings",
    label: "Bookings",
    icon: Inbox,
  },
  {
    to: "/admin/calendar",
    label: "Calendar",
    icon: CalendarDays,
  },
  {
    to: "/admin/notifications",
    label: "Notifications",
    icon: Bell,
  },
  {
    to: "/admin/gallery",
    label: "Gallery CMS",
    icon: Images,
  },
  {
    to: "/admin/settings",
    label: "Settings",
    icon: Settings,
  },
] as const;

function AdminLayout() {
  const navigate = useNavigate();
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  const [mobileOpen, setMobileOpen] = useState(false);

  async function signOut() {
    await supabase.auth.signOut();
    navigate({ to: "/auth" });
  }

  const isActive = (to: string, exact?: boolean) =>
    exact
      ? pathname === to
      : pathname === to || pathname.startsWith(`${to}/`);

  const NavList = ({
    onClick,
  }: {
    onClick?: () => void;
  }) => (
    <nav className="flex flex-col gap-1.5">
      {NAV.map((item, index) => {
        const Icon = item.icon;
        const active = isActive(
          item.to,
          (item as { exact?: boolean }).exact,
        );

        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={onClick}
            className={`group relative flex items-center gap-3 overflow-hidden rounded-[1rem] border px-3.5 py-3 text-sm transition-all duration-300 ${
              active
                ? "border-[#b68a62]/18 bg-white/72 text-[#9f754e] shadow-[0_12px_30px_rgba(78,52,36,.07)]"
                : "border-transparent text-[#655347]/60 hover:border-[#7b6250]/8 hover:bg-white/46 hover:text-[#2b211a]"
            }`}
          >
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[0.85rem] border transition-all duration-300 ${
                active
                  ? "border-[#b68a62]/18 bg-[#f2e3d6]/72 text-[#a27853]"
                  : "border-[#7b6250]/8 bg-white/44 text-[#6a5749]/42 group-hover:border-[#b68a62]/16 group-hover:text-[#a27853]"
              }`}
            >
              <Icon className="h-4 w-4" />
            </span>

            <span className="flex-1">
              {item.label}
            </span>

            <span className="text-[0.48rem] tracking-[0.18em] text-[#6f5a49]/24">
              0{index + 1}
            </span>

            {active && (
              <span className="absolute inset-y-3 left-0 w-px rounded-full bg-[#b4875f]" />
            )}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="relative flex min-h-screen bg-[#f7f1ea] text-[#2b211a]">
      {/* ambient admin shell */}
      <div className="pointer-events-none fixed inset-0">
        <div
          className="absolute -left-48 top-[-8rem] h-[34rem] w-[34rem] rounded-full opacity-70 blur-3xl"
          style={{
            background:
              "radial-gradient(circle, rgba(255,255,255,.98), rgba(239,217,199,.48) 46%, transparent 72%)",
          }}
        />

        <div
          className="absolute -right-48 bottom-[-12rem] h-[34rem] w-[34rem] rounded-full opacity-55 blur-3xl"
          style={{
            background:
              "radial-gradient(circle, rgba(236,194,187,.36), rgba(242,220,203,.16) 50%, transparent 72%)",
          }}
        />

        <div
          className="absolute inset-0 opacity-[0.085]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(90,67,51,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(90,67,51,.05) 1px, transparent 1px)",
            backgroundSize: "92px 92px",
          }}
        />
      </div>

      {/* desktop sidebar */}
      <aside className="sticky top-0 z-20 hidden h-screen w-[17.5rem] shrink-0 border-r border-[#7b6250]/9 bg-[#fffaf5]/72 shadow-[18px_0_60px_rgba(77,51,35,.05)] backdrop-blur-2xl lg:flex lg:flex-col">
        <div className="border-b border-[#7b6250]/9 px-5 pb-5 pt-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#b68a62]/18 bg-[#f1e1d4]/72 shadow-[0_10px_26px_rgba(78,52,36,.06)]">
              <Sparkles className="h-4 w-4 text-[#a47a55]" />
            </div>

            <div>
              <p className="text-[0.5rem] tracking-[0.28em] uppercase text-[#a07955]">
                Studio Console
              </p>

              <p className="mt-1 font-serif text-xl tracking-[-0.02em] text-[#2b211a]">
                Melora Luxe
              </p>
            </div>
          </div>

          <div className="mt-5 rounded-[1.15rem] border border-[#7b6250]/8 bg-white/48 px-3.5 py-3 shadow-[0_12px_30px_rgba(78,52,36,.04)]">
            <p className="text-[0.48rem] tracking-[0.2em] uppercase text-[#6a5749]/34">
              Workspace
            </p>

            <p className="mt-1 text-xs leading-5 text-[#655347]/52">
              Bookings, scheduling and studio operations.
            </p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4">
          <p className="mb-2 px-2 text-[0.48rem] tracking-[0.2em] uppercase text-[#6a5749]/30">
            Navigation
          </p>

          <NavList />
        </div>

        <div className="border-t border-[#7b6250]/9 px-3 py-4">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="group flex items-center gap-3 rounded-[1rem] px-3.5 py-3 text-sm text-[#655347]/52 transition-all duration-300 hover:bg-white/48 hover:text-[#2b211a]"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-[0.85rem] border border-[#7b6250]/8 bg-white/42 text-[#6a5749]/40 transition-colors group-hover:border-[#b68a62]/18 group-hover:text-[#a47a55]">
              <ExternalLink className="h-4 w-4" />
            </span>

            <span>View public site</span>
          </a>

          <button
            onClick={signOut}
            className="group mt-1 flex w-full items-center gap-3 rounded-[1rem] px-3.5 py-3 text-sm text-[#655347]/52 transition-all duration-300 hover:bg-[#fff1f2]/70 hover:text-[#aa5f66]"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-[0.85rem] border border-[#7b6250]/8 bg-white/42 text-[#6a5749]/40 transition-colors group-hover:border-[#c98e94]/18 group-hover:text-[#aa5f66]">
              <LogOut className="h-4 w-4" />
            </span>

            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* main shell */}
      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        {/* mobile topbar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#7b6250]/9 bg-[#fffaf5]/78 px-4 py-3 shadow-[0_10px_34px_rgba(76,51,35,.05)] backdrop-blur-2xl lg:hidden">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#b68a62]/18 bg-[#f1e1d4]/72">
              <Sparkles className="h-3.5 w-3.5 text-[#a47a55]" />
            </div>

            <div>
              <p className="text-[0.48rem] tracking-[0.24em] uppercase text-[#a07955]">
                Studio Console
              </p>

              <p className="font-serif text-base text-[#2b211a]">
                Melora Luxe
              </p>
            </div>
          </div>

          <button
            onClick={() => setMobileOpen(true)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#7b6250]/10 bg-white/48 text-[#5f4d40]/70 transition-all hover:border-[#b68a62]/24 hover:bg-white/72 hover:text-[#a47a55]"
            aria-label="Open menu"
          >
            <Menu className="h-4.5 w-4.5" />
          </button>
        </header>

        {/* mobile drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex flex-col bg-[#f7f1ea]/97 backdrop-blur-3xl lg:hidden">
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(circle at 18% 12%, rgba(255,255,255,.96), transparent 32%), radial-gradient(circle at 84% 78%, rgba(236,194,187,.30), transparent 42%)",
              }}
            />

            <div className="relative flex items-center justify-between border-b border-[#7b6250]/9 px-5 py-4">
              <div>
                <p className="text-[0.48rem] tracking-[0.24em] uppercase text-[#a07955]">
                  Melora Luxe
                </p>

                <p className="mt-1 font-serif text-lg text-[#2b211a]">
                  Studio Menu
                </p>
              </div>

              <button
                onClick={() => setMobileOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#7b6250]/10 bg-white/52 text-[#5f4d40]/72"
                aria-label="Close menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative flex-1 overflow-y-auto px-5 py-6">
              <p className="mb-3 text-[0.48rem] tracking-[0.2em] uppercase text-[#6a5749]/30">
                Navigation
              </p>

              <NavList
                onClick={() =>
                  setMobileOpen(false)
                }
              />
            </div>

            <div className="relative border-t border-[#7b6250]/9 px-5 pb-7 pt-4">
              <a
                href="/"
                target="_blank"
                rel="noreferrer"
                className="mb-2 flex w-full items-center gap-3 rounded-[1rem] border border-[#7b6250]/9 bg-white/48 px-4 py-3 text-sm text-[#5f4d40]/64"
              >
                <ExternalLink className="h-4 w-4" />
                View public site
              </a>

              <button
                onClick={signOut}
                className="flex w-full items-center gap-3 rounded-[1rem] border border-[#c98e94]/14 bg-[#fff1f2]/72 px-4 py-3 text-sm text-[#a75f66]/82"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </div>
          </div>
        )}

        {/* IMPORTANT: nested admin routes render here */}
        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
