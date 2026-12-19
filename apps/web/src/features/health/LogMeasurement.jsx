import React, { useState } from 'react';
import { measurementApi } from '../../shared/api';
import Modal from '../../shared/Modal';

export default function LogMeasurement({ initialHeight, onClose, onSaved }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    if (saving) return;
    const fields = new FormData(event.currentTarget);
    setSaving(true);
    setError('');
    try {
      const row = await measurementApi.create(Number(fields.get('weight')), Number(fields.get('height')));
      onSaved(row);
    } catch (e) {
      setError(e.message);
      setSaving(false);
    }
  }

  return (
    <Modal title="Log measurement" busy={saving} onClose={onClose}>
      <form onSubmit={submit}>
        <label htmlFor="weight">Weight <span>kg</span></label>
        <input id="weight" name="weight" type="number" inputMode="decimal" step="0.01" required
          placeholder="For example, 70" disabled={saving} />
        <label htmlFor="height">Height <span>cm</span></label>
        <input id="height" name="height" type="number" inputMode="decimal" step="0.01" required
          placeholder="For example, 175" defaultValue={initialHeight} disabled={saving} />
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save measurement'}</button>
      </form>
    </Modal>
  );
}
