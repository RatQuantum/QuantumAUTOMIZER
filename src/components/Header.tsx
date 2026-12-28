import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

const links = [
  { label: 'The 72 hours', href: '#top' },
  { label: 'The assistant', href: '#assistant' },
  { label: 'What you get', href: '#included' },
  { label: 'Plans', href: '#plans' },
  { label: 'Questions', href: '#questions' },
];

export const Logo = () => (
  <svg viewBox="0 0 40 40" aria-hidden="true">
    <path d="M0 0h40v40H0z" fill="#ffc93c" /><circle cx="20" cy="17" r="10" fill="#fff7dd" />
    <path d="M6 20h28v20H6z" fill="#14233b" /><path d="M23 27h7v13h-7z" fill="#ffc93c" /><path d="M10 27h10v7H10z" fill="#bfe6f8" />
    <path d="M4 14h8v7a4 4 0 0 1-8 0zM20 14h8v7a4 4 0 0 1-8 0z" fill="#d4301f" /><path d="M12 14h8v7a4 4 0 0 1-8 0zM28 14h8v7a4 4 0 0 1-8 0z" fill="#fff" />
  </svg>
);

const Header = () => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="header">
      <a className="logo" href="#top" onClick={() => setOpen(false)}><Logo />QuantumAutomize</a>
      <nav id="menu" data-open={open || undefined} aria-label="Main">
        {links.map((link) => <a key={link.href} href={link.href} onClick={() => setOpen(false)}>{link.label}</a>)}
      </nav>
      <a className="button small" href="#start" onClick={() => setOpen(false)}>Start</a>
      <button type="button" className="menu" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
        {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
      </button>
    </header>
  );
};

export default Header;
