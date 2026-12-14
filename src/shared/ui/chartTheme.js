/**
 * One look for every Recharts chart: hairline grid, no axis lines or tick marks, quiet labels,
 * a tooltip in the app's own style. Colours are CSS variables, so the dark theme just works.
 */
export const chartColors = {
  primary: 'var(--chart-1)',
  secondary: 'var(--chart-2)',
  tertiary: 'var(--chart-3)',
  grid: 'var(--line)',
  label: 'var(--muted)',
  ink: 'var(--ink)',
};

export const gridProps = { stroke: chartColors.grid, vertical: false };

export const axisProps = {
  axisLine: false,
  tickLine: false,
  tick: { fill: chartColors.label, fontSize: 12 },
};

export const tooltipProps = {
  separator: ': ',
  cursor: { fill: 'var(--accent-soft)', opacity: 0.6 },
  contentStyle: {
    background: 'var(--surface)',
    border: '1px solid var(--line)',
    borderRadius: 12,
    boxShadow: 'var(--shadow-pop)',
    padding: '8px 12px',
    fontSize: 13,
    color: 'var(--ink)',
  },
  labelStyle: { fontWeight: 700, marginBottom: 2, color: 'var(--ink)' },
  itemStyle: { padding: 0, color: 'var(--ink-2)' },
};
