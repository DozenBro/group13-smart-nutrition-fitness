import React, { useState } from 'react';
import { ArrowRight, Check, CookingPot, Dumbbell, Flame, Plus, Scale, Utensils } from 'lucide-react';
import { healthApi, mealApi, measurementApi, profileApi, workoutApi } from '../../shared/api';
import { formatDate, kcal } from '../../shared/dateUtils';
import RoutineStatus, { completionMessage } from '../../shared/RoutineStatus';
import { canTrain, todaysMeals } from '../../shared/routine';
import { useSnapshot } from '../../shared/useSnapshot';
import { FoodImage, money } from '../nutrition/FoodImage';
import { ExerciseIcon } from '../workouts/ExerciseGuide';
import LogMeasurement from '../health/LogMeasurement';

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
  const target = meals?.plan?.target_kcal ?? estimate?.tdee;
  const latest = measurements?.[0];
  const sessions = workouts?.sessions || [];
  const done = sessions.filter(s => s.completed).length;
  return (
    <section className="metrics" aria-label="Daily summary">
      {meals && <div>
        <span><Utensils />Plan calories logged</span>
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
        <span><Flame className="flame" />Daily goal streak</span>
        <strong>{streak.current_streak} <small>{streak.current_streak === 1 ? 'day' : 'days'}</small></strong>
        <small>{streak.current_streak ? 'Consecutive days complete' : 'Finish all daily goals'}</small>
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
  const pending = plan?.items.filter(item => !item.completed) ?? [];

  async function record(key, action) {
    if (busy) return;
    setBusy(key);
    setFeedback(null);
    try {
      const result = await action();
      setFeedback({ text: completionMessage(result, key === 'workout' ? 'Workout' : 'Meal') });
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
        <div><h1>Today</h1><small>Local demo · Server date {formatDate(streak?.real_date || new Date())} (UTC+7)</small></div>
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
      <RoutineStatus state={streak} />
      <div className="today-grid">
        {workouts !== undefined && <section>
          <div className="section-heading">
            <h2>{streak?.day_type === 'rest' ? 'Rest day' : streak?.workout_completed ? 'Workout complete' : 'Next workout'}</h2>
            <button className="link" onClick={() => navigate('workouts')}>Workouts <ArrowRight size={15} /></button>
          </div>
          {streak && !canTrain(streak) ? <div className="empty-action">
            <Check />
            <h3>{streak.day_type === 'rest' ? 'No workout required' : 'Workout recorded for this day'}</h3>
            <button className="secondary" onClick={() => navigate('workouts')}>View schedule</button>
          </div> : next ? <>
            <div className="session-lead">
              <span className="badge">{next.title}</span>
              <small>{next.items.length} exercises</small>
            </div>
            {next.items.slice(0, 3).map(item => <ExercisePreview key={next.id + '-' + item.position} item={item} />)}
            {next.items.length > 3 && <button className="link" onClick={() => navigate('workouts')}>
              See all {next.items.length} exercises</button>}
            <footer><button disabled={!!busy || !canTrain(streak)} onClick={() => record('workout', () => workoutApi.completeSession(next.id))}>
              <Check size={16} /> {busy === 'workout' ? 'Saving…' : 'Complete session'}
            </button></footer>
          </> : <div className="empty-action"><Dumbbell />
            <h3>{workouts ? 'All sessions complete' : 'Choose a workout goal'}</h3>
            <button className="secondary" onClick={() => navigate('workouts')}>{workouts ? 'Start another plan' : 'Plan workouts'}</button>
          </div>}
        </section>}
        {meals && <section>
          <div className="section-heading">
            <h2>Today’s meals</h2>
            <button className="link" onClick={() => navigate('meals')}>Meals <ArrowRight size={15} /></button>
          </div>
          {plan ? <>
            {pending.length === 0 && <div className="empty-action"><Check /><h3>All three meals recorded</h3>
              <button className="secondary" onClick={() => navigate('meals')}>Review meals</button></div>}
            {pending.map(item => (
              <div className="preview-row" key={item.id}>
                <FoodImage src={item.image_url} name={item.food_name} />
                <div><small className="slot">{item.slot}</small><strong>{item.food_name}</strong>
                  <small>{kcal(item.calories)} kcal · {money(item.price_vnd)}</small>
                </div>
                <button className="icon-button" disabled={!!busy} aria-label={'Complete ' + item.slot}
                      title={'Complete ' + item.slot} onClick={() => record(item.id, () => mealApi.complete(item.id))}>
                    <Check size={18} />
                </button>
              </div>
            ))}
            <footer><small>{kcal(plan.total_kcal)} kcal planned · {money(plan.total_price_vnd)}</small></footer>
          </> : <div className="empty-action"><CookingPot /><h3>No meals planned yet</h3>
            <button className="secondary" onClick={() => navigate('meals')}>{estimate?.tdee ? 'Plan meals' : 'Explore meals'}</button>
          </div>}
        </section>}
      </div>
      {(next || plan) && <small>Only the current plan contributes to the calorie counter. View earlier meals in Meals → History.</small>}
    </div>
  );
}
