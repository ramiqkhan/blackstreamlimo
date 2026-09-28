import React, { useState, useEffect } from 'react';
import { Menu, X, Phone, Mail, Clock, ArrowRight } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import logoImg from '../../src/assets/logo.png';

const PHONE_DISPLAY = '+1 (331) 255-8135';
const PHONE_HREF = 'tel:+13312558135';
const EMAIL = 'info@blackstreamlimo.com';

const navLinks = [
  { label: 'About', href: '/#about' },
  { label: 'Occasions', href: '/#occasions' },
  { label: 'Our Fleet', href: '/fleet' },
  { label: 'Areas Served', href: '/#areas' },
  { label: 'Reviews', href: '/#reviews' },
];

// Page routes use the router (no reload); section anchors stay plain links so the browser scrolls to them
function NavItem({ href, children, ...props }) {
  return href.includes('#')
    ? <a href={href} {...props}>{children}</a>
    : <Link to={href} {...props}>{children}</Link>;
}

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    handleScroll();
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close the mobile menu on route change and lock page scroll while it is open
  useEffect(() => setMobileMenuOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileMenuOpen]);

  const isActive = (href) => !href.includes('#') && pathname === href;

  return (
    <header className="sticky top-0 z-50">
      {/* Top utility bar */}
      <div
        className={`hidden md:block bg-black border-b border-white/5 text-[11px] tracking-[0.15em] text-zinc-400 transition-all duration-300 overflow-hidden ${
          isScrolled ? 'max-h-0 opacity-0' : 'max-h-12 opacity-100'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 h-10 flex items-center justify-between">
          <span className="flex items-center gap-2 uppercase">
            <Clock size={12} className="text-[#cda250]" />
            24/7 Chauffeured Service · Chicago &amp; Suburbs
          </span>
          <div className="flex items-center gap-6">
            <a href={`mailto:${EMAIL}`} className="flex items-center gap-2 hover:text-[#cda250] transition-colors">
              <Mail size={12} className="text-[#cda250]" />
              {EMAIL}
            </a>
            <a href={PHONE_HREF} className="flex items-center gap-2 hover:text-[#cda250] transition-colors">
              <Phone size={12} className="text-[#cda250]" />
              {PHONE_DISPLAY}
            </a>
          </div>
        </div>
      </div>

      {/* Main bar */}
      <div
        className={`border-b transition-all duration-300 ${
          isScrolled
            ? 'bg-zinc-950/85 backdrop-blur-md border-[#cda250]/15 shadow-lg shadow-black/40'
            : 'bg-zinc-950 border-white/5'
        }`}
      >
        <div
          className={`max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-6 transition-all duration-300 ${
            isScrolled ? 'h-16' : 'h-20'
          }`}
        >
          {/* Brand */}
          <Link to="/" className="flex items-center gap-3 shrink-0 group" aria-label="Blackstream Limo home">
            <img
              src={logoImg}
              alt=""
              className={`rounded-sm object-cover transition-all duration-300 ${isScrolled ? 'w-10 h-10' : 'w-12 h-12'}`}
            />
            <span className="flex flex-col leading-none">
              <span className="font-sans text-lg sm:text-xl font-semibold tracking-[0.25em] text-white">
                BLACK<span className="text-[#cda250] font-light">STREAM</span>
              </span>
              <span className="mt-1.5 text-[9px] uppercase tracking-[0.45em] text-zinc-500 group-hover:text-zinc-400 transition-colors">
                Limousine Service
              </span>
            </span>
          </Link>

          {/* Desktop links */}
          <nav className="hidden lg:flex items-center gap-8" aria-label="Primary">
            {navLinks.map((link) => (
              <NavItem
                key={link.label}
                href={link.href}
                className={`relative py-2 text-[11px] font-semibold uppercase tracking-[0.2em] transition-colors duration-200 whitespace-nowrap
                  after:absolute after:left-0 after:-bottom-0.5 after:h-px after:bg-[#cda250] after:transition-all after:duration-300
                  ${isActive(link.href)
                    ? 'text-[#cda250] after:w-full'
                    : 'text-zinc-300 hover:text-white after:w-0 hover:after:w-full'}`}
              >
                {link.label}
              </NavItem>
            ))}
          </nav>

          {/* Desktop actions */}
          <div className="hidden lg:flex items-center gap-5 shrink-0">
            <a
              href={PHONE_HREF}
              className="xl:hidden p-2.5 border border-white/10 rounded-sm text-[#cda250] hover:border-[#cda250]/60 transition-colors"
              aria-label={`Call ${PHONE_DISPLAY}`}
            >
              <Phone size={15} />
            </a>
            <Link
              to="/book"
              className="group/cta inline-flex items-center gap-2 px-6 py-3 bg-[#cda250] text-zinc-950 text-[11px] font-bold uppercase tracking-[0.2em] rounded-sm hover:bg-[#d9b366] transition-colors shadow-lg shadow-[#cda250]/10"
            >
              Book Now
              <ArrowRight size={14} className="transition-transform group-hover/cta:translate-x-0.5" />
            </Link>
          </div>

          {/* Mobile actions */}
          <div className="flex lg:hidden items-center gap-2">
            <a
              href={PHONE_HREF}
              className="p-2.5 text-[#cda250]"
              aria-label={`Call ${PHONE_DISPLAY}`}
            >
              <Phone size={18} />
            </a>
            <button
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="p-2.5 text-white"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        className={`lg:hidden fixed inset-x-0 bottom-0 bg-zinc-950 transition-all duration-300 ${
          isScrolled ? 'top-16' : 'top-20 md:top-[7.5rem]'
        } ${mobileMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'}`}
      >
        <nav className="h-full overflow-y-auto px-6 py-8 flex flex-col" aria-label="Mobile">
          {navLinks.map((link) => (
            <NavItem
              key={link.label}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center justify-between py-4 border-b border-white/5 font-serif text-2xl font-light tracking-wide transition-colors ${
                isActive(link.href) ? 'text-[#cda250]' : 'text-white hover:text-[#cda250]'
              }`}
            >
              {link.label}
              <ArrowRight size={16} className="text-zinc-600" />
            </NavItem>
          ))}

          <div className="mt-auto pt-10 space-y-4">
            <Link
              to="/book"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-center py-4 bg-[#cda250] text-zinc-950 text-xs font-bold uppercase tracking-[0.25em] rounded-sm"
            >
              Book Now
            </Link>
            <a
              href={PHONE_HREF}
              className="flex items-center justify-center gap-2 py-4 border border-white/10 text-zinc-300 text-xs font-semibold uppercase tracking-[0.2em] rounded-sm"
            >
              <Phone size={14} className="text-[#cda250]" />
              {PHONE_DISPLAY}
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
}
