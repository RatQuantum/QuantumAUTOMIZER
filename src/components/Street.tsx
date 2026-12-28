import { memo, type ReactNode } from 'react';

type Shop = { w: number; h: number; wall: string; awning: string; sign: keyof typeof signs };

// Small pictures for the shop signs, each drawn in a 24 x 24 box.
const signs = {
  cup: <path d="M4 7h12v7a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V7Zm12 2h1.5a3 3 0 0 1 0 6H16v-2h1.5a1 1 0 0 0 0-2H16V9ZM3 21h14v1.6H3V21ZM7 2h1.6v3H7V2Zm4 0h1.6v3H11V2Z" />,
  scissors: <path d="M6 3a3.4 3.4 0 0 1 3.1 4.8L12 10.7l7-7h3L9.1 16.2A3.4 3.4 0 1 1 7.6 14.700l2.900-2.700-2.900-2.700A3.400 3.400 0 1 1 6 3Zm0 2a1.400 1.400 0 1 0 0 2.800A1.400 1.400 0 0 0 6 5Zm0 11.200A1.400 1.400 0 1 0 6 19a1.400 1.400 0 0 0 0-2.800Zm8.600-3.600L22 20h-3l-5.900-5.900 1.500-1.500Z" />,
  flower: <path d="M12 2.500a3.600 3.600 0 0 1 3.500 4.400 3.600 3.600 0 1 1 .3 6.300 3.600 3.600 0 0 1-2.800 3.700V22h-2v-5.100a3.600 3.600 0 0 1-2.800-3.700 3.600 3.600 0 1 1 .3-6.300A3.600 3.600 0 0 1 12 2.500Zm0 5.700a2.300 2.300 0 1 0 0 4.600 2.300 2.300 0 0 0 0-4.600Z" />,
  book: <path d="M3 4.500c3.400-.9 6.300-.5 8.200 1.300v14.400C9.300 18.700 6.400 18.300 3 19.100V4.500Zm18 0v14.600c-3.400-.8-6.300-.4-8.200 1.100V5.800C14.700 4 17.600 3.600 21 4.500Z" />,
  cross: <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6V3Z" />,
  bag: <path d="M8 8V6.500a4 4 0 0 1 8 0V8h4l1 14H3L4 8h4Zm2 0h4V6.500a2 2 0 0 0-4 0V8Z" />,
};

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a: string, b: string, part: number) => {
  const to = hex(b);
  return `rgb(${hex(a).map((v, i) => Math.round(v + (to[i] - v) * part)).join(' ')})`;
};

// The shops on each side, starting next to the empty plot.
const rows: Record<'left' | 'right', Shop[]> = {
  left: [
    { w: 212, h: 218, wall: '#f2a88a', awning: '#d4301f', sign: 'cup' },
    { w: 226, h: 318, wall: '#fbe6c3', awning: '#1f7a8c', sign: 'scissors' },
    { w: 250, h: 236, wall: '#7fb7cf', awning: '#ffc93c', sign: 'bag' },
    { w: 230, h: 300, wall: '#f4c08f', awning: '#d4301f', sign: 'book' },
  ],
  right: [
    { w: 220, h: 246, wall: '#fbe6c3', awning: '#ffc93c', sign: 'flower' },
    { w: 232, h: 326, wall: '#ee8f78', awning: '#1f7a8c', sign: 'book' },
    { w: 246, h: 226, wall: '#8cc3d4', awning: '#d4301f', sign: 'cross' },
    { w: 230, h: 308, wall: '#f7d3a4', awning: '#1f7a8c', sign: 'bag' },
  ],
};
const LENGTH = 1180;
const BASE = 400;

