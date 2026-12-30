"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useSession, signOut } from "next-auth/react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { FiArrowRight, FiSearch, FiShoppingBag, FiX } from "react-icons/fi";
import { darker } from "./font";
import { ScrollTrigger, useGSAP } from "./home/motion";
import { useCourses } from "./courses/store";
import { hrefOf } from "./courses/catalog";

const CART_COUNT = 0;

// One entry per page. Account pages (log in, sign up, profile) sit on the right.
const links = [
  { label: "Home", href: "/" },
  { label: "Courses", href: "/courses" },
  { label: "Careers", href: "/careers" },
  { label: "FAQ", href: "/faq" },
  { label: "Contact", href: "/contact" },
];

function Logo({ light }: { light: boolean }) {
  return (
    // The svg is a square canvas; crop to the wordmark band.
    <span className="relative block h-[30px] w-[108px] overflow-hidden">
      {["kodalogo", "kodalogo-light"].map((name, i) => (
        <Image
          key={name}
          src={`/${name}.svg`}
          alt=""
          width={112}
          height={112}
          loading="eager"
          className={`absolute -left-0.5 -top-[34px] size-[112px] max-w-none transition-opacity duration-300 ${light === (i === 1) ? "" : "opacity-0"}`}
        />
      ))}
    </span>
  );
}

function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [query, setQuery] = useState("");
  const { courses, status, retry } = useCourses(open);

  useEffect(() => {
    if (open) ref.current?.showModal();
    else ref.current?.close();
  }, [open]);

  const q = query.trim().toLowerCase();
  const results = courses.filter((c) =>
    `${c.name} ${c.category} ${c.coursesDtl.map((l) => l.title).join(" ")}`.toLowerCase().includes(q),
  );

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      // Chrome spends the first Escape on clearing a search field; close straight away instead.
      onKeyDown={(e) => {
        if (e.key !== "Escape") return;
        e.preventDefault();
        onClose();
      }}
      aria-label="Search courses"
      data-lenis-prevent
      className="mx-auto mt-[12svh] w-[min(640px,calc(100vw-32px))] rounded-[32px] bg-white p-4 text-[#080808] backdrop:bg-[#27007e]/50"
    >
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          onClose();
          router.push(q ? `/courses?${new URLSearchParams({ q: query.trim() })}` : "/courses");
        }}
        className="flex items-center gap-3 rounded-2xl bg-[#f5f5f5] px-5 ring-[#6414fa] focus-within:ring-2"
      >
        <FiSearch aria-hidden className="shrink-0 text-xl" />
        <input
          type="search"
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search courses and lessons"
          aria-label="Search courses and lessons"
          className="h-14 w-full bg-transparent text-[24px] outline-none! [&::-webkit-search-cancel-button]:hidden placeholder:text-black/50"
        />
        <button type="button" onClick={onClose} aria-label="Close search" className="flex size-11 shrink-0 items-center justify-center rounded-xl">
          <FiX aria-hidden className="text-xl" />
        </button>
      </form>
      <ul className="mt-2 max-h-[52svh] overflow-y-auto">
        {results.map((c) => (
          <li key={c.id}>
            <Link href={hrefOf(c)} onClick={onClose} className="flex items-baseline justify-between gap-4 rounded-2xl px-5 py-2.5 text-[23px] hover:bg-[#f5f5f5]">
              {c.name}
              <span className="text-[18px] text-black/60">{c.category}</span>
            </Link>
          </li>
        ))}
        {status === "loading" && <li role="status" className="px-5 py-4 text-[21px]">Loading courses…</li>}
        {status === "error" && <li role="alert" className="px-5 py-4 text-[21px]">The course list could not be loaded. <button type="button" onClick={retry} className="underline underline-offset-4">Try again</button></li>}
        {status === "ready" && !results.length && <li className="px-5 py-4 text-[21px]">No course matches “{query}”. Try a topic such as React or Figma.</li>}
      </ul>
    </dialog>
  );
}

