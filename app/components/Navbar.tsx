"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { FiArrowRight, FiShoppingBag, FiX } from "react-icons/fi";
import CardNav, { type CardNavItem } from "./CardNav";

const CART_COUNT = 0;

/**
 * Site navigation built on CardNav: a fixed-size glass bar whose menu opens
 * into tinted cards. Pass `overlay` when the page's first section should run
 * underneath the bar (that section must leave about 72px at the top).
 */
export function Navbar({ overlay = false }: { overlay?: boolean }) {
  const reduce = useReducedMotion();
  const { status } = useSession();
  const authed = status === "authenticated";
  const [isCartOpen, setIsCartOpen] = useState(false);
  const closeCartRef = useRef<HTMLButtonElement>(null);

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

  const items: CardNavItem[] = [
    {
      label: "Courses",
      description: "Hands-on courses in programming, design, data and marketing.",
      links: [
        { label: "All courses", href: "/courses" },
        { label: "Programming", href: "/courses?category=Programming" },
        { label: "Design", href: "/courses?category=Design" },
        { label: "Data Science", href: "/courses?category=Data%20Science" },
      ],
    },
    {
      label: "Koda",
      description: "Join the team, or get answers to common questions.",
      links: [
        { label: "Careers", href: "/careers" },
        { label: "FAQ's", href: "/faq" },
        { label: "Contact", href: "/contact" },
      ],
    },
    {
      label: "Account",
      description: authed ? "Your profile, cart and session." : "Sign in to manage your profile and cart.",
      links: authed
        ? [{ label: "Profile", href: "/profile" }, { label: `Cart (${CART_COUNT})` }, { label: "Log out" }]
        : [{ label: "Login", href: "/login" }, { label: "Create account", href: "/signup" }, { label: `Cart (${CART_COUNT})` }],
    },
  ];

  return (
    <>
      <div className="relative z-[51] bg-gradient-to-r from-[#7c5cff] via-[#6a6bff] to-[#03a5fc] px-4 py-2 text-center text-[13px] text-white sm:text-sm">
        Get a free starter guide when you sign up for any of our{" "}
        <Link href="/courses" className="font-semibold underline decoration-white/50 underline-offset-2 hover:decoration-white">
          courses
        </Link>
        .
      </div>

      <div className={`sticky top-0 z-50 w-full px-3 pt-3 sm:px-5 ${overlay ? "-mb-[72px]" : "pb-2"}`}>
        <CardNav
          logo={
            // kodalogo.svg is a square canvas; crop to the wordmark band.
            <span className="relative block h-[30px] w-[108px] overflow-hidden">
              <Image
                src="/kodalogo.svg"
                alt=""
                width={112}
                height={112}
                loading="eager"
                style={{ position: "absolute", left: -2, top: -34, width: 112, height: 112, maxWidth: "none" }}
              />
            </span>
          }
          logoAlt="Koda home"
          logoHref="/"
          items={items}
          cta={authed ? { label: "Browse courses", href: "/courses" } : { label: "Sign up", href: "/signup" }}
          actions={
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label={`Cart, ${CART_COUNT} items`}
              className="relative flex h-11 w-11 items-center justify-center rounded-[10px] text-zinc-800 transition-colors hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-[#7c5cff]"
            >
              <FiShoppingBag aria-hidden className="text-[19px]" />
              <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gradient-to-br from-[#7c5cff] to-[#03a5fc] px-1 text-[10px] font-semibold text-white ring-2 ring-white">
                {CART_COUNT}
              </span>
            </button>
          }
          theme="light"
          surface="glass"
          accentColor="#7c5cff"
          cardEffect="rise"
          openOn="click"
          maxWidth={880}
          linkComponent={Link}
          style={{ "--cn-logo": "30px" } as React.CSSProperties}
          onLinkClick={(link) => {
            if (link.label.startsWith("Cart")) setIsCartOpen(true);
            if (link.label === "Log out") signOut({ callbackUrl: "/" });
          }}
        />
      </div>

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
    </>
  );
}
