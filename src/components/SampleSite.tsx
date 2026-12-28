// The example website that is built on the empty plot. data-from and data-to are the hours in which a part arrives.
const Cable = () => <span className="cable" />;

const Cake = () => (
  <svg viewBox="0 0 250 130" preserveAspectRatio="xMidYMax slice">
    <path d="M0 0h250v130H0z" fill="#f79a7e" />
    <circle cx="196" cy="34" r="58" fill="#ffc93c" />
    <path d="M0 112h250v18H0z" fill="#a92214" />
    <path d="M66 112h118l-8 8H74z" fill="#7d1a10" />
    <path d="M58 104h134v9H58z" fill="#fff" />
    <path d="M76 66h98v38H76z" fill="#fff3df" /><path d="M150 66h24v38h-24z" fill="#efd8b8" />
    <path d="M76 82h98v7H76z" fill="#d4301f" />
    <path d="M90 36h70v30H90z" fill="#fff3df" /><path d="M142 36h18v30h-18z" fill="#efd8b8" />
    <path d="M90 36h70v9a6 6 0 0 1-12 0 6 6 0 0 1-12 3 6 6 0 0 1-12 5 6 6 0 0 1-12-6 6 6 0 0 1-11 0 6 6 0 0 1-11-3z" fill="#5a2a1d" />
    <path d="M76 66h98v7a7 7 0 0 1-14 1 7 7 0 0 1-14 6 7 7 0 0 1-14-6 7 7 0 0 1-14 5 7 7 0 0 1-14-7 7 7 0 0 1-14 5 7 7 0 0 1-14-6z" fill="#5a2a1d" />
    <path d="M104 18h4v18h-4zM123 14h4v22h-4zM142 18h4v18h-4z" fill="#1f7a8c" />
    <path d="M106 8c5 5 4 9 0 10-4-1-5-5 0-10ZM125 4c5 5 4 9 0 10-4-1-5-5 0-10ZM144 8c5 5 4 9 0 10-4-1-5-5 0-10Z" fill="#fff3c4" />
  </svg>
);

const goods = [
  <svg key="cupcake" viewBox="0 0 60 60"><path d="M0 0h60v60H0z" fill="#ffe3c6" /><path d="M17 34h26l-4 18H21z" fill="#1f7a8c" /><path d="M34 34h9l-4 18h-6z" fill="#155a68" /><path d="M14 34c-1-7 4-9 6-9 0-7 6-10 10-10s10 3 10 10c2 0 7 2 6 9z" fill="#f2a88a" /><circle cx="30" cy="13" r="4" fill="#d4301f" /></svg>,
  <svg key="bread" viewBox="0 0 60 60"><path d="M0 0h60v60H0z" fill="#d8eef4" /><path d="M8 38c0-12 10-20 22-20s22 8 22 20v8H8z" fill="#d38b49" /><path d="M40 21c8 3 12 9 12 17v8H42z" fill="#b06d31" /><path d="M19 24l5 9M29 21l4 10M39 23l3 9" stroke="#fbe6c3" strokeWidth="3" strokeLinecap="round" /></svg>,
  <svg key="cookie" viewBox="0 0 60 60"><path d="M0 0h60v60H0z" fill="#ffe08a" /><circle cx="30" cy="31" r="18" fill="#c98544" /><path d="M42 18a18 18 0 0 1-12 31 18 18 0 0 0 12-31z" fill="#a96a31" /><circle cx="24" cy="26" r="3" fill="#5a2a1d" /><circle cx="35" cy="24" r="2.600" fill="#5a2a1d" /><circle cx="29" cy="36" r="3" fill="#5a2a1d" /><circle cx="39" cy="35" r="2.600" fill="#5a2a1d" /></svg>,
];

