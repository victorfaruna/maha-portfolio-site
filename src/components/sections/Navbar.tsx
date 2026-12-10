"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ChevronDown } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";

type NavLink = { name: string; href: string };
type NavItem = NavLink & { children?: readonly NavLink[] };

const navLinks: NavItem[] = [
  { name: "Home", href: "/" },
  { name: "About", href: "/about" },
  {
    name: "AI Solutions",
    href: "/ai-solutions",
    children: [
      { name: "Overview", href: "/ai-solutions" },
      { name: "In Action", href: "/ai-solutions#in-action" },
    ],
  },
  { name: "Research & Publications", href: "/research" },
  { name: "Speaking & Media", href: "/speaking" },
  { name: "Awards & Fellowships", href: "/awards" },
  { name: "Work With Me", href: "/work" },
];

function NavDropdown({ name, links, className, style, mobileFontClass, onChoose }: {
  name: string;
  links: readonly NavLink[];
  className: string;
  style?: CSSProperties;
  mobileFontClass?: string;
  onChoose?: () => void;
}) {
  const menuId = useId();
  const container = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (!expanded) return;
    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Node && !container.current?.contains(event.target)) setExpanded(false);
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [expanded]);

  return (
    <div
      ref={container}
      className={onChoose ? "w-full" : "relative"}
      onKeyDown={event => {
        if (event.key !== "Escape" || !expanded) return;
        event.stopPropagation();
        setExpanded(false);
        toggle.current?.focus();
      }}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setExpanded(false);
      }}
    >
      <button
        ref={toggle}
        type="button"
        className={className}
        style={style}
        aria-expanded={expanded}
        aria-controls={menuId}
        onClick={() => setExpanded(open => !open)}
      >
        {name}
        <ChevronDown aria-hidden="true" className={cn("shrink-0 transition-transform", onChoose ? "size-5" : "size-3", expanded && "rotate-180")} />
      </button>
      <ul
        id={menuId}
        hidden={!expanded}
        className={onChoose
          ? "mt-1 border-l border-border pl-3"
          : "absolute left-0 top-full mt-3 min-w-40 rounded-lg border border-border bg-background py-1 shadow-lg"}
      >
        {links.map(link => (
          <li key={link.href}>
            <Link
              href={link.href}
              className={cn(
                "flex min-h-11 items-center whitespace-nowrap px-4 text-foreground transition-colors hover:bg-muted focus-visible:bg-muted",
                onChoose ? "text-base" : "text-sm font-semibold",
                mobileFontClass
              )}
              onClick={() => {
                setExpanded(false);
                onChoose?.();
              }}
            >
              {link.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

interface NavbarProps {
  solid?: boolean;
  noBorder?: boolean;
  mobileMenuFont?: "serif" | "sans";
}

export function Navbar({ solid = false, noBorder = false, mobileMenuFont = "sans" }: NavbarProps = {}) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isSolid = solid || scrolled;
  const desktopLinkClass = cn(
    "text-sm font-semibold tracking-wide transition-colors flex items-center gap-1",
    isSolid ? "text-foreground hover:text-accent" : "text-white hover:text-white/80"
  );
  const desktopLinkStyle = { textShadow: isSolid ? "none" : "0px 1px 3px rgba(0,0,0,0.6)" };
  const mobileFontClass = mobileMenuFont === "sans" ? "font-sans" : "font-serif";
  const mobileLinkClass = cn(
    "w-full text-left text-2xl text-foreground hover:text-accent transition-colors flex items-center justify-between gap-2 py-4 border-b border-border/50",
    mobileFontClass
  );
  const closeMobileMenu = () => setMobileMenuOpen(false);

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
          <Link href="/" className="flex items-center group relative w-48 h-24 sm:w-64 sm:h-32 md:w-80 md:h-40 lg:w-96 lg:h-48 transition-transform duration-300 hover:scale-105 -ml-2 sm:-ml-4 md:-ml-8 lg:-ml-12 xl:-ml-16 -mt-4 sm:-mt-6 md:-mt-8">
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
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-6">
          {navLinks.map(link => link.children ? (
            <NavDropdown key={link.name} name={link.name} links={link.children} className={desktopLinkClass} style={desktopLinkStyle} />
          ) : (
            <Link key={link.name} href={link.href} className={desktopLinkClass} style={desktopLinkStyle}>{link.name}</Link>
          ))}
        </nav>

        {/* Mobile Toggle */}
        <div className="flex lg:hidden justify-end items-center mr-2 -mt-10 sm:-mt-8">
          <button
            className={cn("p-2 transition-colors", isSolid ? "text-foreground" : "text-white")}
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="w-6 h-6 sm:w-7 sm:h-7" style={{ filter: isSolid ? "none" : "drop-shadow(0px 2px 4px rgba(0,0,0,0.5))" }} />
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-40 backdrop-blur-sm"
              onClick={closeMobileMenu}
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 right-0 w-[80vw] max-w-sm bg-background z-50 flex flex-col pt-24 px-8 pb-6 overflow-y-auto border-l border-border shadow-2xl"
            >
              <button
                className="absolute top-6 right-6 text-foreground hover:text-accent transition-colors p-2"
                onClick={closeMobileMenu}
                aria-label="Close menu"
              >
                <X className="w-7 h-7" />
              </button>
              <nav aria-label="Mobile navigation" className="flex flex-col gap-2 mt-8 w-full items-start">
                {navLinks.map(link => link.children ? (
                  <NavDropdown key={link.name} name={link.name} links={link.children} className={mobileLinkClass} mobileFontClass={mobileFontClass} onChoose={closeMobileMenu} />
                ) : (
                  <Link key={link.name} href={link.href} onClick={closeMobileMenu} className={mobileLinkClass}>{link.name}</Link>
                ))}
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
