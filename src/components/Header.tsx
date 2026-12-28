import Mark from './Mark';

export default function Header() {
  return (
    <header className="bar">
      <Mark href="#top" />
      <a className="pill" href="#plans">See plans</a>
    </header>
  );
}
