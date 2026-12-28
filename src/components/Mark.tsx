import { NAME } from '../content';

/** The sign of the house: a shrine gate in four strokes, with the name in two lines. */
export default function Mark({ href }: { href: string }) {
  const [first, second] = NAME.split(/(?=Automize)/);
  return (
    <a className="mark" href={href} aria-label={NAME}>
      <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d="M2.5 6.2Q14 9.6 25.5 6.2M5 13h18M8.6 9v16M19.4 9v16" /></svg>
      <span aria-hidden="true">{first}<br />{second}</span>
    </a>
  );
}