const flags = Array.from({ length: 7 }, (_, i) => {
  const t = (i + 0.5) / 7;
  return { x: 200 * t, y: 8 * (1 - t) ** 2 + 120 * t * (1 - t) + 26 * t ** 2, colour: ['#d4301f', '#ffc93c', '#1f7a8c'][i % 3] };
});
const Flags = ({ side }: { side: 'left' | 'right' }) => (
  <svg className={`flags flags-${side}`} viewBox="0 0 200 70" data-from="66" data-to="69" data-how="fade">
    <path d="M0 8Q100 60 200 26" fill="none" stroke="#14233b" strokeWidth="2" />
    {flags.map(({ x, y, colour }) => <path key={x} d={`M${x - 9} ${y - 1}h18l-9 20z`} fill={colour} />)}
  </svg>
);

// The first customer, who rides up to the finished shop.
export const Customer = () => (
  <svg className="customer" viewBox="0 0 130 100" data-from="64" data-to="71" data-how="ride">
    <path d="M14 74c0-13 10-19 26-19h16l8 14h16l6-32h9l9 36-8 2-5-15-5 23H54c-4-10-13-14-23-12-7 1-12 2-17 3z" fill="#1f7a8c" />
    <path d="M9 22h31v28H9z" fill="#ffc93c" /><path d="M31 22h9v28h-9z" fill="#dfa821" /><path d="M9 31h31v5H9z" fill="#fffaf0" />
    <path d="M42 50h22v6H42z" fill="#14233b" /><path d="M46 48h17l9 21h12v7H67l-9-17H46z" fill="#37445c" />
    <path d="M45 25c6-6 15-5 19 1l1 25H45z" fill="#d4301f" /><path d="M56 29c3-2 6-1 8 1l13 11 12-3 1 6-15 5-19-13z" fill="#a92214" />
    <path d="M50 12h15v9c0 4-13 4-13 0z" fill="#b9754a" /><path d="M46 13a11 11 0 0 1 22 0l3 1v3H46z" fill="#fffaf0" /><path d="M46 13a11 11 0 0 1 8-10v14h-8z" fill="#d9cdb6" />
    <circle cx="30" cy="85" r="13" fill="#14233b" /><circle cx="30" cy="85" r="5.500" fill="#cdd6e4" /><circle cx="103" cy="85" r="13" fill="#14233b" /><circle cx="103" cy="85" r="5.500" fill="#cdd6e4" />
  </svg>
);

const SampleSite = () => (
  <div className="site">
    <Flags side="left" /><Flags side="right" />
    <svg className="poles" viewBox="0 0 320 440" preserveAspectRatio="none" data-from="4" data-to="9" data-gone="63" data-how="rise">
      <path d="M8 0v440M24 0v440M296 0v440M312 0v440M4 60h24M4 160h24M4 260h24M4 360h24M292 60h24M292 160h24M292 260h24M292 360h24M8 60l16 100M8 160l16 100M8 260l16 100M296 60l16 100M296 160l16 100M296 260l16 100" />
    </svg>
    <div className="plan" data-from="1.500" data-to="5" data-gone="17" data-how="fade"><i /><i /><i /><i /></div>
    <div className="lift"><div className="wall" data-from="8" data-to="16" data-how="rise" /></div>
    <div className="part awning" data-from="15" data-to="21" data-how="drop"><Cable />
      <span>Your bakery</span>
    </div>
    <div className="part picture" data-from="20" data-to="27" data-how="drop"><Cable /><Cake /></div>
    <div className="part words" data-from="26" data-to="32" data-how="drop"><Cable /><b>Fresh cakes,</b><b>baked today</b></div>
    <div className="part goods" data-from="31" data-to="38" data-how="drop"><Cable />{goods}</div>
    <div className="part order" data-from="37" data-to="43" data-how="drop"><Cable /><span>Order a cake</span></div>
    <div className="part ask" data-from="48" data-to="51" data-how="pop">Open on Sunday?</div>
    <div className="part answer" data-from="54" data-to="57" data-how="pop">Yes, from 9 to 1. Shall I keep a cake for you?</div>
    <div className="part open" data-from="67" data-to="70" data-how="pop">Open</div>
  </div>
);

export default SampleSite;
