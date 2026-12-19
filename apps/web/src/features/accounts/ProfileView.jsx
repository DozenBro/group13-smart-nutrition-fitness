import React, { useEffect, useState } from 'react';
import { profileApi } from '../../shared/api';
import { formatVietnamDateTime } from '../../shared/dateUtils';

const ACTIVITY_OPTIONS = [
  { value: 'sedentary', label: 'Sedentary (little or no exercise)' },
  { value: 'lightly_active', label: 'Lightly active (1–3 days/week)' },
  { value: 'moderately_active', label: 'Moderately active (3–5 days/week)' },
  { value: 'active', label: 'Active (6–7 days/week)' },
  { value: 'very_active', label: 'Very active (intense daily exercise)' },
];

export default function ProfileView() {
  const [savedProfile, setSavedProfile] = useState(null);
  const [ageYears, setAgeYears] = useState('');
  const [sex, setSex] = useState('');
  const [activityLevel, setActivityLevel] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function loadProfile() {
    setLoading(true);
    setLoadError('');
    try {
      const data = await profileApi.get();
      setSavedProfile(data);
      setAgeYears(data.age_years != null ? String(data.age_years) : '');
      setSex(data.sex_for_equation || '');
      setActivityLevel(data.activity_level || '');
    } catch (e) {
      setLoadError(e.message || 'Unable to load profile.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProfile();
  }, []);

  async function handleSave(event) {
    event.preventDefault();
    if (saving) return;
    setError('');
    setMessage('');

    if (ageYears.trim() === '' || !sex || !activityLevel) {
      setError('All three fields (age, sex, and activity level) are required.');
      return;
    }

    const parsedAge = Number(ageYears);
    if (!Number.isInteger(parsedAge) || parsedAge < 19 || parsedAge > 78) {
      setError('Age must be a whole number between 19 and 78.');
      return;
    }

    setSaving(true);
    try {
      const updated = await profileApi.update({
        age_years: parsedAge,
        sex_for_equation: sex,
        activity_level: activityLevel,
      });
      setSavedProfile(updated);
      setMessage('Profile saved.');
    } catch (e) {
      setError(e.message || 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p role="status">Loading profile…</p>;
  }

  if (loadError) return <section><p className="error" role="alert">{loadError}</p>
    <button className="secondary" onClick={loadProfile}>Retry</button></section>;

  const changed = ageYears !== String(savedProfile.age_years ?? '') ||
    sex !== (savedProfile.sex_for_equation || '') || activityLevel !== (savedProfile.activity_level || '');

  return (
    <section className="profile" aria-labelledby="profile-form-title">
      <h1 id="profile-form-title">Health profile</h1>
      <p className="muted">We use these details and your latest measurement to estimate daily energy needs (TDEE).</p>
      <form onSubmit={handleSave} onChange={() => { setMessage(''); setError(''); }} noValidate>
        <label htmlFor="age_years">Age <span>years (19–78)</span></label>
        <input
          id="age_years"
          type="number"
          min="19"
          max="78"
          step="1"
          placeholder="For example, 25"
          value={ageYears}
          onChange={(e) => setAgeYears(e.target.value)}
          disabled={saving}
        />

        <label htmlFor="sex_for_equation">Sex (for TDEE equation)</label>
        <select
          id="sex_for_equation"
          value={sex}
          onChange={(e) => setSex(e.target.value)}
          disabled={saving}
        >
          <option value="">-- Select sex --</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
        </select>

        <label htmlFor="activity_level">Activity level</label>
        <select
          id="activity_level"
          value={activityLevel}
          onChange={(e) => setActivityLevel(e.target.value)}
          disabled={saving}
        >
          <option value="">-- Select activity level --</option>
          {ACTIVITY_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>

        <button type="submit" disabled={saving || !changed}>
          {saving ? 'Saving…' : 'Save changes'}
        </button>
      </form>

      {error && <p role="alert" className="error">{error}</p>}
      {message && <p role="status" className="success">{message}</p>}
      {savedProfile.updated_at && <small>Last updated {formatVietnamDateTime(savedProfile.updated_at)} (UTC+7)</small>}
    </section>
  );
}
