import React, { useEffect, useState } from 'react';
import { healthApi, mealApi, workoutApi } from '../api';
import { FoodImage, money } from './FoodImage';

export default function MealsView({ onNavigate }) {
  const [budget, setBudget] = useState('150000');
  const [preference, setPreference] = useState('none');
  const [estimate, setEstimate] = useState(null);
  const [streak, setStreak] = useState(null);
  const [plans, setPlans] = useState([]);
  const [index, setIndex] = useState(0);
  const [more, setMore] = useState(false);
  const [busy, setBusy] = useState('load');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [noMatch, setNoMatch] = useState(false);
  const plan = plans[index];

  async function load() {
    setBusy('load');
    setError('');
    setNotice('');
    try {
      const [health, history, activity] = await Promise.all([
        healthApi.estimate(), mealApi.history(), workoutApi.getStreak(),
      ]);
      setEstimate(health);
      setPlans(history);
      setMore(history.length === 10);
      setIndex(0);
      setStreak(activity.current_streak);
      if (history.length) {
        setBudget(String(history[0].budget_vnd));
        setPreference(history[0].preference);
      }
    } catch (e) { setError(e.message); }
    finally { setBusy(''); }
  }

  useEffect(() => { load(); }, []);

  async function generate(event) {
    event.preventDefault();
    if (busy) return;
    setBusy('generate');
    setError('');
    setNotice('');
    try {
      const saved = await mealApi.generate(Number(budget), preference);
      setNoMatch(saved.status === 'no_match');
      if (saved.status === 'no_match') {
        setNotice(saved.detail + (plan ? ' Your saved plan is unchanged.' : ''));
        return;
      }
      setPlans([saved, ...plans.map(row => ({ ...row, can_complete: false }))]);
      setIndex(0);
      setNotice('Saved a new plan for today.');
    } catch (e) { setError(e.message); }
    finally { setBusy(''); }
  }

  async function older() {
    setError('');
    setNotice('');
    if (index < plans.length - 1) return setIndex(index + 1);
    setBusy('history');
    try {
      const rows = await mealApi.history(plan.id);
      setMore(rows.length === 10);
      if (rows.length) {
        setPlans([...plans, ...rows]);
        setIndex(index + 1);
      }
    } catch (e) { setError(e.message); }
    finally { setBusy(''); }
  }

  async function complete(item) {
    if (busy) return;
    setBusy(item.id);
    setError('');
    setNotice('');
    try {
      const saved = await mealApi.complete(item.id);
      setStreak(saved.current_streak);
      const items = plan.items.map(row => row.id === item.id ? { ...row, completed: true } : row);
      setPlans(plans.map(row => row.id === plan.id ? { ...row, items } : row));
      setNoMatch(false);
      setNotice(saved.already_completed ? 'Meal already recorded.' : 'Meal recorded.');
    } catch (e) { setError(e.message); }
    finally { setBusy(''); }
  }

  if (busy === 'load') return <p role="status">Loading your meals…</p>;
  const missing = !estimate?.measurement_id;
  const needsProfile = estimate?.tdee_missing_fields?.length > 0;

  return (
    <div className="nutrition">
      <section className="meal-controls">
        <div className="meal-heading">
          <h2>Daily meal planner</h2>
          {streak != null && <strong className="meal-badge">Activity streak · {streak} {streak === 1 ? 'day' : 'days'}</strong>}
          <button className="secondary" onClick={load} disabled={!!busy}>Reload</button>
        </div>
        {estimate?.tdee ? (
          <form className="meal-fields" onSubmit={generate}>
            <div className="energy-target">Estimated TDEE<strong>{estimate.tdee} kcal</strong></div>
            <label>Daily budget (VND)
              <input id="meal-budget" required type="number" min="1" max="2147483647" step="1"
                value={budget} onChange={e => setBudget(e.target.value)} />
            </label>
            <label>Preference
              <select id="meal-pref" value={preference} onChange={e => setPreference(e.target.value)}>
                <option value="none">No preference</option>
                <option value="vegetarian">Vegetarian</option>
              </select>
            </label>
            <button disabled={!!busy}>{busy === 'generate' ? 'Finding meals…' : 'Generate plan'}</button>
          </form>
        ) : estimate && (
          <div className="warning">
            {missing ? 'Save a measurement first. ' : needsProfile ? 'Complete your health profile first. ' : 'Check your latest measurement and profile. '}
            <button className="secondary" onClick={() => onNavigate(needsProfile ? 'profile' : 'measurements')}>
              {needsProfile ? 'Open health profile' : 'Open dashboard'}
            </button>
          </div>
        )}
        {estimate?.tdee && <small>Three different dishes within ±10% of TDEE. Prices are estimates. Only the latest plan for today can be completed.</small>}
        {error && <p className="error" role="alert">{error}</p>}
        {notice && <p className={noMatch ? 'warning' : 'success'} role="status">{notice}</p>}
      </section>
      {plan && (
        <section>
          <div className="meal-heading">
            <h2>{plan.can_complete ? 'Today' : 'History'} · {plan.service_date}</h2>
            {index > 0 && <button disabled={!!busy} className="secondary" onClick={() => { setIndex(index - 1); setNotice(''); }}>Newer plan</button>}
            {(more || index < plans.length - 1) && <button disabled={!!busy} className="secondary" onClick={older}>Older plan</button>}
          </div>
          <div className="meal-totals">
            <strong>{plan.total_kcal} / {plan.target_kcal} kcal</strong>
            <strong>{money(plan.total_price_vnd)} of {money(plan.budget_vnd)}</strong>
            <span>{plan.preference === 'vegetarian' ? 'Vegetarian' : 'No preference'}</span>
            <span>{plan.items.filter(i => i.completed).length} of 3 complete</span>
          </div>
          <div className="dish-grid">
            {plan.items.map(item => (
              <article className="dish" key={item.id}>
                <FoodImage src={item.image_url} />
                <div className="dish-info">
                  <strong className="slot">{item.slot}</strong>
                  <h3>{item.food_name}</h3>
                  <span>{item.quantity} × {item.portion_desc}</span>
                  <b>{item.calories} kcal · {money(item.price_vnd)}</b>
                  <details>
                    <summary>Nutrition & sources</summary>
                    <p>Protein {item.protein_g} g · Carbs {item.carbs_g} g · Fat {item.fat_g} g</p>
                    <p>{item.nutrition_source}</p><p>{item.price_source}</p>
                  </details>
                  {item.completed ? <strong className="meal-badge">✓ Completed</strong>
                    : plan.can_complete && <button disabled={!!busy} onClick={() => complete(item)}>
                      {busy === item.id ? 'Saving…' : 'Mark complete'}
                    </button>}
                </div>
              </article>
            ))}
          </div>
          <small>Closest calorie total first, then lowest cost, then food IDs. Photos illustrate the main ingredient. Dates use Vietnam time.</small>
        </section>
      )}
    </div>
  );
}
