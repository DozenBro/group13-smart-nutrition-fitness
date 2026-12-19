import React, { useState } from 'react';
import { ArrowRight, Check, CookingPot, Dumbbell, Flame, Plus, Scale, Utensils } from 'lucide-react';
import { healthApi, mealApi, measurementApi, profileApi, workoutApi } from '../api';
import { formatDate, kcal } from '../dateUtils';
import { todaysMeals } from '../today';
import { useSnapshot } from '../useSnapshot';
import { FoodImage, money } from './FoodImage';
import { ExerciseIcon } from './ExerciseGuide';
import LogMeasurement from './LogMeasurement';

const sources = {
  profile: profileApi.get,
  measurements: measurementApi.list,
  estimate: healthApi.estimate,
  streak: workoutApi.getStreak,
  meals: () => todaysMeals(mealApi.history),
  workouts: async () => {
    try { return await workoutApi.getCurrentPlan(); }
    catch (e) { if (e.status !== 404) throw e; return null; }
  },
};

function Metrics({ data }) {
  const { meals, workouts, streak, measurements, estimate } = data;
  const target = estimate?.tdee;
  const latest = measurements?.[0];
  const sessions = workouts?.sessions || [];
  const done = sessions.filter(s => s.completed).length;
  return (
    <section className="metrics" aria-label="Daily summary">
      {meals && <div>
        <span><Utensils />Calories logged</span>
        <strong>{kcal(meals.logged)} <small>{target ? '/ ' + kcal(target) : ''} kcal</small></strong>
        {!target && <small>Daily target unavailable</small>}
        {target > 0 && <progress className="energy" aria-label="Calories logged" max={target} value={meals.logged} />}
      </div>}
      {workouts !== undefined && <div>
        <span><Dumbbell />Plan progress</span>
        {sessions.length > 0 && <strong>{done} <small>/ {sessions.length} sessions</small></strong>}
        {sessions.length ? <progress aria-label="Sessions completed" max={sessions.length} value={done} /> : <small>No active plan</small>}
      </div>}
      {streak && <div>
        <span><Flame className="flame" />Current streak</span>
        <strong>{streak.current_streak} <small>{streak.current_streak === 1 ? 'day' : 'days'}</small></strong>
        <small>{streak.active_today ? 'Active today' : 'No activity yet today'}</small>
      </div>}
      {latest && <div>
        <span><Scale />Latest weight</span>
        <strong>{latest.weight_kg} <small>kg</small></strong>
        <small>BMI {latest.bmi.toFixed(2)}</small>
      </div>}
    </section>
  );
}

function ExercisePreview({ item }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="preview-row">
      {item.image_url && !failed
        ? <img src={item.image_url} referrerPolicy="no-referrer" alt="" onError={() => setFailed(true)} />
        : <div className="preview-icon"><ExerciseIcon title={item.exercise_name} /></div>}
      <div><strong>{item.exercise_name}</strong>
        <small>{item.sets} × {item.reps ? item.reps + ' reps' : item.duration_seconds + ' sec'} · Rest {item.rest_seconds}s</small>
      </div>
    </div>
  );
}

