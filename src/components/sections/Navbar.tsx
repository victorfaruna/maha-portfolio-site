"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ArrowRight, ChevronRight, Menu, X } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import styles from "./navbar.module.css";

type NavLink = { name: string; href: string };
const navLinks: NavLink[] = [
  { name: "Home", href: "/" },
  { name: "About", href: "/about" },
  { name: "AI Solutions", href: "/ai-solutions" },
  { name: "In Action", href: "/in-action" },
  { name: "Research & Publications", href: "/research" },
  { name: "Speaking & Media", href: "/speaking" },
  { name: "Awards & Fellowships", href: "/awards" },
  { name: "Work With Me", href: "/work" },
];

interface NavbarProps {
  solid?: boolean;
  noBorder?: boolean;
  mobileMenuFont?: "serif" | "sans";
}

export function Navbar({ solid = false, noBorder = false, mobileMenuFont = "sans" }: NavbarProps = {}) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const menuId = useId();
  const menuRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const desktop = window.matchMedia("(min-width: 1280px)");
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) menuRef.current?.close();
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, [mobileMenuOpen]);

  const isSolid = solid || scrolled;
  const desktopLinkClass = cn(
    "whitespace-nowrap text-sm font-semibold tracking-wide transition-colors flex items-center gap-1",
    isSolid ? "text-foreground hover:text-accent" : "text-white hover:text-white/80"
  );
  const desktopLinkStyle = { textShadow: isSolid ? "none" : "0px 1px 3px rgba(0,0,0,0.6)" };
  const mobileLinkClass = cn(
    styles.mobileLink,
    mobileMenuFont === "sans" ? "font-sans" : "font-serif"
  );
  const closeMobileMenu = () => menuRef.current?.close();

  function openMobileMenu() {
    const menu = menuRef.current;
    if (!menu || menu.open) return;
    menu.showModal();
    setMobileMenuOpen(true);
  }

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        isSolid
          ? `bg-background ${(!noBorder || scrolled) ? "border-b border-border shadow-sm" : ""} py-2`
          : "bg-gradient-to-b from-black/80 via-black/40 to-transparent py-2"
      )}
    >
      <div className="w-full px-2 sm:px-6 md:px-12 lg:px-20 flex items-center justify-between">
        {/* Logo */}
        <div className="flex flex-col items-start">
          <Link href="/" className="flex items-center group relative w-48 h-24 sm:w-64 sm:h-32 md:w-80 md:h-40 lg:w-96 lg:h-48 xl:w-72 2xl:w-96 transition-transform duration-300 hover:scale-105 -ml-2 sm:-ml-4 md:-ml-8 lg:-ml-12 xl:-ml-16 -mt-4 sm:-mt-6 md:-mt-8">
            <Image
              src="/images/logo.png"
              alt="Maha Jouini Logo"
              fill
              className="object-contain object-left origin-left scale-[0.85] lg:scale-100"
              priority
            />
          </Link>
        </div>

        {/* Desktop Nav */}
        <nav aria-label="Main navigation" className="hidden xl:flex items-center gap-3.5 2xl:gap-6">
          {navLinks.map(link => (
            <Link key={link.name} href={link.href} className={desktopLinkClass} style={desktopLinkStyle}>{link.name}</Link>
          ))}
        </nav>

        {/* Mobile Toggle */}
        <div className="flex xl:hidden justify-end items-center mr-2 -mt-6 sm:-mt-8">
          <button
            type="button"
            className={cn(styles.menuTrigger, isSolid ? styles.solidTrigger : styles.transparentTrigger)}
            onClick={openMobileMenu}
            aria-label="Open menu"
            aria-haspopup="dialog"
            aria-controls={menuId}
            aria-expanded={mobileMenuOpen}
          >
            <Menu size={22} aria-hidden="true" strokeWidth={1.75} />
          </button>
        </div>
      </div>

      <dialog
        ref={menuRef}
        id={menuId}
        aria-label="Site menu"
        className={styles.mobileDrawer}
        onClose={() => setMobileMenuOpen(false)}
        onClick={event => { if (event.target === event.currentTarget) closeMobileMenu(); }}
      >
        <div className={styles.drawerContent}>
          <div className={styles.drawerHeader}>
            <span className={styles.drawerBrand}>Maha Jouini</span>
            <button type="button" className={styles.closeButton} onClick={closeMobileMenu} aria-label="Close menu">
              <X size={22} aria-hidden="true" strokeWidth={1.75} />
            </button>
          </div>
          <nav aria-label="Mobile navigation" className={styles.mobileNavigation}>
            {navLinks.map(link => {
              const current = pathname === link.href ? "page"
                : link.href !== "/" && pathname.startsWith(link.href + "/") ? "location" : undefined;
              const work = link.href === "/work";
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeMobileMenu}
                  aria-current={current}
                  className={cn(mobileLinkClass, work && styles.workLink)}
                >
                  <span>{link.name}</span>
                  {work ? <ArrowRight size={18} aria-hidden="true" /> : <ChevronRight size={16} aria-hidden="true" />}
                </Link>
              );
            })}
          </nav>
        </div>
      </dialog>
    </header>
  );
}
