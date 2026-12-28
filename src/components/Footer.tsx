import { NAME } from '../content';

export default function Footer({ up = './' }: { up?: string }) {
  return (
    <footer className="foot">
      <nav aria-label="More">
        <a href={`${up}crypto-website-design/`}>Crypto websites</a>
        <a href={`${up}ai-agent-for-crypto/`}>AI agents</a>
        <a href={`${up}how-we-made-this-website/`}>How we made it</a>
        <a href={`${up}questions/`}>Questions</a>
        <a href={`${up}terms/`}>Terms</a>
        <a href={`${up}privacy/`}>Privacy</a>
      </nav>
      <p>© 2026 {NAME}</p>
    </footer>
  );
}
