import React, { useEffect, useState } from 'react';
import { BookOpen, Check, SlidersHorizontal } from 'lucide-react';
import { useRefreshOnFocus } from '../../shared/useSnapshot';
import { formatDate, kcal } from '../../shared/dateUtils';
import RoutineStatus, { completionMessage } from '../../shared/RoutineStatus';
import { canReplace, loggedCalories } from '../../shared/routine';
import Modal from '../../shared/Modal';
import { healthApi, mealApi, workoutApi } from '../../shared/api';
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
  const [editing, setEditing] = useState(false);
  const [failed, setFailed] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const plan = plans[index];
  const active = plans[0]?.can_complete;
  const locked = active && !canReplace(plans[0]);
  const pending = plan?.items.filter(row => !row.completed) || [];
  const done = plan?.items.filter(row => row.completed) || [];
  const logged = loggedCalories(plan);
  const waitingForWorkout = locked && plans[0].items.every(item => item.completed);
  const dirty = budget !== String(plans[0]?.budget_vnd ?? 150000) || preference !== (plans[0]?.preference || 'none');
  useRefreshOnFocus(load, !!busy || editing || index !== 0 || (!active && dirty));

  async function load() {
    setBusy('load');
    setFailed(false);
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
      setStreak(activity);
      setHistoryOpen(false);
      if (history.length) {
        setBudget(String(history[0].budget_vnd));
        setPreference(history[0].preference);
      }
    } catch (e) { setFailed(true); setError(e.message); }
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
      setEditing(false);
      await load();
      setNotice('Saved a new plan for today.');
    } catch (e) {
      if (e.status === 409) {
        setEditing(false);
        await load();
      }
      setError(e.message);
    }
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
      await load();
      setNoMatch(false);
      setNotice(completionMessage(saved, 'Meal'));
    } catch (e) {
      if (e.status === 409) await load();
      setError(e.status === 409 ? 'The plan changed. Your meals have been refreshed.' : e.message);
    } finally { setBusy(''); }
  }

  if (busy === 'load') return <p role="status">Loading your meals…</p>;
  const missing = !estimate?.measurement_id;
  const needsProfile = estimate?.tdee_missing_fields?.length > 0;

  if (failed) return <section><p className="error" role="alert">{error}</p>
    <button className="secondary" onClick={load}>Retry</button></section>;

  function preferences(open) {
    setEditing(open);
    setError('');
    setNotice('');
    setNoMatch(false);
    setPreference(plans[0]?.preference || 'none');
    setBudget(String(plans[0]?.budget_vnd ?? 150000));
  }

  const feedback = <>
    {error && <p className="error" role="alert">{error}</p>}
    {notice && <p className={noMatch ? 'warning' : 'success'} role="status">{notice}</p>}
  </>;
  const generator = estimate?.tdee ? (
    <form className="generator" onSubmit={generate}>
      <p>Three different dishes within ±10% of your estimated TDEE ({kcal(estimate.tdee)} kcal). Workout goals do not change this target.</p>
      <label htmlFor="meal-budget">Daily budget (VND)</label>
      <input id="meal-budget" required type="number" min="1" max="2147483647" step="1"
        disabled={!!busy} value={budget} onChange={e => setBudget(e.target.value)} />
      <label htmlFor="meal-pref">Preference</label>
      <select id="meal-pref" disabled={!!busy} value={preference} onChange={e => setPreference(e.target.value)}>
        <option value="none">No preference</option>
        <option value="vegetarian">Vegetarian</option>
      </select>
      {active && <p className="warning">You can change today’s menu until you log your first meal.</p>}
      {editing && feedback}
      <button disabled={!!busy}>{busy === 'generate' ? 'Finding meals…' : 'Generate plan'}</button>
    </form>
  ) : (
    <div className="generator">
      <p>{missing ? 'Save a measurement first.' : needsProfile ? 'Complete your health profile first.' : 'Check your latest measurement and profile.'}</p>
      <button className="secondary" onClick={() => onNavigate(needsProfile ? 'profile' : 'measurements')}>
        {needsProfile ? 'Open health profile' : 'Open progress'}
      </button>
    </div>
  );

  return (
    <div className="stack nutrition">
      <header className="page-head">
        <h1>Meals</h1>
        <div className="heading-actions">
          <button className="secondary" onClick={() => onNavigate('foods')}><BookOpen size={16} /> Food catalog</button>
          {!active && plans.length > 0 && <button className="secondary" onClick={() => setHistoryOpen(!historyOpen)}>{historyOpen ? 'Hide history' : 'History'}</button>}
          {active && <button onClick={() => preferences(true)} disabled={!!busy || locked}><SlidersHorizontal size={16} /> Preferences</button>}
        </div>
      </header>
      <RoutineStatus state={streak} />
      {waitingForWorkout ? (
        <div className="meal-heading">
          <strong>All meals logged. Finish your workout to start the next day.</strong>
          <button onClick={() => onNavigate('workouts')}>Go to workouts</button>
        </div>
      ) : locked && <small>Meals logged. You can change preferences on the next day.</small>}
      {editing ? <Modal title="Regenerate meals" onClose={() => preferences(false)} busy={!!busy}>
        {generator}
      </Modal> : feedback}
      {!active && <section className="profile"><h2>Plan today’s meals</h2>{generator}</section>}
      {plan && (active || historyOpen) && (
        <section>
          <div className="meal-heading">
            <h2>{plan.can_complete ? 'Today’s plan' : 'History'} · {formatDate(plan.service_date)}</h2>
            {index > 0 && <button disabled={!!busy} className="secondary" onClick={() => { setIndex(index - 1); setNotice(''); }}>Newer plan</button>}
            {(more || index < plans.length - 1) && <button disabled={!!busy} className="secondary" onClick={older}>Older plan</button>}
          </div>
          <div className="meal-totals">
            <div><span>Calories logged / planned</span>
              <strong>{kcal(logged)} / {kcal(plan.total_kcal)} kcal</strong>
              <progress className="energy" aria-label="Calories logged" value={logged} max={plan.total_kcal} />
            </div>
            <div><span>Estimated cost</span>
              <strong>{plan.total_price_vnd.toLocaleString('en-US')} / {money(plan.budget_vnd)}</strong>
              <progress aria-label="Budget used" value={plan.total_price_vnd} max={plan.budget_vnd} />
            </div>
          </div>
          <div className="meal-heading plan-info">
            <span>{plan.preference === 'vegetarian' ? 'Vegetarian' : 'No preference'}</span>
            <span>{done.length} of 3 complete</span>
            <span>Daily target · {kcal(plan.target_kcal)} kcal</span>
            {plan.can_complete ? <span>Daily goal streak · {streak.current_streak} {streak.current_streak === 1 ? 'day' : 'days'}</span>
              : <span>Read-only</span>}
          </div>
          <div className="dish-grid">
            {(plan.can_complete ? pending : plan.items).map(item => (
              <article className="dish" key={item.id}>
                <FoodImage src={item.image_url} name={item.food_name} />
                <div className="dish-info">
                  <strong className="slot">{item.slot}</strong>
                  <h3>{item.food_name}</h3>
                  <span>{item.quantity} × {item.portion_desc}</span>
                  <b>{kcal(item.calories)} kcal · {money(item.price_vnd)}</b>
                  <details>
                    <summary>Nutrition & sources</summary>
                    <p>Protein {item.protein_g} g · Carbs {item.carbs_g} g · Fat {item.fat_g} g</p>
                    <p>{item.nutrition_source}</p><p>{item.price_source}</p>
                  </details>
                  {item.completed ? <strong className="meal-badge"><Check size={16} /> Completed</strong>
                    : plan.can_complete && <button disabled={!!busy} onClick={() => complete(item)}>
                      {busy === item.id ? 'Saving…' : 'Mark complete'}
                    </button>}
                </div>
              </article>
            ))}
          </div>
          {plan.can_complete && done.length > 0 && <details className="completed-meals">
            <summary>Completed meals · {kcal(logged)} kcal</summary>
            {done.map(item => <div className="preview-row" key={item.id}>
              <FoodImage src={item.image_url} name={item.food_name} />
              <div><small className="slot">{item.slot}</small><strong>{item.food_name}</strong>
                <small>{kcal(item.calories)} kcal · {money(item.price_vnd)}</small>
                <details><summary>Nutrition & sources</summary>
                  <p>{item.portion_desc} · Protein {item.protein_g} g · Carbs {item.carbs_g} g · Fat {item.fat_g} g</p>
                  <p>{item.nutrition_source}</p><p>{item.price_source}</p>
                </details>
              </div>
            </div>)}
          </details>}
          <small>Yesterday’s dishes are excluded. Replacing a menu favors different dishes. Prices and images are illustrative.</small>
        </section>
      )}
    </div>
  );
}