const ShopFront = ({ x, shop, side, night }: { x: number; shop: Shop; side: 'left' | 'right'; night: boolean }) => {
  const { w, h, wall } = shop;
  const top = BASE - h;
  const c = (colour: string, darker = 0) => {
    const day = darker ? mix(colour, '#14233b', darker) : colour;
    if (!night) return day;
    const [r, g, b] = day.startsWith('#') ? hex(day) : day.match(/\d+/g)!.map(Number);
    return `rgb(${[r, g, b].map((v, i) => Math.round(v + ([16, 30, 70][i] - v) * 0.74)).join(' ')})`;
  };
  const glass = night ? '#ffdc97' : '#d8eef4';
  const stripes = 7;
  const stripe = (w - 16) / stripes;
  // The sun stands behind the plot, so each shop is lit on that side and falls into shadow on the other.
  const shadowX = side === 'left' ? x : x + w * 0.78;
  const doorX = side === 'left' ? x + w * 0.66 : x + w * 0.1;
  const windowX = side === 'left' ? x + w * 0.08 : x + w * 0.4;

  return (
    <g>
      <rect x={x} y={top} width={w} height={h} fill={c(wall)} />
      <rect x={shadowX} y={top} width={w * 0.22} height={h} fill={c(wall, 0.12)} />
      <rect x={x - 5} y={top - 12} width={w + 10} height={14} rx={3} fill={c(wall, 0.24)} />
      {h > 280 &&
        [0.16, 0.42, 0.68].map((at) => (
          <g key={at}>
            <rect x={x + w * at} y={top + 28} width={w * 0.17} height={56} rx={w * 0.085} fill={c(wall, 0.3)} />
            <rect x={x + w * at + 4} y={top + 32} width={w * 0.17 - 8} height={48} rx={w * 0.085 - 4} fill={night && at !== 0.42 ? c('#9fc4d6') : glass} />
          </g>
        ))}
      <rect x={x + w * 0.24} y={BASE - 208} width={w * 0.52} height={44} rx={8} fill={c('#fffaf0')} />
      <g transform={`translate(${x + w / 2 - 15} ${BASE - 201}) scale(1.25)`} fill={night ? '#ffdc97' : '#14233b'}>
        {signs[shop.sign]}
      </g>
      <rect x={windowX} y={BASE - 104} width={w * 0.52} height={78} rx={4} fill={glass} />
      <path d={`M${windowX} ${BASE - 46}h${w * 0.52}v20h-${w * 0.52}z`} fill={c(shop.awning, 0.12)} opacity={0.55} />
      <rect x={doorX} y={BASE - 112} width={w * 0.24} height={112} fill={c(wall, 0.5)} />
      <rect x={doorX + 7} y={BASE - 104} width={w * 0.24 - 14} height={52} rx={3} fill={glass} />
      {Array.from({ length: stripes }, (_, i) => (
        <path
          key={i}
          d={`M${x + 8 + i * stripe} ${BASE - 152}h${stripe}v32a${stripe / 2} ${stripe / 2} 0 0 1-${stripe} 0z`}
          fill={c(i % 2 ? '#fffaf0' : shop.awning)}
        />
      ))}
    </g>
  );
};

const Palm = ({ x, y, lean, night }: { x: number; y: number; lean: number; night: boolean }) => {
  const leaf = night ? '#17364f' : '#2f7d5b';
  const tip = x + lean;
  return (
    <g>
      <path d={`M${x - 8} ${BASE}Q${x + lean * 0.2} ${(BASE + y) / 2} ${tip - 4} ${y}h8Q${x + lean * 0.3 + 12} ${(BASE + y) / 2} ${x + 10} ${BASE}z`} fill={night ? '#22304f' : '#8b5e3f'} />
      {[[-96, 26], [-74, -30], [-24, -58], [38, -56], [82, -22], [94, 34], [-52, 58], [54, 62]].map(([dx, dy], i) => (
        <path key={i} d={`M${tip} ${y}q${dx * 0.45} ${dy * 0.5 - 34} ${dx} ${dy}q${-dx * 0.42} ${-12 - dy * 0.3} ${-dx} ${-dy}z`} fill={leaf} />
      ))}
    </g>
  );
};

const Lamp = ({ x, night }: { x: number; night: boolean }): ReactNode => (
  <g>
    {night && <circle cx={x} cy={BASE - 196} r={62} fill="#ffdc97" opacity={0.16} />}
    <path d={`M${x - 3} ${BASE}v-186h6v186z`} fill={night ? '#0d1730' : '#2c3b55'} />
    <path d={`M${x - 15} ${BASE - 186}h30l-6-26h-18z`} fill={night ? '#ffe6b0' : '#fffaf0'} />
    <path d={`M${x - 14} ${BASE - 212}h28l-14-12z`} fill={night ? '#0d1730' : '#2c3b55'} />
  </g>
);

const Row = ({ side, night }: { side: 'left' | 'right'; night: boolean }) => {
  let edge = 0;
  const placed = rows[side].map((shop) => {
    const x = side === 'right' ? edge : LENGTH - edge - shop.w;
    edge += shop.w + 14;
    return { shop, x };
  });
  const palms = side === 'left' ? [[LENGTH - 236, 92, -26], [LENGTH - 720, 70, 24]] : [[238, 70, 28], [716, 96, -22]];
  return (
    <svg className={`row row-${side}`} viewBox={`0 0 ${LENGTH} ${BASE}`} aria-hidden="true">
      {palms.map(([x, y, lean]) => <Palm key={x} x={x} y={y} lean={lean} night={night} />)}
      {placed.map(({ shop, x }) => <ShopFront key={x} x={x} shop={shop} side={side} night={night} />)}
      <Lamp x={side === 'left' ? LENGTH + 22 : -22} night={night} />
    </svg>
  );
};

// The street by day, and the same street by night on top of it. "still" keeps it at sunrise.
const Street = memo(({ still = false }: { still?: boolean }) => (
  <>
    <div className="street"><Row side="left" night={false} /><Row side="right" night={false} /></div>
    {!still && <div className="street" data-show="night" style={{ opacity: 0 }}><Row side="left" night /><Row side="right" night /></div>}
  </>
));

export default Street;
