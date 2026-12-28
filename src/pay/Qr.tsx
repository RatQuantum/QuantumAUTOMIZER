import qrcode from 'qrcode-generator';

/** The wallet address as a QR code, drawn as one sharp shape. */
export default function Qr({ text }: { text: string }) {
  const code = qrcode(0, 'M');
  code.addData(text);
  code.make();
  const n = code.getModuleCount();
  let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (code.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
  return (
    <svg className="qr" viewBox={`-3 -3 ${n + 6} ${n + 6}`} role="img" aria-label="QR code with the wallet address" shapeRendering="crispEdges">
      <path fill="#fff" d={`M-3-3h${n + 6}v${n + 6}h-${n + 6}z`} />
      <path fill="#15131f" d={d} />
    </svg>
  );
}
