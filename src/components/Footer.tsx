import { EMAIL, PHONE, emailLink, phoneLink, whatsappLink } from '../contact';
import { Logo } from './Header';

const Footer = () => (
  <footer className="footer">
    <div>
      <a className="logo" href="#top"><Logo />QuantumAutomize</a>
      <p>Websites with an AI assistant inside, live in 72 hours.</p>
    </div>
    <nav aria-label="Contact and legal">
      <a href={whatsappLink('Hi QuantumAutomize, I have a question: ')} target="_blank" rel="noopener noreferrer">WhatsApp</a>
      <a href={phoneLink}>{PHONE}</a>
      <a href={emailLink()}>{EMAIL}</a>
      <a href="privacy.html">Privacy and cookies</a>
    </nav>
    <p className="small">© {new Date().getFullYear()} QuantumAutomize</p>
  </footer>
);

export default Footer;
