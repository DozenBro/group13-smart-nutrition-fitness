import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Check, Flame, Play, SlidersHorizontal } from 'lucide-react';
import { workoutApi } from '../api';
import { formatDate } from '../dateUtils';
import { useRefreshOnFocus } from '../useSnapshot';
import Modal from './Modal';
import {
  ExerciseModal, ExerciseThumb, GOAL_OPTIONS, formatGoalLabel, formatPrescription, parseExerciseInstructions,
} from './ExerciseGuide';

const DIFFICULTY_OPTIONS = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

const CATALOG_PAGE_SIZE = 24;

export default function WorkoutsView({ user }) {
  const [plan, setPlan] = useState(null);
  const [streak, setStreak] = useState(null);
  const [goal, setGoal] = useState('weight_loss');
  const [selectedDay, setSelectedDay] = useState(null);
  const [changing, setChanging] = useState(false);
  const catalogRequest = useRef(0);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [creating, setCreating] = useState(false);
  const [completingId, setCompletingId] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // Exercise catalog browser
  const [categories, setCategories] = useState([]);
  const [exercises, setExercises] = useState([]);
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [catalogError, setCatalogError] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [filterDiff, setFilterDiff] = useState('');
  const [filterGoal, setFilterGoal] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(CATALOG_PAGE_SIZE);
  const [showCatalog, setShowCatalog] = useState(false);

  // Unified detail + video modal
  const [modalState, setModalState] = useState(null);

  async function loadWorkoutData() {
    setLoading(true);
    setLoadFailed(false);
    setError('');
    try {
      const [streakData, catData] = await Promise.all([
        workoutApi.getStreak(),
        workoutApi.listCategories(),
      ]);
      setStreak(streakData);
      setCategories(catData);

      try {
        const current = await workoutApi.getCurrentPlan();
        setPlan(current);
        setGoal(current.goal);
        setSelectedDay(prev => {
          if (prev === 'all' || current.sessions.some(session => session.id === prev)) return prev;
          return current.sessions.find(session => !session.completed)?.id ?? 'all';
        });
      } catch (e) {
        if (e.status === 404) {
          setPlan(null);
          setSelectedDay(null);
        } else {
          throw e;
        }
      }
    } catch (e) {
      setLoadFailed(true);
      setError(e.message || 'Unable to load workout data.');
    } finally {
      setLoading(false);
    }
  }

  async function loadExercises(
    categoryValue = filterCat,
    difficultyValue = filterDiff,
    goalValue = filterGoal
  ) {
    const request = ++catalogRequest.current;
    setCatalogLoading(true);
    setCatalogError('');
    try {
      const data = await workoutApi.listExercises({
        category: categoryValue || undefined,
        difficulty: difficultyValue || undefined,
        goal: goalValue || undefined,
        limit: 200,
      });
      if (request !== catalogRequest.current) return;
      setExercises(data);
      setVisibleCount(CATALOG_PAGE_SIZE);
    } catch (e) {
      if (request !== catalogRequest.current) return;
      setCatalogError(e.message || 'Unable to load exercises.');
    } finally {
      if (request === catalogRequest.current) setCatalogLoading(false);
    }
  }

  useEffect(() => {
    loadWorkoutData();
  }, [user.id]);

  useEffect(() => {
    if (showCatalog) {
      loadExercises(filterCat, filterDiff, filterGoal);
    }
  }, [showCatalog, filterCat, filterDiff, filterGoal]);

  useRefreshOnFocus(() => {
    loadWorkoutData();
    if (showCatalog) loadExercises();
  }, loading || creating || !!completingId || changing || !!modalState);

  async function handleGeneratePlan(event) {
    event.preventDefault();
    if (creating) return;
    setCreating(true);
    setError('');
    setMessage('');
    try {
      const created = await workoutApi.createPlan(goal);
      setPlan(created);
      setSelectedDay(created.sessions[0]?.id ?? 'all');
      setChanging(false);
      setMessage(`Generated new ${formatGoalLabel(goal).toLowerCase()} workout plan.`);
    } catch (e) {
      setError(e.message || 'Unable to generate workout plan.');
    } finally {
      setCreating(false);
    }
  }

  async function handleComplete(sessionId) {
    if (completingId !== null) return;
    setCompletingId(sessionId);
    setError('');
    setMessage('');
    try {
      const res = await workoutApi.completeSession(sessionId);
      setPlan((prev) =>
        prev
          ? {
              ...prev,
              sessions: prev.sessions.map((s) =>
                s.id === sessionId ? { ...s, completed: true } : s
              ),
            }
          : prev
      );
      setStreak((prev) => ({
        ...(prev || {}),
        current_streak: res.current_streak,
        active_today: res.active_today,
        last_active_date: res.activity_date,
      }));
      setMessage(
        res.already_completed
          ? 'Session was already marked complete.'
          : `Session completed! Current streak: ${res.current_streak} day${res.current_streak === 1 ? '' : 's'}.`
      );
    } catch (e) {
      setError(e.message || 'Unable to complete session.');
    } finally {
      setCompletingId(null);
    }
  }

  function openPlanItemModal(session, item, initialTab = 'photo') {
    setModalState({
      initialTab,
      item: {
        title: item.exercise_name,
        subtitle: `Day ${session.day_number} · ${session.title}`,
        prescription: formatPrescription(item),
        instructions: item.instructions,
        image_url: item.image_url,
        video_url: item.video_url,
      },
    });
  }

  function openCatalogModal(ex, initialTab = 'photo') {
    setModalState({
      initialTab,
      item: {
        title: ex.name,
        subtitle: `${ex.category} · ${ex.difficulty}`,
        category: ex.category,
        difficulty: ex.difficulty,
        equipment: ex.equipment,
        goal_tags: ex.goal_tags,
        instructions: ex.instructions,
        image_url: ex.image_url,
        video_url: ex.video_url,
      },
    });
  }

  function resetCatalogFilters() {
    setFilterCat('');
    setFilterDiff('');
    setFilterGoal('');
    setSearchQuery('');
  }

  const totalSessions = plan?.sessions?.length || 0;
  const completedSessions = plan?.sessions?.filter((s) => s.completed).length || 0;

  const displayedSessions = useMemo(() => {
    if (!plan) return [];
    if (selectedDay === 'all') return plan.sessions;
    return plan.sessions.filter((s) => s.id === selectedDay);
  }, [plan, selectedDay]);

  const filteredExercises = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return exercises;
    return exercises.filter(
      (ex) =>
        ex.name.toLowerCase().includes(q) ||
        ex.equipment.toLowerCase().includes(q) ||
        ex.category.toLowerCase().includes(q) ||
        (ex.instructions && ex.instructions.toLowerCase().includes(q))
    );
  }, [exercises, searchQuery]);

  const visibleExercises = filteredExercises.slice(0, visibleCount);
  const hasCatalogFilters = Boolean(filterCat || filterDiff || filterGoal || searchQuery.trim());

  const generator = (
    <form onSubmit={handleGeneratePlan} className="generator">
      <p>Goals set the session template. Exercise selection does not use age or health history.</p>
      <label htmlFor="workout-goal">Workout goal</label>
      <select id="workout-goal" value={goal} onChange={event => setGoal(event.target.value)} disabled={creating}>
        {GOAL_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
      </select>
      {plan && <p className="warning">This replaces your active plan. Recorded activity still counts toward your streak.</p>}
      {error && <p className="error" role="alert">{error}</p>}
      <button type="submit" disabled={creating || loading}>
        {creating ? 'Generating…' : plan ? 'Replace with new plan' : 'Generate workout plan'}
      </button>
    </form>
  );

  return (
    <div className="stack">
      <header className="page-head">
        <h1>{showCatalog ? 'Exercise catalog' : 'Workouts'}</h1>
        <div className="heading-actions">
          <button className="secondary" onClick={() => { setShowCatalog(!showCatalog); setMessage(''); }}>
            <BookOpen size={16} /> {showCatalog ? 'Back to workouts' : 'Browse exercises'}
          </button>
          {plan && !showCatalog && !loadFailed && <button disabled={loading || !!completingId}
            onClick={() => { setGoal(plan.goal); setError(''); setChanging(true); }}>
            <SlidersHorizontal size={16} /> Change goal
          </button>}
        </div>
      </header>
      {changing && <Modal title="Change goal" onClose={() => { setChanging(false); setError(''); }} busy={creating}>
        {generator}
      </Modal>}
      {!showCatalog && (loading ? <p role="status">Loading workout plan…</p> : loadFailed ?
        <section><p role="alert" className="error">{error}</p>
          <button className="secondary" onClick={loadWorkoutData}>Retry</button>
        </section> : !plan ?
        <section className="profile"><h2>Build your workout plan</h2>{generator}</section> :
        <>
          <section className="plan-overview">
            <div><small>Active plan</small><h2>{formatGoalLabel(plan.goal)}</h2></div>
            <div><strong>{completedSessions} / {totalSessions} sessions</strong>
              <progress aria-label="Plan progress" max={totalSessions} value={completedSessions} />
            </div>
            <div><strong><Flame className="flame" size={17} /> {streak.current_streak} day streak</strong>
              <small>{streak.active_today ? 'Active today' : streak.last_active_date ? 'Last active ' + formatDate(streak.last_active_date) : 'No activity yet'}</small>
            </div>
          </section>
          {error && !changing && <p className="error" role="alert">{error}</p>}
          {message && <p className="success" role="status">{message}</p>}
          <section className="training">
            {plan.selection_rule && (
              <details className="rule-details">
                <summary>How this plan was built</summary>
                <p>{plan.template} · {plan.selection_rule}</p>
                <p>Goals set the session template. Exercise selection does not use age or health history.</p>
              </details>
            )}

            <div className="day-selector-bar" role="group" aria-label="Filter workout days">
              <button
                type="button"
                aria-pressed={selectedDay === 'all'}
                className={selectedDay === 'all' ? 'day-pill active' : 'day-pill'}
                onClick={() => setSelectedDay('all')}
              >
                All days ({totalSessions})
              </button>
              {plan.sessions.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={selectedDay === s.id}
                  className={[
                    'day-pill',
                    selectedDay === s.id ? 'active' : '',
                    s.completed ? 'done' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => setSelectedDay(s.id)}
                >
                  {s.completed && <Check size={15} />}Day {s.day_number}
                </button>
              ))}
            </div>

            <div className={selectedDay === 'all' ? 'sessions-grid' : 'sessions-grid single-day'}>
              {displayedSessions.map((s) => (
                <article
                  key={s.id}
                  className={s.completed ? 'session-card completed' : 'session-card'}
                >
                  <div className="session-card-header">
                    <div>
                      <span className="day-eyebrow">Day {s.day_number} · {s.items.length} exercises</span>
                      <h3 className="session-title">{s.title}</h3>
                    </div>
                    {s.completed ? (
                      <span className="badge active"><Check size={15} /> Completed</span>
                    ) : (
                      <button
                        type="button"
                        disabled={completingId !== null}
                        onClick={() => handleComplete(s.id)}
                      >
                        {completingId === s.id ? 'Saving…' : 'Mark complete'}
                      </button>
                    )}
                  </div>

                  <ol className="workout-exercise-list">
                    {s.items.map((item) => {
                      const parsed = parseExerciseInstructions(item.instructions);
                      const prescription = formatPrescription(item);
                      return (
                        <li key={item.position} className="workout-exercise-row">
                          <ExerciseThumb
                            src={item.image_url}
                            alt={item.exercise_name}
                            className="plan-thumb"
                            hasVideo={Boolean(item.video_url)}
                            onClick={() => openPlanItemModal(s, item, 'photo')}
                          />

                          <div className="workout-exercise-body">
                            <div className="exercise-title-line">
                              <span className="exercise-step-num">{item.position}</span>
                              <button
                                type="button"
                                className="exercise-name-link"
                                onClick={() => openPlanItemModal(s, item, 'photo')}
                              >
                                {item.exercise_name}
                              </button>
                            </div>

                            <div className="chip-row">
                              <span className="meta-chip accent">{prescription.volume}</span>
                              <span className="meta-chip">{prescription.rest}</span>
                              {parsed.target && <span className="meta-chip subtle">{parsed.target}</span>}
                              {parsed.shortIntensity && (
                                <span className="meta-chip subtle">{parsed.shortIntensity}</span>
                              )}
                            </div>

                            {parsed.body && (
                              <p className="exercise-snippet">{parsed.body}</p>
                            )}

                            <div className="exercise-actions">
                              <button
                                type="button"
                                className="secondary compact-btn"
                                onClick={() => openPlanItemModal(s, item, 'photo')}
                              >
                                Details &amp; guide
                              </button>
                              {item.video_url && (
                                <button
                                  type="button"
                                  className="secondary compact-btn video-action-btn"
                                  onClick={() => openPlanItemModal(s, item, 'video')}
                                >
                                  <Play size={14} /> Watch video
                                </button>
                              )}
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </article>
              ))}
            </div>
          </section>
        </>
      )}
      {showCatalog && (
        <section aria-labelledby="catalog-title">
          <div className="section-heading">
            <div>
              <h2 id="catalog-title">Approved exercise catalog</h2>
              <p className="metric-sub plan-summary-line">
                {catalogLoading
                  ? 'Loading exercises…'
                  : `Showing ${visibleExercises.length} of ${filteredExercises.length} matching exercise${filteredExercises.length === 1 ? '' : 's'}`}
              </p>
            </div>
            {hasCatalogFilters && (
              <button type="button" className="secondary" onClick={resetCatalogFilters}>
                Reset filters
              </button>
            )}
          </div>

          <div className="catalog-filter-bar">
            <input
              type="search"
              aria-label="Search exercises"
              placeholder="Search name, muscle, or equipment…"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleCount(CATALOG_PAGE_SIZE);
              }}
            />
            <select
              aria-label="Filter by category"
              value={filterCat}
              onChange={(e) => setFilterCat(e.target.value)}
            >
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </select>
            <select
              aria-label="Filter by difficulty"
              value={filterDiff}
              onChange={(e) => setFilterDiff(e.target.value)}
            >
              <option value="">All difficulties</option>
              {DIFFICULTY_OPTIONS.map((d) => (
                <option key={d.value} value={d.value}>{d.label}</option>
              ))}
            </select>
            <select
              aria-label="Filter by goal"
              value={filterGoal}
              onChange={(e) => setFilterGoal(e.target.value)}
            >
              <option value="">All goals</option>
              {GOAL_OPTIONS.map((g) => (
                <option key={g.value} value={g.value}>{g.short}</option>
              ))}
            </select>
          </div>

          {catalogError && <p role="alert" className="error">{catalogError}</p>}

          {catalogLoading ? (
            <p role="status">Loading exercise catalog…</p>
          ) : catalogError ? (
            <button
              type="button"
              className="secondary"
              onClick={() => loadExercises(filterCat, filterDiff, filterGoal)}
            >
              Retry loading catalog
            </button>
          ) : filteredExercises.length === 0 ? (
            <p className="empty">No exercises match your filters.</p>
          ) : (
            <>
              <div className="catalog-grid">
                {visibleExercises.map((ex) => {
                  const parsed = parseExerciseInstructions(ex.instructions);
                  return (
                    <article key={ex.id} className="catalog-card">
                      <div className="catalog-card-media">
                        <ExerciseThumb
                          src={ex.image_url}
                          alt={ex.name}
                          className="catalog-thumb"
                          hasVideo={Boolean(ex.video_url)}
                          onClick={() => openCatalogModal(ex, 'photo')}
                        />
                        <span className={`catalog-diff-badge difficulty-${ex.difficulty}`}>
                          {ex.difficulty}
                        </span>
                      </div>
                      <div className="catalog-card-body">
                        <span className="day-eyebrow">{ex.category}</span>
                        <h3 className="catalog-card-title">{ex.name}</h3>
                        <div className="chip-row">
                          {parsed.target && <span className="meta-chip subtle">{parsed.target}</span>}
                          <span className="meta-chip">{ex.equipment}</span>
                          {ex.goal_tags.map((tag) => (
                            <span key={tag} className="meta-chip accent">{formatGoalLabel(tag)}</span>
                          ))}
                        </div>
                        <div className="exercise-actions catalog-card-actions">
                          <button
                            type="button"
                            className="secondary compact-btn"
                            onClick={() => openCatalogModal(ex, 'photo')}
                          >
                            Details
                          </button>
                          {ex.video_url && (
                            <button
                              type="button"
                              className="secondary compact-btn video-action-btn"
                              onClick={() => openCatalogModal(ex, 'video')}
                            >
                              <Play size={14} /> Watch video
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {visibleCount < filteredExercises.length && (
                <div className="catalog-pagination">
                  <button
                    type="button"
                    className="secondary"
                    onClick={() => setVisibleCount((c) => c + CATALOG_PAGE_SIZE)}
                  >
                    Show more ({filteredExercises.length - visibleCount} remaining)
                  </button>
                  <button
                    type="button"
                    className="secondary"
                    onClick={() => setVisibleCount(filteredExercises.length)}
                  >
                    Show all ({filteredExercises.length})
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      )}

      {modalState && <ExerciseModal item={modalState.item} initialTab={modalState.initialTab}
        onClose={() => setModalState(null)} />}
    </div>
  );
}
