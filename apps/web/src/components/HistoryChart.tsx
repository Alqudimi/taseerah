import { formatAmount, formatArabicDate } from '@taseerah/shared';

/** مخطط السجل التاريخي — SVG خالص: مساحة + خط + تسميات مدى ونطاق زمني. */
export function HistoryChart({
  points,
}: {
  points: ReadonlyArray<{ recordedAt: string; sell: number }>;
}): JSX.Element {
  if (points.length < 2) {
    return <p className="text-sm text-slate-400">لا يوجد سجل كافٍ بعد لعرض الاتجاه.</p>;
  }

  const width = 640;
  const height = 220;
  const padding = { top: 24, right: 16, bottom: 34, left: 16 };
  const innerWidth = width - padding.left - padding.right;
  const innerHeight = height - padding.top - padding.bottom;

  const values = points.map((point) => point.sell);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;

  const x = (index: number): number => padding.left + (index / (points.length - 1)) * innerWidth;
  const y = (value: number): number =>
    padding.top + innerHeight - ((value - min) / range) * innerHeight;

  const linePath = points
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${x(index).toFixed(1)} ${y(point.sell).toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${x(points.length - 1).toFixed(1)} ${(padding.top + innerHeight).toFixed(1)} L ${x(0).toFixed(1)} ${(padding.top + innerHeight).toFixed(1)} Z`;

  const first = points[0];
  const last = points[points.length - 1];
  const isRising = last.sell >= first.sell;
  const stroke = isRising ? '#34d399' : '#f87171';

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img" aria-label="اتجاه السعر خلال الفترة">
      <path d={areaPath} fill={stroke} opacity={0.12} />
      <path
        d={linePath}
        fill="none"
        stroke={stroke}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text x={padding.left} y={padding.top - 8} className="fill-slate-400 text-[11px]">
        الأعلى: {formatAmount(max)}
      </text>
      <text x={padding.left} y={padding.top + innerHeight + 14} className="fill-slate-500 text-[10px]">
        من {formatArabicDate(first.recordedAt)}
      </text>
      <text
        x={width - padding.right}
        y={padding.top + innerHeight + 14}
        textAnchor="end"
        className="fill-slate-500 text-[10px]"
      >
        إلى {formatArabicDate(last.recordedAt)}
      </text>
    </svg>
  );
}
