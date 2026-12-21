"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const NAV_ITEMS = [
  { href: "/", label: "Overview", adminOnly: false },
  { href: "/problem", label: "Problem", adminOnly: false },
  { href: "/architecture", label: "Architecture", adminOnly: false },
  { href: "/evaluation", label: "Evaluation", adminOnly: false },
  { href: "/notes", label: "Notes", adminOnly: false },
  { href: "/tracker", label: "Tracker", adminOnly: true },
  { href: "/research-questions", label: "Research Qs", adminOnly: true },
];

export function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const isDemoActive = pathname === "/demo";

  return (
    <header className={`site-nav${scrolled ? " scrolled" : ""}`}>
      <div className="nav-inner">
        {/* BRAND */}
        <Link className="nav-brand" href="/" onClick={() => setMenuOpen(false)}>
          <span className="nav-logo" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="5" r="2.2" fill="currentColor" />
              <circle cx="5.5" cy="17.5" r="2.2" fill="currentColor" />
              <circle cx="18.5" cy="17.5" r="2.2" fill="currentColor" />
              <circle cx="12" cy="13" r="2.6" fill="#FFFFFF" stroke="currentColor" strokeWidth="1.8" />
              <path
                d="M12 7.2V10.4M9.8 14.3L7.2 16M14.2 14.3L16.8 16"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="nav-brand-text">
            <span className="nav-title">Simulation Copilot</span>
            <span className="nav-subtitle">BIfAM · HSBI</span>
          </span>
        </Link>

        {/* DESKTOP CENTER LINKS */}
        <nav aria-label="Primary Navigation" className="nav-center">
          <ul className="nav-links">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`nav-link${isActive ? " active" : ""}`}
                    aria-current={isActive ? "page" : undefined}
                  >
                    {item.label}
                    {item.adminOnly && (
                      <span className="nav-lock-icon" title="Admin Only" aria-label="Admin Only">
                        🔒
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* RIGHT ACTIONS */}
        <div className="nav-actions">
          <Link
            href="/demo"
            className={`nav-cta${isDemoActive ? " active" : ""}`}
            aria-current={isDemoActive ? "page" : undefined}
            onClick={() => setMenuOpen(false)}
          >
            <span className="nav-cta-dot" aria-hidden="true"></span>
            <span>Live Demo</span>
            <span className="nav-cta-arrow" aria-hidden="true">→</span>
          </Link>

          <button
            type="button"
            className="nav-toggle"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* MOBILE DRAWER */}
      {menuOpen && (
        <div id="mobile-nav-drawer" className="nav-mobile-drawer">
          <ul className="nav-mobile-list">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`nav-mobile-link${isActive ? " active" : ""}`}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => setMenuOpen(false)}
                  >
                    <span>
                      {item.label}
                      {item.adminOnly ? " 🔒" : ""}
                    </span>
                    {isActive && <span className="nav-mobile-badge">Current</span>}
                  </Link>
                </li>
              );
            })}
            <li className="nav-mobile-cta-wrap">
              <Link
                href="/demo"
                className={`nav-mobile-cta${isDemoActive ? " active" : ""}`}
                onClick={() => setMenuOpen(false)}
              >
                <span className="nav-cta-dot" aria-hidden="true"></span>
                <span>Open Live Demo &amp; Copilot Chat</span>
                <span>→</span>
              </Link>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
