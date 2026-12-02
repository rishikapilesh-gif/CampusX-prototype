import React from 'react';

export const RadarChart: React.FC<{
  axes: { label: string; percentage: number }[];
}> = ({ axes }) => {
  const size = 300;
  const c = size / 2;
  const r = c - 52;
  const n = axes.length || 1;

  const pt = (i: number, frac: number): [number, number] => {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return [c + Math.cos(angle) * r * frac, c + Math.sin(angle) * r * frac];
  };

  const ringPoints = (frac: number) =>
    axes.map((_, i) => pt(i, frac).map((v) => v.toFixed(1)).join(',')).join(' ');

  const polyPoints = axes
    .map((a, i) => pt(i, Math.max(0.08, a.percentage / 100)).map((v) => v.toFixed(1)).join(','))
    .join(' ');

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="w-full max-w-[320px]" role="img" aria-label="Exploratory interest radar">
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <polygon key={f} points={ringPoints(f)} fill="none" stroke="var(--cx-border)" />
      ))}
      {axes.map((_, i) => {
        const [x, y] = pt(i, 1);
        return <line key={i} x1={c} y1={c} x2={x} y2={y} stroke="var(--cx-border)" />;
      })}
      <polygon
        points={polyPoints}
        fill="rgba(139, 92, 246, 0.28)"
        stroke="#8B5CF6"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {axes.map((a, i) => {
        const [px, py] = pt(i, Math.max(0.08, a.percentage / 100));
        const [lx, ly] = pt(i, 1.22);
        return (
          <g key={a.label}>
            <circle cx={px} cy={py} r="4.5" fill="#38BDF8">
              <title>{`${a.label}: ${a.percentage}%`}</title>
            </circle>
            <text
              x={lx}
              y={ly + 4}
              textAnchor="middle"
              fontSize="11.5"
              fontWeight="600"
              fill="var(--cx-text)"
            >
              {a.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

export const BarChartSvg: React.FC<{
  items: { label: string; value: number }[];
}> = ({ items }) => {
  const width = 520;
  const height = 200;
  const pad = 28;
  const max = Math.max(1, ...items.map((i) => i.value));
  const bw = (width - pad * 2) / Math.max(1, items.length);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img" aria-label="Distribution bar chart">
      <defs>
        <linearGradient id="cxBarGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
      </defs>
      {[0, 0.5, 1].map((f) => {
        const y = height - 28 - (height - 56) * f;
        return <line key={f} x1={pad} x2={width - pad} y1={y} y2={y} stroke="var(--cx-border)" />;
      })}
      {items.map((it, idx) => {
        const h = ((height - 56) * it.value) / max;
        const x = pad + idx * bw + bw * 0.22;
        const w = bw * 0.56;
        const y = height - 28 - h;
        const short = it.label.length > 10 ? `${it.label.slice(0, 9)}…` : it.label;
        return (
          <g key={`${it.label}-${idx}`}>
            <rect x={x} y={y} width={w} height={Math.max(h, 3)} rx="6" fill="url(#cxBarGrad)">
              <title>{`${it.label}: ${it.value}`}</title>
            </rect>
            <text
              x={x + w / 2}
              y={height - 10}
              textAnchor="middle"
              fontSize="10.5"
              fill="var(--cx-muted)"
            >
              {short}
            </text>
            <text
              x={x + w / 2}
              y={y - 6}
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill="var(--cx-text)"
            >
              {it.value}
            </text>
          </g>
        );
      })}
    </svg>
  );
};