/**
 * Site navigation used by every page. It is fixed, so by default it also renders
 * a spacer of its own height; `spacer={false}` lets the page run underneath.
 * `bg` is the page colour, faded in behind the bar so scrolling text stays clear.
 */
export function SiteNav({ spacer = true, bg = "#fdfdfd" }: { spacer?: boolean; bg?: string }) {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href) || (href === "/courses" && pathname.startsWith("/learn"));
  const [isCartOpen, setIsCartOpen] = useState(false);
  const closeCartRef = useRef<HTMLButtonElement>(null);
  const { status } = useSession();
  const authed = status === "authenticated";
  // Set while a full-colour scene is behind the bar: the fade takes its colour, and links turn light on dark ones.
  const [tone, setTone] = useState<{ tint: string; light: boolean } | null>(null);
  const onArt = tone !== null;
  const [scrolled, setScrolled] = useState(false);
  const artFade = useRef<HTMLDivElement>(null);
  const [menu, setMenu] = useState(false);
  // Follows `menu` a moment later, when the opening or closing circle passes under the logo.
  const [covered, setCovered] = useState(false);
  const [search, setSearch] = useState(false);

  // No fade at the very top, where nothing is passing underneath yet.
  useEffect(() => {
    const check = () => setScrolled(window.scrollY > 8);
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);

  useGSAP(() => {
    const clip = (px: number) => { if (artFade.current) artFade.current.style.clipPath = px > 0 ? `inset(0 0 ${px}px 0)` : ""; };
    // Home page: the purple scene fills the screen part-way through the hero.
    if (document.querySelector("[data-hero]")) {
      ScrollTrigger.create({
        trigger: "[data-hero]",
        start: () => `top+=${window.innerHeight * 0.86} top`,
        endTrigger: "[data-sheet]",
        end: "top 58px",
        onToggle: (self) => setTone(self.isActive ? { tint: "#450ab2", light: true } : null),
      });
    }
    // Elsewhere, scenes mark their extent with data-nav-tint (colour) and data-nav-ink ("light" or "dark").
    document.querySelectorAll<HTMLElement>("[data-nav-tint]").forEach((el) => {
      const next = { tint: el.dataset.navTint!, light: el.dataset.navInk === "light" };
      ScrollTrigger.create({
        trigger: el,
        start: "top 58px",
        end: "bottom 58px",
        onEnter: () => clip(0),
        onToggle: (self) => setTone((now) => (self.isActive ? next : now?.tint === next.tint ? null : now)),
      });
    });
    // A section that slides over a scene also slides over its fade instead of being tinted by it.
    const reach = 200;
    document.querySelectorAll("[data-sheet]").forEach((el) => {
      ScrollTrigger.create({
        trigger: el,
        start: `top ${reach}px`,
        end: "top top",
        onUpdate: ({ progress }) => clip((artFade.current?.offsetHeight ?? 0) - reach * (1 - progress)),
      });
    });
  });

  useEffect(() => {
    const id = setTimeout(() => setCovered(menu), 320);
    return () => clearTimeout(id);
  }, [menu]);

  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    // The page behind stays put, and the menu closes if the window grows into the desktop layout.
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const wide = window.matchMedia("(min-width: 1200px)");
    const onWide = () => wide.matches && setMenu(false);
    wide.addEventListener("change", onWide);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      wide.removeEventListener("change", onWide);
      window.removeEventListener("keydown", onKey);
    };
  }, [menu]);

  useEffect(() => {
    if (!isCartOpen) return;
    closeCartRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setIsCartOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [isCartOpen]);

  const light = !!tone?.light || covered;
  const text = light ? "text-white" : "text-[#080808]";
  // Violet is hard to read on the bright scenes, so links there stay black.
  const accent = light ? "hover:text-[#fbd62e]" : onArt ? "hover:text-black/60" : "hover:text-[#6414fa]";
  const current = light ? "text-[#fbd62e]" : onArt ? "underline decoration-2 underline-offset-8" : "text-[#6414fa]";
  const item = `transition-colors duration-300 ${accent}`;
  const outline = `border ${light ? "border-white/70" : "border-black/80"}`;

  return (
    <div className={`${darker.variable} font-(family-name:--font-darker) font-medium tracking-normal [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-3 [&_:focus-visible]:outline-[#6414fa]`}>
      {spacer && <div aria-hidden style={{ background: bg }} className="h-(--nav-h)" />}
      <header className={`fixed inset-x-0 top-0 z-50 px-5 pt-4 md:px-[5.6vw] md:pt-8 ${text}`}>
        <div aria-hidden className="pointer-events-none">
          {["nav-blur-1", "nav-blur-2", "nav-blur-3"].map((c) => <div key={c} className={`nav-fade ${c} ${scrolled && !menu && !covered ? "" : "opacity-0"}`} />)}
          <div style={{ background: bg }} className={`nav-fade nav-tint ${scrolled && !onArt && !menu && !covered ? "" : "opacity-0"}`} />
          {/* The same fade in the scene's colour, so links stay readable over bright artwork. */}
          <div ref={artFade} style={{ background: tone?.tint }} className={`nav-fade nav-tint transition-[opacity,background-color]! ${onArt && !menu && !covered ? "" : "opacity-0"}`} />
        </div>
        <div className="relative z-10 flex h-[52px] items-center justify-between">
          <Link href="/" aria-label="Koda home">
            <Logo light={light} />
          </Link>

          <nav aria-label="Main" className="absolute left-1/2 hidden -translate-x-1/2 items-center min-[1200px]:flex">
            {links.map((l) => (
              <Link
                key={l.label}
                href={l.href}
                aria-current={isActive(l.href) ? "page" : undefined}
                className={`px-[clamp(12px,1.35vw,26px)] py-2 text-[20px] leading-none ${item} ${isActive(l.href) ? current : ""}`}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1 text-[20px] leading-none md:gap-2">
            <button type="button" onClick={() => setSearch(true)} aria-label="Search courses" className={`flex size-11 items-center justify-center ${item}`}>
              <FiSearch aria-hidden />
            </button>
            <button type="button" onClick={() => setIsCartOpen(true)} aria-label={`Cart, ${CART_COUNT} items`} className={`flex size-11 items-center justify-center ${item}`}>
              <FiShoppingBag aria-hidden />
            </button>
            {authed ? (
              <button type="button" onClick={() => signOut({ callbackUrl: "/" })} className={`hidden px-3 py-3 min-[1200px]:block ${item}`}>
                Log out
              </button>
            ) : (
              <Link href="/login" className={`hidden px-3 py-3 min-[1200px]:block ${item} ${isActive("/login") ? current : ""}`}>
                Log in
              </Link>
            )}
            <Link
              href={authed ? "/profile" : "/signup"}
              className={`hidden h-[46px] items-center rounded-[12px] px-6 sm:flex ${outline} ${item} ${isActive(authed ? "/profile" : "/signup") ? current : ""}`}
            >
              {authed ? "Profile" : "Sign up free"}
            </Link>
            <button
              type="button"
              onClick={() => setMenu(!menu)}
              aria-expanded={menu}
              aria-controls="site-menu"
              aria-label={menu ? "Close menu" : "Open menu"}
              className={`flex size-11 items-center justify-center transition-colors duration-200 min-[1200px]:hidden ${light || menu ? "text-white" : ""}`}
            >
              <span aria-hidden data-open={menu || undefined} className="burger"><i /><i /><i /></span>
            </button>
          </div>
        </div>
      </header>

      {/* Phone and tablet menu: opens as a circle growing out of the menu button (see .menu in globals.css). */}
      <div id="site-menu" inert={!menu} data-open={menu || undefined} data-lenis-prevent className="menu fixed inset-x-0 top-0 z-40 h-dvh text-white min-[1200px]:hidden">
        <div aria-hidden className="menu-wipe bg-[#f566cf]" />
        <div aria-hidden className="menu-wipe bg-[#6414fa]" />
        <div className="menu-wipe flex flex-col justify-between gap-8 overflow-y-auto bg-[#450ab2] px-5 pb-8 pt-[calc(var(--nav-h)+20px)] md:px-[5.6vw]">
          <nav aria-label="Mobile" className="flex flex-col">
            {links.map((l, i) => (
              <Link key={l.label} href={l.href} onClick={() => setMenu(false)} aria-current={isActive(l.href) ? "page" : undefined} className={`overflow-hidden pb-2 text-[clamp(40px,8.4svh,76px)] leading-[.95] transition-colors hover:text-[#f9a2f6] ${isActive(l.href) ? "text-[#f9a2f6]" : ""}`}>
                <span className="menu-item block" style={{ "--i": i } as CSSProperties}>{l.label}</span>
              </Link>
            ))}
          </nav>
          <div className="menu-item grid shrink-0 grid-cols-2 gap-3 text-[22px]" style={{ "--i": links.length } as CSSProperties}>
            {authed ? (
              <button type="button" onClick={() => signOut({ callbackUrl: "/" })} className="h-14 rounded-2xl border border-white/60">Log out</button>
            ) : (
              <Link href="/login" onClick={() => setMenu(false)} className="flex h-14 items-center justify-center rounded-2xl border border-white/60">Log in</Link>
            )}
            <Link href={authed ? "/profile" : "/signup"} onClick={() => setMenu(false)} className="flex h-14 items-center justify-center rounded-2xl bg-white text-[#450ab2]">
              {authed ? "Profile" : "Sign up free"}
            </Link>
          </div>
        </div>
      </div>

      <SearchDialog open={search} onClose={() => setSearch(false)} />

      {/* Cart drawer */}
      <AnimatePresence>
        {isCartOpen && (
          <>
            <motion.div
              key="cart-scrim"
              aria-hidden
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="fixed inset-0 z-[60] bg-[#1e1e1e]/25 backdrop-blur-sm"
            />
            <motion.aside
              key="cart"
              role="dialog"
              aria-modal="true"
              aria-labelledby="cart-title"
              initial={reduce ? { opacity: 0 } : { x: "105%" }}
              animate={reduce ? { opacity: 1 } : { x: 0 }}
              exit={reduce ? { opacity: 0 } : { x: "105%" }}
              transition={{ type: "spring", stiffness: 260, damping: 32 }}
              className="fixed bottom-3 right-3 top-3 z-[70] flex w-[min(400px,calc(100%-24px))] flex-col rounded-3xl bg-white/75 shadow-[0_10px_40px_-12px_rgba(60,40,140,0.3),inset_0_1px_0_rgba(255,255,255,0.9)] ring-1 ring-white/70 backdrop-blur-2xl backdrop-saturate-150"
            >
              <div className="flex items-center justify-between px-6 pb-4 pt-5">
                <h2 id="cart-title" className="text-lg font-semibold">
                  Your cart
                </h2>
                <button
                  ref={closeCartRef}
                  type="button"
                  onClick={() => setIsCartOpen(false)}
                  aria-label="Close cart"
                  className="flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-[#7c5cff]"
                >
                  <FiX aria-hidden className="text-lg" />
                </button>
              </div>
              <div className="mx-6 h-px bg-black/5" />
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7c5cff]/15 to-[#2ee8c0]/20 text-2xl text-[#7c5cff]">
                  <FiShoppingBag aria-hidden />
                </span>
                <div>
                  <p className="font-semibold text-zinc-900">Your cart is empty</p>
                  <p className="mt-1 text-sm text-zinc-500">Courses you add will show up here.</p>
                </div>
                <Link
                  href="/courses"
                  onClick={() => setIsCartOpen(false)}
                  className="mt-2 inline-flex h-11 items-center gap-1.5 rounded-xl bg-[#1e1e1e] px-5 text-sm font-semibold text-white transition-colors hover:bg-black"
                >
                  Browse courses <FiArrowRight aria-hidden />
                </Link>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
