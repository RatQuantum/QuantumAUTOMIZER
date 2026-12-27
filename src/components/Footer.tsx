import { Mail, Phone, MessageCircle, ArrowUp } from 'lucide-react';
import { EMAIL, PHONE, emailLink, phoneLink, whatsappLink } from '../contact';

const whatsapp = whatsappLink("Hi QuantumAutomize, I have a question.");

// Only links that lead somewhere. Add a page here once it exists.
const sections = [
  {
    title: 'Explore',
    links: [
      { label: 'Features', href: '#features' },
      { label: 'Process', href: '#process' },
      { label: 'Pricing', href: '#pricing' },
      { label: "What's Included", href: '#services' },
      { label: 'Results', href: '#testimonials' }
    ]
  },
  {
    title: 'Contact',
    links: [
      { label: 'Get Started', href: '#enquiry' },
      { label: 'WhatsApp', href: whatsapp },
      { label: EMAIL, href: emailLink() },
      { label: PHONE, href: phoneLink }
    ]
  },
  {
    title: 'Legal',
    links: [{ label: 'Privacy & Cookies', href: '/privacy.html' }]
  }
];

const Footer = () => {
  return (
    <footer className="bg-black text-white border-t border-white/10 relative overflow-hidden">
      {/* Subtle Background Effects */}
      <div className="absolute inset-0">
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-white/2 rounded-full blur-3xl"></div>
      </div>

      <div className="max-w-8xl mx-auto px-5 md:px-8 py-20 relative z-10">
        <div className="grid lg:grid-cols-4 gap-16 lg:gap-8 xl:gap-16">
          {/* Enhanced Company Info */}
          <div className="lg:col-span-1">
            <div className="flex items-center space-x-4 mb-8 group">
              <div className="w-10 h-10 bg-white flex items-center justify-center flex-shrink-0 transform transition-all duration-500 group-hover:scale-110 group-hover:rotate-12 shadow-lg shadow-black/30 rounded-sm">
                <span className="text-black font-bold text-xl">Q</span>
              </div>
              <span className="text-white font-light text-2xl tracking-wide transition-all duration-300 group-hover:tracking-wider">QuantumAutomize</span>
            </div>
            <p className="text-white/70 mb-10 leading-relaxed font-light">
              QuantumAutomize helps businesses leverage cutting-edge AI technology to automate processes, enhance productivity, and drive innovation.
            </p>
            
            {/* Enhanced Social Links */}
            <div className="flex space-x-4">
              {[
                { icon: MessageCircle, label: 'WhatsApp', href: whatsapp },
                { icon: Mail, label: 'Email', href: emailLink() },
                { icon: Phone, label: 'Phone', href: phoneLink }
              ].map((item) => (
                <a 
                  key={item.label}
                  href={item.href}
                  aria-label={item.label}
                  className="w-12 h-12 border border-white/20 rounded-full flex items-center justify-center hover:border-white/50 hover:bg-white/5 transition-all duration-500 transform hover:scale-110 hover:shadow-lg hover:shadow-white/10 backdrop-blur-sm"
                >
                  <item.icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Enhanced Navigation Sections */}
          {sections.map((section) => (
            <div key={section.title}>
              <h3 className="text-lg font-light mb-8 text-white tracking-wide">{section.title}</h3>
              <ul className="space-y-5">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <a 
                      href={link.href}
                      className="text-white/70 hover:text-white transition-all duration-300 font-light tracking-wide relative group"
                    >
                      {link.label}
                      <span className="absolute -bottom-1 left-0 w-0 h-px bg-white transition-all duration-300 group-hover:w-full"></span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Enhanced Bottom Bar */}
        <div className="border-t border-white/10 mt-20 pt-10 flex flex-col md:flex-row justify-between items-center">
          <p className="text-white/60 text-sm font-light tracking-wide">© 2025 QuantumAutomize. All rights reserved.</p>
          
          <button 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="mt-6 md:mt-0 flex items-center space-x-3 text-white/70 hover:text-white transition-all duration-500 group"
          >
            <span className="text-sm font-light tracking-wide">Back to top</span>
            <div className="w-8 h-8 border border-white/30 rounded-full flex items-center justify-center group-hover:border-white group-hover:bg-white/5 transition-all duration-500 transform group-hover:scale-110">
              <ArrowUp className="w-4 h-4" />
            </div>
          </button>
        </div>

        {/* Signature Elements */}
        <div className="text-center mt-16">
          <div className="flex justify-center items-center space-x-4 md:space-x-8 text-white/30 text-xs font-light tracking-[0.3em]">
            <span>CRAFTED</span>
            <div className="w-1 h-1 bg-white/30 rounded-full"></div>
            <span>WITH</span>
            <div className="w-1 h-1 bg-white/30 rounded-full"></div>
            <span>PRECISION</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
