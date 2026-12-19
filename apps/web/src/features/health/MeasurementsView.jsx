import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { healthApi, measurementApi } from '../../shared/api';
import { formatVietnamDateTime, kcal } from '../../shared/dateUtils';
import { useSnapshot } from '../../shared/useSnapshot';
import HistoryChart from './HistoryChart';
import LogMeasurement from './LogMeasurement';

const sources = { history: measurementApi.list, estimate: healthApi.estimate };

export default function MeasurementsView({ onGoToProfile }) {
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState('');
  const [data, refresh] = useSnapshot(sources, editing);
  if (!data) return <p role="status">Loading progress…</p>;

  const { history, estimate, errors } = data;
  const latest = history?.[0];
  const bmi = latest?.bmi ?? estimate?.bmi;
  const tdee = estimate?.tdee;

  return (
    <div className="stack">
      <header className="page-head">
        <h1>Progress</h1>
        <button onClick={() => { setMessage(''); setEditing(true); }}><Plus size={18} /> Log measurement</button>
      </header>
      {editing && <LogMeasurement initialHeight={latest?.height_cm} onClose={() => setEditing(false)}
        onSaved={row => {
          setEditing(false);
          setMessage('Measurement saved · ' + row.weight_kg + ' kg');
          refresh();
        }} />}
      {message && <p role="status" className="success">{message}</p>}
      {Object.keys(errors).length > 0 && <div className="error" role="alert">
        {Object.entries(errors).map(([key, error]) => <p key={key}>Couldn’t load {key}. {error}</p>)}
        <button className="link" onClick={refresh}>Retry</button>
      </div>}
      {history?.length === 0 && <section>
        <h2>Start your trend</h2>
        <p className="empty">Log your weight and height to calculate BMI and start tracking changes.</p>
      </section>}
      {bmi != null && <section className="metrics">
        {latest && <div><span>Latest weight</span><strong>{latest.weight_kg} <small>kg</small></strong>
          <small>Height {latest.height_cm} cm</small></div>}
        <div><span>Latest BMI</span><strong>{bmi.toFixed(2)}</strong><small>kg/m²</small></div>
        {tdee != null ? <div><span>Estimated TDEE</span><strong>{kcal(tdee)} <small>kcal/day</small></strong>
          <details><summary>Calculation details</summary>
            <small>Mifflin–St Jeor × activity factor · {tdee.toFixed(2)} kcal/day</small>
          </details></div> : estimate && <div><span>Estimated TDEE</span>
          {estimate.profile_complete
            ? <small>Unavailable. Check your latest measurement and profile.</small>
            : <button className="link" onClick={onGoToProfile}>Complete health profile</button>}
        </div>}
      </section>}
      {latest && <>
        <HistoryChart rows={history} />
        <section>
          <div className="section-heading"><h2>Measurement history</h2><small>{history.length} {history.length === 1 ? 'entry' : 'entries'} · newest first</small></div>
          <div className="table-scroll">
            <table aria-label="Measurement history">
              <thead><tr><th>Recorded (UTC+7)</th><th>Weight (kg)</th><th>Height (cm)</th><th>BMI</th></tr></thead>
              <tbody>{history.map(row => (
                <tr key={row.id}>
                  <td>{formatVietnamDateTime(row.created_at)}</td><td>{row.weight_kg}</td>
                  <td>{row.height_cm}</td><td>{row.bmi.toFixed(2)}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </section>
      </>}
    </div>
  );
}
