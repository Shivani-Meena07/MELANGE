import React from 'react';
import { BarChart, HorizontalBarChart } from '../spice-operations/SpiceCharts.jsx';

const WIDTH = 620;
const HEIGHT = 240;
const PADDING = { top: 18, right: 18, bottom: 32, left: 26 };

function CountChart({ data, label }) {
  const pad = { top: 18, right: 14, bottom: 30, left: 22 };
  const width = 620;
  const height = 220;
  const plotWidth = width - pad.left - pad.right;
  const plotHeight = height - pad.top - pad.bottom;
  const step = plotWidth / data.length;
  const barWidth = Math.min(38, step * 0.5);
  const maxValue = Math.max(1, ...data.map((item) => item.value));

  return (
    <svg
      className="spice-chart spice-bar-chart"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={label}
      preserveAspectRatio="none"
    >
      {[0, 1, 2, 3].map((line) => {
        const y = pad.top + (plotHeight / 3) * line;
        return <line className="spice-chart__gridline" key={line} x1={pad.left} x2={width - pad.right} y1={y} y2={y} />;
      })}
      {data.map((item, index) => {
        const barHeight = (item.value / maxValue) * plotHeight;
        const x = pad.left + index * step + (step - barWidth) / 2;
        const y = pad.top + plotHeight - barHeight;
        return (
          <g key={item.label}>
            <rect className="spice-chart__bar" x={x} y={y} width={barWidth} height={barHeight} rx="1" />
            <text className="spice-chart__bar-value" x={x + barWidth / 2} y={y - 5} textAnchor="middle">{item.value}</text>
            <text className="spice-chart__axis-label" x={x + barWidth / 2} y={height - 8} textAnchor="middle">{item.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

export function AtmosphericChart({ data, windMaxKmh = 100 }) {
  const plotWidth = WIDTH - PADDING.left - PADDING.right;
  const plotHeight = HEIGHT - PADDING.top - PADDING.bottom;
  const series = [
    { key: 'wind', label: 'WIND · KM/H', color: '#e6ad5d', unit: ' km/h' },
    { key: 'dust', label: 'DUST DENSITY', color: '#c9783b', unit: '%' },
    { key: 'visibility', label: 'VISIBILITY · %', color: '#e8d2ac', unit: '%' },
  ];
  const pointsFor = (key) => data.map((item, index) => {
    const x = PADDING.left + (index / Math.max(1, data.length - 1)) * plotWidth;
    const maximum = key === 'wind' ? windMaxKmh : 100;
    const y = PADDING.top + (1 - item[key] / maximum) * plotHeight;
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="sandstorm-chart-wrap">
      <svg
        className="spice-chart sandstorm-atmospheric-chart"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label="Simulated wind speed, dust density and visibility forecast over four hours"
        preserveAspectRatio="none"
      >
        {[0, 1, 2, 3, 4].map((line) => {
          const y = PADDING.top + (plotHeight / 4) * line;
          return <line className="spice-chart__gridline" key={line} x1={PADDING.left} x2={WIDTH - PADDING.right} y1={y} y2={y} />;
        })}
        {series.map((item) => (
          <polyline
            key={item.key}
            points={pointsFor(item.key)}
            fill="none"
            stroke={item.color}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
        {series.flatMap((item) => data.map((point, index) => {
          const x = PADDING.left + (index / Math.max(1, data.length - 1)) * plotWidth;
          const maximum = item.key === 'wind' ? windMaxKmh : 100;
          const y = PADDING.top + (1 - point[item.key] / maximum) * plotHeight;
          return (
            <circle
              key={`${item.key}-${point.label}`}
              cx={x}
              cy={y}
              r="3"
              fill="#17110b"
              stroke={item.color}
              strokeWidth="2"
            >
              <title>{`${item.label} · ${point.label}: ${point[item.key]}${item.unit}`}</title>
            </circle>
          );
        }))}
        {data.map((item, index) => {
          const x = PADDING.left + (index / Math.max(1, data.length - 1)) * plotWidth;
          return <text className="spice-chart__axis-label" key={item.label} x={x} y={HEIGHT - 9} textAnchor="middle">{item.label}</text>;
        })}
      </svg>
      <div className="sandstorm-chart-legend">
        {series.map((item) => (
          <span key={item.key}>
            <i style={{ backgroundColor: item.color }} />
            {item.label}
            <strong>
              {data.length
                ? `${data[data.length - 1][item.key]}${item.unit}`
                : 'Unavailable'}
            </strong>
          </span>
        ))}
      </div>
    </div>
  );
}

export function HistoryChart({ type, data, label }) {
  if (type === 'regions') return <HorizontalBarChart data={data} label={label} />;
  if (type === 'count') return <CountChart data={data} label={label} />;
  return <BarChart data={data} label={label} />;
}
