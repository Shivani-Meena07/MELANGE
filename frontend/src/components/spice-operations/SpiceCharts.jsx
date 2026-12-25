import React, { useId } from 'react';

const CHART_WIDTH = 620;
const CHART_HEIGHT = 220;

function chartPoints(data) {
  const pad = { top: 18, right: 14, bottom: 30, left: 18 };
  const plotWidth = CHART_WIDTH - pad.left - pad.right;
  const plotHeight = CHART_HEIGHT - pad.top - pad.bottom;
  const maxValue = Math.max(100, ...data.map((item) => item.value));
  const points = data.map((item, index) => ({
    ...item,
    x: pad.left + (data.length === 1 ? plotWidth / 2 : (index / (data.length - 1)) * plotWidth),
    y: pad.top + (1 - item.value / maxValue) * plotHeight,
  }));
  return { points, pad, plotWidth, plotHeight };
}

export function TrendChart({ data, label = 'Simulated weekly trend' }) {
  const gradientId = `spice-trend-${useId().replace(/:/g, '')}`;
  const { points, pad, plotWidth, plotHeight } = chartPoints(data);
  const line = points.map((point) => `${point.x},${point.y}`).join(' ');
  const baseline = pad.top + plotHeight;
  const area = `${points[0].x},${baseline} ${line} ${points[points.length - 1].x},${baseline}`;

  return (
    <svg
      className="spice-chart spice-trend-chart"
      viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
      role="img"
      aria-label={label}
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#d99744" stopOpacity=".28" />
          <stop offset="100%" stopColor="#d99744" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 1, 2, 3].map((lineIndex) => {
        const y = pad.top + (plotHeight / 3) * lineIndex;
        return (
          <line
            className="spice-chart__gridline"
            key={lineIndex}
            x1={pad.left}
            x2={CHART_WIDTH - pad.right}
            y1={y}
            y2={y}
          />
        );
      })}
      <polygon points={area} fill={`url(#${gradientId})`} />
      <polyline className="spice-chart__trend-line" points={line} />
      {points.map((point) => (
        <g key={point.label}>
          <circle className="spice-chart__point-halo" cx={point.x} cy={point.y} r="5" />
          <circle className="spice-chart__point" cx={point.x} cy={point.y} r="2.5" />
          <text
            className="spice-chart__axis-label"
            x={point.x}
            y={CHART_HEIGHT - 8}
            textAnchor="middle"
          >
            {point.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function BarChart({ data, label = 'Simulated bar chart' }) {
  const pad = { top: 16, right: 10, bottom: 28, left: 10 };
  const plotWidth = CHART_WIDTH - pad.left - pad.right;
  const plotHeight = CHART_HEIGHT - pad.top - pad.bottom;
  const step = plotWidth / data.length;
  const barWidth = Math.min(42, step * 0.52);
  const maxValue = Math.max(100, ...data.map((item) => item.value));

  return (
    <svg
      className="spice-chart spice-bar-chart"
      viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
      role="img"
      aria-label={label}
      preserveAspectRatio="none"
    >
      {[0, 1, 2, 3].map((lineIndex) => {
        const y = pad.top + (plotHeight / 3) * lineIndex;
        return (
          <line
            className="spice-chart__gridline"
            key={lineIndex}
            x1={pad.left}
            x2={CHART_WIDTH - pad.right}
            y1={y}
            y2={y}
          />
        );
      })}
      {data.map((item, index) => {
        const height = (item.value / maxValue) * plotHeight;
        const x = pad.left + index * step + (step - barWidth) / 2;
        const y = pad.top + plotHeight - height;
        return (
          <g key={item.label}>
            <rect
              className="spice-chart__bar"
              x={x}
              y={y}
              width={barWidth}
              height={height}
              rx="1"
            />
            <text
              className="spice-chart__bar-value"
              x={x + barWidth / 2}
              y={y - 5}
              textAnchor="middle"
            >
              {item.value}
            </text>
            <text
              className="spice-chart__axis-label"
              x={x + barWidth / 2}
              y={CHART_HEIGHT - 8}
              textAnchor="middle"
            >
              {item.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function HorizontalBarChart({ data, label = 'Simulated site output chart' }) {
  const rowHeight = 34;
  const labelWidth = 132;
  const barStart = 143;
  const barWidth = CHART_WIDTH - barStart - 45;
  const height = Math.max(170, data.length * rowHeight + 18);

  return (
    <svg
      className="spice-chart spice-horizontal-chart"
      viewBox={`0 0 ${CHART_WIDTH} ${height}`}
      role="img"
      aria-label={label}
      preserveAspectRatio="none"
    >
      {data.map((item, index) => {
        const y = 12 + index * rowHeight;
        return (
          <g key={item.label}>
            <text className="spice-chart__row-label" x="0" y={y + 13}>
              {item.label}
            </text>
            <rect
              className="spice-chart__track"
              x={barStart}
              y={y + 3}
              width={barWidth}
              height="12"
              rx="1"
            />
            <rect
              className="spice-chart__bar"
              x={barStart}
              y={y + 3}
              width={(item.value / 100) * barWidth}
              height="12"
              rx="1"
            />
            <text
              className="spice-chart__bar-value"
              x={barStart + barWidth + 8}
              y={y + 13}
            >
              {item.value}%
            </text>
          </g>
        );
      })}
      <title>{label}</title>
    </svg>
  );
}

export function DonutChart({
  data,
  value = 72,
  centerLabel = 'EXTRACTED',
  label = 'Simulated resource distribution',
}) {
  const circumference = 2 * Math.PI * 54;
  let accumulated = 0;

  return (
    <div className="spice-donut-wrap">
      <svg
        className="spice-donut"
        viewBox="0 0 148 148"
        role="img"
        aria-label={label}
      >
        <circle className="spice-donut__track" cx="74" cy="74" r="54" />
        <g transform="rotate(-90 74 74)">
          {data.map((item) => {
            const segment = (item.value / 100) * circumference;
            const offset = -(accumulated / 100) * circumference;
            accumulated += item.value;
            return (
              <circle
                className={`spice-donut__segment spice-donut__segment--${item.tone}`}
                key={item.label}
                cx="74"
                cy="74"
                r="54"
                strokeDasharray={`${segment} ${circumference - segment}`}
                strokeDashoffset={offset}
              />
            );
          })}
        </g>
        <text className="spice-donut__value" x="74" y="70" textAnchor="middle">
          {value}%
        </text>
        <text className="spice-donut__label" x="74" y="88" textAnchor="middle">
          {centerLabel}
        </text>
      </svg>
      <ul className="spice-donut-legend">
        {data.map((item) => (
          <li key={item.label}>
            <span className={`spice-donut-legend__swatch spice-donut-legend__swatch--${item.tone}`} />
            <span>{item.label}</span>
            <strong>{item.value}%</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