export default function TodayView({ navigate }) {
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [data, refresh] = useSnapshot(sources, editing || !!busy);
  if (!data) return <p role="status">Loading today…</p>;

  const { profile, measurements, estimate, streak, workouts, meals, errors } = data;
  const needsProfile = profile && !(profile.age_years && profile.sex_for_equation && profile.activity_level);
  const needsLog = measurements?.length === 0;
  const next = workouts?.sessions.find(session => !session.completed);
  const plan = meals?.plan;

  async function record(key, action) {
    if (busy) return;
    setBusy(key);
    setFeedback(null);
    try {
      const result = await action();
      setFeedback({ text: result.already_completed ? 'Already recorded.' : key === 'workout' ? 'Session recorded.' : 'Meal recorded.' });
    } catch (e) {
      setFeedback({ error: true, text: e.message });
    } finally {
      await refresh();
      setBusy('');
    }
  }

  return (
    <div className="stack">
      <header className="page-head">
        <div><h1>Today</h1><small>{formatDate(streak?.as_of || new Date())} · Vietnam time</small></div>
        {!needsLog && <button onClick={() => setEditing(true)}><Plus size={17} /> Log weight</button>}
      </header>
      {editing && <LogMeasurement initialHeight={measurements?.[0]?.height_cm} onClose={() => setEditing(false)}
        onSaved={() => { setEditing(false); setFeedback({ text: 'Measurement saved.' }); refresh(); }} />}
      {feedback && <p role={feedback.error ? 'alert' : 'status'} className={feedback.error ? 'error' : 'success'}>{feedback.text}</p>}
      {Object.keys(errors).length > 0 && <div className="error" role="alert">
        Couldn’t load {Object.keys(errors).join(', ')}. <button className="link" onClick={refresh} disabled={!!busy}>Retry</button>
      </div>}
      {needsProfile || needsLog ? (
        <section className="setup">
          <div><h2>Set up your daily target</h2>
            <p>Your health profile and latest measurement give us your estimated daily calorie needs.</p>
          </div>
          {needsProfile && <button onClick={() => navigate('profile')}>Complete health profile <ArrowRight size={16} /></button>}
          {needsLog && <button className={needsProfile ? 'secondary' : ''} onClick={() => setEditing(true)}>Log measurement</button>}
        </section>
      ) : <Metrics data={data} />}
      <div className="today-grid">
        {workouts !== undefined && <section>
          <div className="section-heading">
            <h2>Next workout</h2>
            <button className="link" onClick={() => navigate('workouts')}>Workouts <ArrowRight size={15} /></button>
          </div>
          {next ? <>
            <div className="session-lead">
              <span className="badge">Day {next.day_number}</span>
              <h3>{next.title}</h3><small>{next.items.length} exercises</small>
            </div>
            {next.items.slice(0, 3).map(item => <ExercisePreview key={next.id + '-' + item.position} item={item} />)}
            {next.items.length > 3 && <button className="link" onClick={() => navigate('workouts')}>
              See all {next.items.length} exercises</button>}
            <footer><button disabled={!!busy} onClick={() => record('workout', () => workoutApi.completeSession(next.id))}>
              <Check size={16} /> {busy === 'workout' ? 'Saving…' : 'Complete session'}
            </button></footer>
          </> : <div className="empty-action"><Dumbbell />
            <h3>{workouts ? 'All sessions complete' : 'Choose a workout goal'}</h3>
            <button className="secondary" onClick={() => navigate('workouts')}>{workouts ? 'Review plan' : 'Plan workouts'}</button>
          </div>}
        </section>}
        {meals && <section>
          <div className="section-heading">
            <h2>Today’s meals</h2>
            <button className="link" onClick={() => navigate('meals')}>Meals <ArrowRight size={15} /></button>
          </div>
          {plan ? <>
            {plan.items.map(item => (
              <div className="preview-row" key={item.id}>
                <FoodImage src={item.image_url} name={item.food_name} />
                <div><small className="slot">{item.slot}</small><strong>{item.food_name}</strong>
                  <small>{kcal(item.calories)} kcal · {money(item.price_vnd)}</small>
                </div>
                {item.completed ? <span className="recorded" role="img" aria-label={item.slot + ' completed'}><Check size={19} /></span>
                  : <button className="icon-button" disabled={!!busy} aria-label={'Complete ' + item.slot}
                      title={'Complete ' + item.slot} onClick={() => record(item.id, () => mealApi.complete(item.id))}>
                    <Check size={18} />
                  </button>}
              </div>
            ))}
            <footer><small>{kcal(plan.total_kcal)} kcal planned · {money(plan.total_price_vnd)}</small></footer>
          </> : <div className="empty-action"><CookingPot /><h3>No meals planned yet</h3>
            <button className="secondary" onClick={() => navigate('meals')}>{estimate?.tdee ? 'Plan meals' : 'Explore meals'}</button>
          </div>}
        </section>}
      </div>
      {(next || plan) && <small>Logging a meal or workout counts toward your streak. Completions are final.</small>}
    </div>
  );
}
