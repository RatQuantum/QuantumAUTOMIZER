import { Volume2, VolumeX } from 'lucide-react';
import { useState } from 'react';
import { NAME } from '../content';

export default function Header() {
  const [sound, setSound] = useState(false);
  const press = async () => setSound((await import('../sound')).toggle());
  return (
    <header className="top">
      <a className="brand" href="#top"><img src="./favicon.svg" alt="" width={34} height={34} />{NAME}</a>
      <nav aria-label="Main">
        <a href="#plans">Plans</a>
        <a href="#hello" className="wide-only">Say hello</a>
        <button type="button" onClick={press} aria-pressed={sound} aria-label="Sound of the place">{sound ? <Volume2 size={21} /> : <VolumeX size={21} />}</button>
      </nav>
    </header>
  );
}
