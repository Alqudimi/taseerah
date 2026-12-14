/**
 * خط اتجاه مصغر (SVG خالص بلا مكتبات رسوم) — خفيف جدًا لأن كل كيلوبايت
 * مهم في بيئة إنترنت محدودة.
 */
export function Sparkline({
  values,
  className,
  width = 120,
  height = 40,
}: {
  values: readonly number[];
  className?: string;
  width?: number;
  height?: number;
}): JSX.Element | null {
  if (values.length < 2) {
    return null;
  }
  const padding = 3;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;

  const points = values
    .map((value, index) => {
      const x = padding + (index / (values.length - 1)) * (width - 2 * padding);
      const y = height - padding - ((value - min) / range) * (height - 2 * padding);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const isRising = values[values.length - 1] >= values[0];
  const stroke = isRising ? '#34d399' : '#f87171';

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      role="img"
      aria-label="اتجاه السعر"
    >
      <polyline
        points={points}
        fill="none"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
