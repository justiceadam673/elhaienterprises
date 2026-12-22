"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { BrandMark } from "./BrandMark";
import { useCart } from "./cart";
import { ArrowIcon, CartIcon, CloseIcon, SearchIcon } from "./icons";

interface NavCategory {
  slug: string;
  name: string;
  description: string;
}

const NAV = [
  { href: "/products", label: "Shop" },
  { href: "/solutions", label: "Solutions" },
  { href: "/tools/solar-calculator", label: "Calculator" },
  { href: "/partners", label: "Partners" },
  { href: "/resources", label: "Resources" },
  { href: "/about", label: "About" },
];

export function SiteHeader({
  brandName,
  announcement,
  categories,
}: {
  brandName: string;
  announcement: string;
  categories: NavCategory[];
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { count, ready } = useCart();
  const pathname = usePathname();
  const router = useRouter();

  const [tucked, setTucked] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      // Slides away while reading down, comes back on the way up.
      if (Math.abs(y - last) > 6) {
        setTucked(y > last && y > 500);
        last = y;
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.classList.toggle("menu-locked", menuOpen);
  }, [menuOpen]);

  const close = () => {
    setMenuOpen(false);
    setSearchOpen(false);
  };

  function onSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = String(new FormData(e.currentTarget).get("q") || "").trim();
    close();
    router.push(q ? `/products?q=${encodeURIComponent(q)}` : "/products");
  }

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <>
      {announcement && (
        <div className="announcement">
          <span className="announcement-dot" />
          <span>{announcement}</span>
          <Link href="/products">
            Shop the range <ArrowIcon />
          </Link>
        </div>
      )}
      <header
        className={`site-header${pathname === "/" ? " is-over-hero" : ""}${scrolled ? " is-scrolled" : ""}${menuOpen ? " is-menu" : ""}${tucked && !menuOpen && !searchOpen ? " is-tucked" : ""}`}
      >
        <div className="nav-shell">
          <BrandMark name={brandName} />
          <nav id="primary-navigation" className={menuOpen ? "primary-nav is-open" : "primary-nav"} aria-label="Main navigation">
            {NAV.map((item) =>
              item.href === "/products" ? (
                <div className="nav-dropdown" key={item.href}>
                  <Link href={item.href} onClick={close} className={isActive(item.href) ? "is-active" : undefined}>
                    {item.label}
                  </Link>
                  <div className="nav-dropdown-panel">
                    {categories.map((c) => (
                      <Link key={c.slug} href={`/products/category/${c.slug}`} onClick={close}>
                        <strong>{c.name}</strong>
                        <small>{c.description}</small>
                      </Link>
                    ))}
                    <Link href="/products" onClick={close} className="nav-dropdown-all">
                      View all products <ArrowIcon />
                    </Link>
                  </div>
                </div>
              ) : (
                <Link key={item.href} href={item.href} onClick={close} className={isActive(item.href) ? "is-active" : undefined}>
                  {item.label}
                </Link>
              ),
            )}
            <Link className="nav-cta nav-cta-mobile" href="/quote" onClick={close}>
              Get a quote <ArrowIcon />
            </Link>
          </nav>
          <div className="nav-tools">
            <button type="button" className="nav-icon" aria-label="Search products" onClick={() => setSearchOpen((s) => !s)}>
              <SearchIcon />
            </button>
            <Link href="/cart" className="nav-icon nav-cart" aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`} onClick={close}>
              <CartIcon />
              {ready && count > 0 && <span className="cart-badge">{count > 99 ? "99+" : count}</span>}
            </Link>
            <Link className="nav-cta nav-cta-desktop" href="/quote">
              Get a quote <ArrowIcon />
            </Link>
            <button
              type="button"
              className={`menu-toggle${menuOpen ? " is-open" : ""}`}
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={menuOpen}
              aria-controls="primary-navigation"
              onClick={() => setMenuOpen((o) => !o)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
        {searchOpen && (
          <div className="search-bar">
            <form className="page-shell" onSubmit={onSearch} role="search">
              <SearchIcon />
              <input name="q" autoFocus placeholder="Search inverters, batteries, panels… e.g. 5kW 48V" aria-label="Search products" />
              <button type="submit" className="button button-primary button-small">Search</button>
              <button type="button" className="nav-icon" aria-label="Close search" onClick={() => setSearchOpen(false)}>
                <CloseIcon />
              </button>
            </form>
          </div>
        )}
      </header>
    </>
  );
}
