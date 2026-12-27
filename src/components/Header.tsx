import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';

const links = [
  { label: 'Home', href: '#home' },
  { label: 'Features', href: '#features' },
  { label: 'Process', href: '#process' },
  { label: 'Pricing', href: '#pricing' },
  { label: "What's Included", href: '#services' },
  { label: 'Results', href: '#testimonials' },
  { label: 'Get Started', href: '#contact' }
];

const Header = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-700 ${
      scrolled || open
        ? 'bg-black/95 backdrop-blur-xl border-b border-white/10 shadow-2xl shadow-black/50' 
        : 'bg-transparent'
    }`}>
      <div className="max-w-8xl mx-auto px-5 py-4 md:px-8 md:py-6">
        <div className="flex items-center justify-between gap-4">
          {/* Logo */}
          <div className="flex items-center space-x-3 md:space-x-4 group">
            <div className="w-10 h-10 bg-white flex items-center justify-center flex-shrink-0 transform transition-all duration-500 group-hover:scale-110 group-hover:rotate-12 shadow-lg shadow-black/30">
              <span className="text-black font-bold text-xl">Q</span>
            </div>
            <span className="text-white font-light text-xl md:text-2xl tracking-wide transition-all duration-300 group-hover:tracking-wider">
              QuantumAutomize
            </span>
          </div>

          {/* Navigation for wide screens */}
          <nav className="hidden xl:flex items-center gap-6 2xl:gap-12">
            {links.map((link) => (
              <a 
                key={link.href}
                href={link.href} 
                className="text-white/80 hover:text-white transition-all duration-500 font-light tracking-wide whitespace-nowrap relative group"
              >
                {link.label}
                <span className="absolute -bottom-2 left-0 w-0 h-px bg-white transition-all duration-500 group-hover:w-full"></span>
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            {/* CTA Button. On phones it sits inside the menu. */}
            <a href="#enquiry" onClick={() => setOpen(false)} className="hidden sm:inline-block whitespace-nowrap bg-white text-black px-6 2xl:px-8 py-3 font-medium hover:bg-white/90 transition-all duration-500 transform hover:scale-105 hover:shadow-2xl hover:shadow-white/20 focus:outline-none focus:ring-4 focus:ring-white/20">
              🔥 Secure Your Slot
            </a>

            {/* Menu button for phones and tablets */}
            <button
              type="button"
              onClick={() => setOpen(!open)}
              aria-expanded={open}
              aria-controls="phone-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
              className="xl:hidden w-12 h-12 flex items-center justify-center flex-shrink-0 border border-white/20 text-white hover:border-white/50 transition-all duration-300"
            >
              {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {open && (
        <nav id="phone-menu" className="xl:hidden border-t border-white/10 px-5 md:px-8 pb-6 max-h-[calc(100vh-5rem)] overflow-y-auto">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="block py-4 text-lg text-white/80 hover:text-white font-light tracking-wide border-b border-white/10"
            >
              {link.label}
            </a>
          ))}
          <a href="#enquiry" onClick={() => setOpen(false)} className="sm:hidden block mt-6 bg-white text-black text-center px-6 py-4 font-medium">
            🔥 Secure Your Slot
          </a>
        </nav>
      )}
    </header>
  );
};

export default Header;
