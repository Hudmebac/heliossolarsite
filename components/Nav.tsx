"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { focusables, trapTab } from "@/lib/focus-trap";
import ThemeSwitcher from "./ThemeSwitcher";

type NavLink = { href: string; label: string; icon?: string };

const LINKS: NavLink[] = [
  { href: "/#ethos", label: "Ethos" },
  { href: "/#method", label: "Method" },
  { href: "/roof-designer/", label: "Roof designer" },
  { href: "/solar-calculator/", label: "Calculator" },
  { href: "/ecosystem/", label: "Ecosystem" },
  { href: "/library/", label: "Library" },
];

const QUOTE_LINK: NavLink = { href: "/quote-checker/", label: "Check a quote" };
// The heart with solar rays sits beside the quote check so support for the work
// is one click away rather than buried in the footer. The label appears once
// there is room for it; below that the image carries the link on its own.
const SUPPORT_LINK: NavLink = {
  href: "/support/",
  label: "Support Helios",
  icon: "/brand/support-heart.svg",
};

export default function Nav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement | null>(null);
  const toggleRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLElement | null>(null);

  const isCurrent = (href: string) =>
    !href.includes("#") && (pathname === href || pathname.startsWith(href));

  // Opening the menu moves focus onto its first link; Tab cycles inside the
  // header and Escape returns focus to the toggle that opened it.
  useEffect(() => {
    if (!open) return;
    const frame = window.requestAnimationFrame(() => focusables(menuRef.current)[0]?.focus());
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        toggleRef.current?.focus();
        return;
      }
      trapTab(event, headerRef.current);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // A menu left open across a page change would hold focus in a hidden panel.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-50 border-b border-helios-dark/10 bg-helios-slate/85 backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4">
        <a href="/" className="-my-2 flex min-h-[44px] items-center gap-2.5 py-2">
          <img
            src="/brand/helios-mark.png"
            alt=""
            width={32}
            height={32}
            className="h-8 w-8 shrink-0"
          />
          <span className="text-sm font-semibold uppercase tracking-eyebrow">Helios</span>
        </a>

        <div className="flex items-center gap-2 sm:gap-3">
          <nav aria-label="Primary" className="hidden items-center gap-4 text-sm lg:flex lg:gap-5">
            {LINKS.map((link) => {
              const current = isCurrent(link.href);
              return (
                <a
                  key={link.href}
                  href={link.href}
                  aria-current={current ? "page" : undefined}
                  className={`link-underline hover:text-helios-dark ${
                    current ? "text-helios-dark after:w-full" : "text-helios-dark/70"
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
            <a
              href={QUOTE_LINK.href}
              aria-current={isCurrent(QUOTE_LINK.href) ? "page" : undefined}
              className={`inline-flex items-center rounded-full border px-4 py-1.5 transition hover:border-helios-gold hover:text-helios-dark ${
                isCurrent(QUOTE_LINK.href)
                  ? "border-helios-gold bg-helios-gold/10 text-helios-dark"
                  : "border-helios-dark/15 text-helios-dark/70"
              }`}
            >
              {QUOTE_LINK.label}
            </a>
            <a
              href={SUPPORT_LINK.href}
              aria-current={isCurrent(SUPPORT_LINK.href) ? "page" : undefined}
              aria-label={SUPPORT_LINK.label}
              title={SUPPORT_LINK.label}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 transition hover:border-helios-gold hover:text-helios-dark ${
                isCurrent(SUPPORT_LINK.href)
                  ? "border-helios-gold bg-helios-gold/10 text-helios-dark"
                  : "border-helios-dark/15 text-helios-dark/70"
              }`}
            >
              <img
                src={SUPPORT_LINK.icon}
                alt=""
                aria-hidden="true"
                width={20}
                height={20}
                className="h-5 w-5"
              />
              <span className="hidden xl:inline">Support</span>
            </a>
          </nav>

          <ThemeSwitcher />

          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen((current) => !current)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="grid h-11 w-11 place-items-center border border-helios-dark/20 lg:hidden"
          >
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
            <span aria-hidden className="flex h-4 w-5 flex-col justify-between">
              <span className="h-px w-5 bg-helios-dark" />
              <span className="h-px w-5 bg-helios-dark" />
              <span className="h-px w-5 bg-helios-dark" />
            </span>
          </button>
        </div>
      </div>

      {open && (
        <nav
          ref={menuRef}
          id="mobile-menu"
          aria-label="Primary mobile"
          className="border-t border-helios-dark/10 bg-helios-slate px-4 pb-4 lg:hidden"
        >
          <ul className="divide-y divide-helios-dark/10">
            {[...LINKS, QUOTE_LINK, SUPPORT_LINK].map((link) => {
              const current = isCurrent(link.href);
              return (
                <li key={`${link.href}-${link.label}`}>
                  <a
                    href={link.href}
                    onClick={() => setOpen(false)}
                    aria-current={current ? "page" : undefined}
                    className={`flex min-h-[52px] items-center justify-between gap-3 text-base ${
                      current ? "text-helios-dark" : "text-helios-dark/80"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      {link.icon ? (
                        <img
                          src={link.icon}
                          alt=""
                          aria-hidden="true"
                          width={20}
                          height={20}
                          className="h-5 w-5"
                        />
                      ) : null}
                      {link.label}
                    </span>
                    {current && (
                      <span aria-hidden className="text-xs text-helios-gold">
                        current
                      </span>
                    )}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}
