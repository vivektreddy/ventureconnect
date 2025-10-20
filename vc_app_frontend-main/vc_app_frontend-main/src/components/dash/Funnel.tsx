import { getFunnelData } from '../../data';

// ======= CONFIGURATION =======
const MIN_HEIGHT = 40;
const MAX_HEIGHT = 200;
const START_COLOR = '#4ade80'; // blue
const END_COLOR = '#d1fae5';   // purple
const BAR_GAP = 8;             // px gap between bars
const CONTAINER_HEIGHT = 300;  // max container height
// =============================

function interpolateColor(color1: string, color2: string, factor: number): string {
  const hexToRgb = (hex: string) => {
    const int = parseInt(hex.slice(1), 16);
    return [(int >> 16) & 255, (int >> 8) & 255, int & 255];
  };
  const [r1, g1, b1] = hexToRgb(color1);
  const [r2, g2, b2] = hexToRgb(color2);
  return `rgb(${Math.round(r1 + (r2 - r1) * factor)}, ${Math.round(g1 + (g2 - g1) * factor)}, ${Math.round(b1 + (b2 - b1) * factor)})`;
}

export function Funnel({ isDarkMode }: { isDarkMode: boolean }) {
  const { labels, values } = getFunnelData();
  const data = values[0];
  const maxValue = Math.max(...data);

  return (
    <div
      className={`p-6 rounded-lg`}
      style={{ height: `${CONTAINER_HEIGHT}px`, minWidth: '320px' }}
    >
      <div
        className="flex items-end gap-[8px] w-full h-full"
        style={{ padding: `0 ${BAR_GAP}px` }}
      >
        {labels.map((label, index) => {
          const value = data[index];
          const nextValue = index < data.length - 1 ? data[index + 1] : value;
          const currentHeight = ((value / maxValue) * (MAX_HEIGHT - MIN_HEIGHT)) + MIN_HEIGHT;
          const nextHeight = ((nextValue / maxValue) * (MAX_HEIGHT - MIN_HEIGHT)) + MIN_HEIGHT;

          const top = (MAX_HEIGHT - currentHeight) / 2;
          const bottom = (MAX_HEIGHT - nextHeight) / 2;

          const color = interpolateColor(START_COLOR, END_COLOR, index / (labels.length - 1));

          const clipPath = index < data.length - 1
            ? `polygon(0 ${top}px, 100% ${bottom}px, 100% ${MAX_HEIGHT - bottom}px, 0 ${MAX_HEIGHT - top}px)`
            : `polygon(0 ${top}px, 100% ${top}px, 100% ${MAX_HEIGHT - top}px, 0 ${MAX_HEIGHT - top}px)`;

          return (
            <div
              key={label}
              className="flex flex-col items-center flex-grow min-w-[40px]"
              style={{ maxHeight: `${CONTAINER_HEIGHT}px` }}
            >
              <div className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'} mb-1`}>{value.toLocaleString()}</div>
              <div
                className="w-full transition-all duration-200 cursor-pointer hover:brightness-125"
                style={{
                  height: `${MAX_HEIGHT}px`,
                  backgroundColor: color,
                  WebkitClipPath: clipPath,
                  clipPath,
                }}
              />
              <div className={`mt-1 text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>{label}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
