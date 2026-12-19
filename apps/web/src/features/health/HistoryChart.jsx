import React, { useEffect, useId, useRef, useState } from 'react';
import { formatVietnamDateTime, formatVietnamShortDate } from '../../shared/dateUtils';

export default function HistoryChart({ rows }) {
  const [metric, setMetric] = useState('weight_kg');
  const [active, setActive] = useState(null);
  const [width, setWidth] = useState(560);
  const host = useRef(null);
  const gradient = useId();
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(225, entry.contentRect.width)));
    observer.observe(host.current);
    return () => observer.disconnect();
  }, []);

  // Each point is one entry, including multiple measurements on the same day.
  const chronological = [...rows].reverse();
  const values = chronological.map(row => row[metric]);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const margin = Math.max(0.25, (max - min) * 0.2);
  const low = Math.max(0, min - margin);
  const high = max + margin;
  const unit = metric === 'weight_kg' ? 'kg' : 'BMI';
  const points = chronological.map((row, i) => ({
    row, id: row.id,
    x: 55 + (width - 85) * (rows.length === 1 ? 0.5 : i / (rows.length - 1)),
    y: 202 - (values[i] - low) / (high - low) * 180,
    label: formatVietnamDateTime(row.created_at) + ' · ' + values[i].toFixed(2) + ' ' + unit,
  }));
  const path = points.map(({ x, y }) => x + ',' + y).join(' ');
  const tip = points.find(p => p.id === active);
  const interval = Math.ceil((rows.length - 1) / Math.max(1, Math.floor((width - 85) / 86))) || 1;

  return (
    <section>
      <div className="section-heading">
        <h2>Measurement trend</h2>
        <div className="tabs">
          {['weight_kg', 'bmi'].map(key => (
            <button key={key} className="tab" aria-pressed={metric === key}
              onClick={() => setMetric(key)}>{key === 'bmi' ? 'BMI' : 'Weight (kg)'}</button>
          ))}
        </div>
      </div>
      <div ref={host} className="trend">
        <svg viewBox={'0 0 ' + width + ' 240'} aria-label={unit + ' by entry, oldest first'}>
          <defs><linearGradient id={gradient} x2="0" y2="1">
            <stop offset="0%" stopColor="var(--teal)" stopOpacity=".15" />
            <stop offset="100%" stopColor="var(--teal)" stopOpacity=".01" />
          </linearGradient></defs>
          {[0, 1, 2, 3, 4].map(i => (
            <g key={i} transform={'translate(0 ' + (202 - 45 * i) + ')'}>
              <line x1="55" x2={width - 16} stroke="#dfe6e5" strokeDasharray="4 5" />
              <text x="46" y="4" textAnchor="end">{Number((low + (high - low) * i / 4).toFixed(high > 999 ? 0 : 2))}</text>
            </g>
          ))}
          <polygon points={points[0].x + ',202 ' + path + ' ' + points.at(-1).x + ',202'} fill={'url(#' + gradient + ')'} />
          <polyline points={path} fill="none" stroke="var(--teal)" strokeWidth="2.5" strokeLinejoin="round" />
          {points.map(({ x, y, row, id, label }, i) => (
            <g key={id}>
              <circle cx={x} cy={y} r={id === active ? 6 : 4} fill="var(--teal)" stroke="white" strokeWidth="1.5" />
              <circle cx={x} cy={y} r="10" fill="transparent" tabIndex="0" aria-label={label} role="img"
                onPointerEnter={() => setActive(id)} onPointerLeave={() => setActive(null)}
                onFocus={() => setActive(id)} onBlur={() => setActive(null)} />
              {((i % interval === 0 && i <= rows.length - 1 - interval) || i === rows.length - 1) &&
                <text x={x} y="230" textAnchor="middle">{formatVietnamShortDate(row.created_at)}</text>}
            </g>
          ))}
        </svg>
        {tip && <div role="tooltip" style={{ '--x': tip.x + 'px', top: tip.y }}>{tip.label}</div>}
      </div>
      <small>{rows.length === 1 ? 'Log another measurement to see your trend.' : 'One point per entry, oldest first · UTC+7'}</small>
    </section>
  );
}
