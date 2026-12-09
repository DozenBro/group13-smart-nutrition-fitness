import React, { useEffect, useState } from 'react';
import { healthApi, measurementApi } from '../api';
import { formatVietnamDateTime } from '../dateUtils';
import HistoryChart from './HistoryChart';

const FIELD_LABELS = {
  age_years: 'Age (19–78)',
  sex_for_equation: 'Sex',
  activity_level: 'Activity level',
};

export default function MeasurementsView({ onSessionExpired, onGoToProfile }) {
  const [rows, setRows] = useState([]);
  const [estimate, setEstimate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [historyError, setHistoryError] = useState('');
  const [estimateError, setEstimateError] = useState('');
  const [retryingEstimate, setRetryingEstimate] = useState(false);
  const [saving, setSaving] = useState(false);
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function loadDashboard() {
    setLoading(true);
    setHistoryError('');
    setEstimateError('');
    try {
      const [historyRes, estimateRes] = await Promise.allSettled([
        measurementApi.list(),
        healthApi.estimate(),
      ]);

      if (
        (historyRes.status === 'rejected' && historyRes.reason?.status === 401) ||
        (estimateRes.status === 'rejected' && estimateRes.reason?.status === 401)
      ) {
        onSessionExpired();
        return;
      }

      if (historyRes.status === 'fulfilled') {
        setRows(historyRes.value);
        setHistoryLoaded(true);
      } else {
        setHistoryError(historyRes.reason?.message || 'Unable to load measurement history.');
      }

      if (estimateRes.status === 'fulfilled') {
        setEstimate(estimateRes.value);
      } else {
        setEstimate(null);
        setEstimateError(
          estimateRes.reason?.message || 'Estimated TDEE is temporarily unavailable.'
        );
      }
    } finally {
      setLoading(false);
    }
  }

  async function retryEstimate() {
    if (retryingEstimate) return;
    setRetryingEstimate(true);
    setEstimateError('');
    try {
      const estimateData = await healthApi.estimate();
      setEstimate(estimateData);
    } catch (e) {
      if (e.status === 401) {
        onSessionExpired();
        return;
      }
      setEstimate(null);
      setEstimateError(e.message || 'Estimated TDEE is still unavailable.');
    } finally {
      setRetryingEstimate(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  async function save(event) {
    event.preventDefault();
    if (saving) return;
    setMessage('');
    setError('');
    if (weight.trim() === '' || height.trim() === '') {
      setError('Enter both weight and height.');
      return;
    }
    setSaving(true);
    try {
      const row = await measurementApi.create(Number(weight), Number(height));
      setRows((previous) => [row, ...previous].slice(0, 30));
      setHistoryLoaded(true);
      setHistoryError('');
      setWeight('');
      setMessage('Measurement saved. Dashboard updated.');

      try {
        const updatedEstimate = await healthApi.estimate();
        setEstimate(updatedEstimate);
        setEstimateError('');
      } catch (estimateErr) {
        if (estimateErr.status === 401) {
          onSessionExpired();
          return;
        }
        setEstimate(null);
        setEstimateError(
          estimateErr.message ||
            'Measurement was saved, but the TDEE estimate could not be refreshed.'
        );
      }
    } catch (e) {
      if (e.status === 401) {
        onSessionExpired();
        return;
      }
      setError(e.message || 'Unable to save the measurement.');
    } finally {
      setSaving(false);
    }
  }

  const missingLabels = (estimate?.tdee_missing_fields || []).map(
    (f) => FIELD_LABELS[f] || f
  );

  // Per D-02: an unavailable estimate must leave saved BMI and history visible.
  const latestBmi = estimate?.bmi ?? (rows.length > 0 ? rows[0].bmi : null);
  const hasMeasurements = rows.length > 0 || estimate?.measurement_id != null;

  return (
    <div className="layout">
      <section className="entry" aria-labelledby="entry-title">
        <h2 id="entry-title">New measurement</h2>
        <form onSubmit={save} noValidate>
          <label htmlFor="weight">Weight <span>kg</span></label>
          <input
            id="weight"
            type="number"
            inputMode="decimal"
            step="0.01"
            placeholder="For example, 70"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            disabled={saving}
          />
          <label htmlFor="height">Height <span>cm</span></label>
          <input
            id="height"
            type="number"
            inputMode="decimal"
            step="0.01"
            placeholder="For example, 175"
            value={height}
            onChange={(e) => setHeight(e.target.value)}
            disabled={saving}
          />
          <button type="submit" disabled={saving || loading}>
            {saving ? 'Saving…' : 'Save measurement'}
          </button>
        </form>
        {error && <p role="alert" className="error">{error}</p>}
        {message && <p role="status" className="success">{message}</p>}
      </section>

      <section aria-labelledby="history-title">
        <div className="section-heading">
          <h2 id="history-title">Health dashboard &amp; history</h2>
          <button type="button" className="secondary" onClick={loadDashboard} disabled={loading || saving}>
            Reload
          </button>
        </div>

        {loading ? (
          <p role="status">Loading dashboard…</p>
        ) : (
          <>
            {historyError && <p role="alert" className="error">{historyError}</p>}

            <div className="metrics-grid">
              <div className="metric-card">
                <span className="metric-label">Latest BMI</span>
                {latestBmi != null ? (
                  <>
                    <strong className="metric-value">{Number(latestBmi).toFixed(2)}</strong>
                    <span className="metric-sub">kg / m²</span>
                  </>
                ) : historyError && !historyLoaded ? (
                  <p className="empty">Saved BMI could not be loaded.</p>
                ) : (
                  <p className="empty">Record your first measurement to see BMI.</p>
                )}
              </div>

              <div className="metric-card">
                <span className="metric-label">Estimated TDEE</span>
                {estimateError ? (
                  <div className="missing-prompt">
                    <p role="alert" className="warning" style={{ margin: 0 }}>
                      {estimateError}
                    </p>
                    <button
                      type="button"
                      className="secondary"
                      onClick={retryEstimate}
                      disabled={retryingEstimate}
                    >
                      {retryingEstimate ? 'Retrying…' : 'Retry estimate'}
                    </button>
                  </div>
                ) : estimate?.tdee != null ? (
                  <>
                    <strong className="metric-value">{estimate.tdee.toFixed(2)} kcal/day</strong>
                    <span className="metric-sub">Daily energy expenditure estimate</span>
                  </>
                ) : !hasMeasurements ? (
                  <p className="empty">Record your first measurement first.</p>
                ) : (
                  <div className="missing-prompt">
                    <p className="empty">
                      TDEE unavailable. Complete your profile:{' '}
                      <strong>{missingLabels.join(', ') || 'required fields'}</strong>.
                    </p>
                    <button type="button" className="secondary" onClick={onGoToProfile}>
                      Go to Health profile
                    </button>
                  </div>
                )}
              </div>
            </div>

            <HistoryChart rows={rows} />

            {!historyLoaded && historyError ? (
              <div className="missing-prompt">
                <p className="empty">Measurement history could not be loaded from the server.</p>
                <button type="button" className="secondary" onClick={loadDashboard}>
                  Try again
                </button>
              </div>
            ) : rows.length === 0 ? (
              <p className="empty">No measurements yet. Add your first record.</p>
            ) : (
              <div className="table-scroll">
                <table>
                  <caption>The 30 most recent records, newest first (UTC+7).</caption>
                  <thead>
                    <tr><th>Recorded at</th><th>kg</th><th>cm</th><th>BMI</th></tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr key={row.id}>
                        <td>{formatVietnamDateTime(row.created_at)}</td>
                        <td>{row.weight_kg}</td>
                        <td>{row.height_cm}</td>
                        <td>{row.bmi.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
