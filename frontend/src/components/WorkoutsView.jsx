import React, { useEffect, useMemo, useState } from 'react';
import { workoutApi } from '../api';

const GOAL_OPTIONS = [
  { value: 'weight_loss', label: 'Weight loss (4 sessions/week)', short: 'Weight loss' },
  { value: 'muscle_gain', label: 'Muscle gain (4 sessions/week)', short: 'Muscle gain' },
  { value: 'maintenance', label: 'Maintenance (3 sessions/week)', short: 'Maintenance' },
];

const DIFFICULTY_OPTIONS = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

const CATALOG_PAGE_SIZE = 24;

function formatGoalLabel(goal) {
  return GOAL_OPTIONS.find((opt) => opt.value === goal)?.short || goal.replace('_', ' ');
}

function parseExerciseInstructions(raw) {
  if (!raw) {
    return { target: null, intensity: null, shortIntensity: null, body: '' };
  }
  const text = String(raw).trim();
  const match = text.match(/^\[([^\]]+)\]\s*\n?([\s\S]*)$/);
  if (!match) {
    return { target: null, intensity: null, shortIntensity: null, body: text };
  }

  let target = null;
  let intensity = null;
  for (const part of match[1].split('|')) {
    const clean = part.trim();
    const targetMatch = clean.match(/^Target:\s*(.+)$/i);
    if (targetMatch) {
      target = targetMatch[1].trim();
      continue;
    }
    const intensityMatch = clean.match(/^Intensity:\s*(.+)$/i);
    if (intensityMatch) {
      intensity = intensityMatch[1].trim();
    }
  }

  const shortIntensity = intensity ? intensity.split('(')[0].trim() : null;
  return {
    target,
    intensity,
    shortIntensity,
    body: match[2].trim(),
  };
}

function toYouTubeEmbedUrl(url) {
  if (!url) return null;
  try {
    const u = new URL(url);
    if (u.hostname.includes('youtu.be')) {
      const id = u.pathname.split('/').filter(Boolean)[0];
      return id ? `https://www.youtube.com/embed/${id}?autoplay=1&rel=0` : null;
    }
    if (u.hostname.includes('youtube.com')) {
      if (u.pathname.startsWith('/embed/')) return url;
      if (u.pathname.startsWith('/shorts/')) {
        const id = u.pathname.split('/').filter(Boolean)[1];
        return id ? `https://www.youtube.com/embed/${id}?autoplay=1&rel=0` : null;
      }
      const id = u.searchParams.get('v');
      return id ? `https://www.youtube.com/embed/${id}?autoplay=1&rel=0` : null;
    }
  } catch {
    return null;
  }
  return null;
}

function isYouTubeUrl(url) {
  if (!url) return false;
  try {
    const host = new URL(url).hostname;
    return host.includes('youtube.com') || host.includes('youtu.be');
  } catch {
    return false;
  }
}

function formatPrescription(item) {
  const volume =
    item.reps != null
      ? `${item.sets} sets × ${item.reps} reps`
      : `${item.sets} sets × ${item.duration_seconds}s`;
  return { volume, rest: `Rest ${item.rest_seconds}s` };
}

function ExerciseThumb({ src, alt, className, onClick, hasVideo }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const content =
    src && !failed ? (
      <img
        className="exercise-thumb-img"
        src={src}
        alt={alt}
        loading="lazy"
        onError={() => setFailed(true)}
      />
    ) : (
      <div className="exercise-thumb-placeholder" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M6.5 7v10M17.5 7v10M4 9v6M20 9v6M6.5 12h11" strokeLinecap="round" />
        </svg>
      </div>
    );

  if (!onClick) {
    return <div className={`exercise-thumb-wrap ${className || ''}`}>{content}</div>;
  }

  return (
    <button
      type="button"
      className={`exercise-thumb-btn ${className || ''}`}
      onClick={onClick}
      aria-label={`View ${alt} details`}
      title={`View ${alt}`}
    >
      {content}
      {hasVideo && <span className="thumb-play-badge" aria-hidden="true">▶</span>}
    </button>
  );
}

function ExerciseModal({ item, initialTab, onClose }) {
  const hasVideo = Boolean(item?.video_url);
  const hasImage = Boolean(item?.image_url);
  const [mediaTab, setMediaTab] = useState(
    initialTab === 'video' && hasVideo ? 'video' : hasImage ? 'photo' : hasVideo ? 'video' : 'none'
  );
  const [photoFailed, setPhotoFailed] = useState(false);

  useEffect(() => {
    setPhotoFailed(false);
    if (initialTab === 'video' && hasVideo) {
      setMediaTab('video');
    } else if (hasImage) {
      setMediaTab('photo');
    } else if (hasVideo) {
      setMediaTab('video');
    } else {
      setMediaTab('none');
    }
  }, [item, initialTab, hasImage, hasVideo]);

  useEffect(() => {
    if (!item) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [item, onClose]);

  if (!item) return null;

  const parsed = parseExerciseInstructions(item.instructions);
  const embedUrl = toYouTubeEmbedUrl(item.video_url);
  const externalLabel = isYouTubeUrl(item.video_url) ? 'Open on YouTube ↗' : 'Open video in new tab ↗';

  return (
    <div
      className="video-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="exercise-modal-title"
      onClick={onClose}
    >
      <div className="video-modal exercise-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 id="exercise-modal-title" className="modal-title">{item.title}</h3>
            {item.subtitle && <p className="metric-sub modal-subtitle">{item.subtitle}</p>}
          </div>
          <button type="button" className="secondary" onClick={onClose} aria-label="Close dialog">
            ✕ Close
          </button>
        </div>

        <div className="chip-row modal-chips">
          {item.prescription && (
            <>
              <span className="meta-chip accent">{item.prescription.volume}</span>
              <span className="meta-chip">{item.prescription.rest}</span>
            </>
          )}
          {parsed.target && <span className="meta-chip">Target: {parsed.target}</span>}
          {parsed.intensity && <span className="meta-chip">Intensity: {parsed.intensity}</span>}
          {item.category && <span className="meta-chip">{item.category}</span>}
          {item.difficulty && <span className={`meta-chip difficulty-${item.difficulty}`}>{item.difficulty}</span>}
          {item.equipment && <span className="meta-chip">Equipment: {item.equipment}</span>}
          {(item.goal_tags || []).map((tag) => (
            <span key={tag} className="meta-chip subtle">{formatGoalLabel(tag)}</span>
          ))}
        </div>

        {hasImage && hasVideo && (
          <div className="tabs modal-media-tabs">
            <button
              type="button"
              className={mediaTab === 'video' ? 'tab active' : 'tab'}
              onClick={() => setMediaTab('video')}
            >
              ▶ Video demo
            </button>
            <button
              type="button"
              className={mediaTab === 'photo' ? 'tab active' : 'tab'}
              onClick={() => setMediaTab('photo')}
            >
              Photo preview
            </button>
          </div>
        )}

        {mediaTab === 'video' && hasVideo && (
          <div className="modal-media-stage">
            {embedUrl ? (
              <div className="video-frame-wrap">
                <iframe
                  src={embedUrl}
                  title={item.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <video className="video-player" src={item.video_url} controls autoPlay />
            )}
            <div className="video-fallback-bar">
              <span className="metric-sub">
                Video unavailable in player? Some providers restrict embedding.
              </span>
              <a
                href={item.video_url}
                target="_blank"
                rel="noopener noreferrer"
                className="external-video-link"
              >
                {externalLabel}
              </a>
            </div>
          </div>
        )}

        {mediaTab === 'photo' && hasImage && (
          <div className="modal-photo-stage">
            {!photoFailed ? (
              <img
                src={item.image_url}
                alt={item.title}
                className="modal-photo"
                onError={() => setPhotoFailed(true)}
              />
            ) : (
              <p className="empty">Preview image could not be loaded.</p>
            )}
          </div>
        )}

        {parsed.body && (
          <div className="modal-instructions">
            <h4>How to perform</h4>
            <p>{parsed.body}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function WorkoutsView({ user }) {
  const [plan, setPlan] = useState(null);
  const [streak, setStreak] = useState(null);
  const [goal, setGoal] = useState('weight_loss');
  const [selectedDay, setSelectedDay] = useState('all');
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
        workoutApi.getStreak(user),
        workoutApi.listCategories(user),
      ]);
      setStreak(streakData);
      setCategories(catData);

      try {
        const current = await workoutApi.getCurrentPlan(user);
        setPlan(current);
        setGoal(current.goal);
        setSelectedDay((prev) =>
          prev !== 'all' && current.sessions.some((s) => s.id === prev) ? prev : 'all'
        );
      } catch (e) {
        if (e.status === 404) {
          setPlan(null);
          setSelectedDay('all');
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
    setCatalogLoading(true);
    setCatalogError('');
    try {
      const data = await workoutApi.listExercises(user, {
        category: categoryValue || undefined,
        difficulty: difficultyValue || undefined,
        goal: goalValue || undefined,
        limit: 200,
      });
      setExercises(data);
      setVisibleCount(CATALOG_PAGE_SIZE);
    } catch (e) {
      setCatalogError(e.message || 'Unable to load exercises.');
    } finally {
      setCatalogLoading(false);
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

  async function handleGeneratePlan(event) {
    event.preventDefault();
    if (creating) return;
    setCreating(true);
    setError('');
    setMessage('');
    try {
      const created = await workoutApi.createPlan(user, goal);
      setPlan(created);
      setSelectedDay('all');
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
      const res = await workoutApi.completeSession(user, sessionId);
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
  const progressPct = totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 100) : 0;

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

  return (
    <div className="stack">
      <section className="workout-hero-grid" aria-label="Workout overview and generator">
        <div className="metric-card">
          <span className="metric-label">Current Streak</span>
          <strong className="metric-value">
            {streak ? `${streak.current_streak} day${streak.current_streak === 1 ? '' : 's'}` : '—'}
          </strong>
          <div>
            {streak?.active_today ? (
              <span className="badge active">Active today</span>
            ) : (
              <span className="metric-sub">
                {streak?.last_active_date
                  ? `Last active: ${streak.last_active_date}`
                  : 'Complete a session to start your streak'}
              </span>
            )}
          </div>
        </div>

        <div className="metric-card">
          <span className="metric-label">Weekly Progress</span>
          <strong className="metric-value">
            {plan ? `${completedSessions} / ${totalSessions}` : '—'}
          </strong>
          {plan ? (
            <>
              <div
                className="progress-track"
                role="progressbar"
                aria-valuenow={progressPct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Workout plan completion progress"
              >
                <div className="progress-fill" style={{ width: `${progressPct}%` }} />
              </div>
              <span className="metric-sub">
                {formatGoalLabel(plan.goal)} · {progressPct}% completed
              </span>
            </>
          ) : (
            <span className="metric-sub">Generate a plan to track weekly sessions</span>
          )}
        </div>

        <form className="metric-card workout-goal-card" onSubmit={handleGeneratePlan}>
          <label htmlFor="workout-goal" className="metric-label">Workout Goal</label>
          <select
            id="workout-goal"
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            disabled={creating}
          >
            {GOAL_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
          <button type="submit" disabled={creating || loading}>
            {creating ? 'Generating…' : plan ? 'Replace with new plan' : 'Generate workout plan'}
          </button>
        </form>
      </section>

      {error && <p role="alert" className="error">{error}</p>}
      {message && <p role="status" className="success">{message}</p>}

      <section aria-labelledby="plan-title">
        <div className="section-heading">
          <div>
            <h2 id="plan-title">Active workout plan</h2>
            {plan && (
              <p className="metric-sub plan-summary-line">
                <strong>Goal:</strong> {formatGoalLabel(plan.goal)} · <strong>Template:</strong> {plan.template}
              </p>
            )}
          </div>
          <div className="heading-actions">
            <button
              type="button"
              className="secondary"
              onClick={() => setShowCatalog((v) => !v)}
            >
              {showCatalog ? 'Hide exercise catalog' : 'Browse exercises'}
            </button>
            <button type="button" className="secondary" onClick={loadWorkoutData} disabled={loading}>
              Reload
            </button>
          </div>
        </div>

        {loading ? (
          <p role="status">Loading workout plan…</p>
        ) : loadFailed ? (
          <div className="missing-prompt">
            <p className="empty">Could not load your workout plan from the server.</p>
            <button type="button" className="secondary" onClick={loadWorkoutData}>
              Try again
            </button>
          </div>
        ) : !plan ? (
          <p className="empty">No active workout plan yet. Choose a goal above and click Generate.</p>
        ) : (
          <>
            {plan.selection_rule && (
              <details className="rule-details">
                <summary>How this plan was built</summary>
                <p>{plan.selection_rule}</p>
              </details>
            )}

            <div className="day-selector-bar" role="tablist" aria-label="Filter workout days">
              <button
                type="button"
                role="tab"
                aria-selected={selectedDay === 'all'}
                className={selectedDay === 'all' ? 'day-pill active' : 'day-pill'}
                onClick={() => setSelectedDay('all')}
              >
                All days ({totalSessions})
              </button>
              {plan.sessions.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedDay === s.id}
                  className={[
                    'day-pill',
                    selectedDay === s.id ? 'active' : '',
                    s.completed ? 'done' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => setSelectedDay(s.id)}
                >
                  {s.completed ? '✓ ' : ''}Day {s.day_number}: {s.title}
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
                      <span className="badge active">✓ Completed</span>
                    ) : (
                      <button
                        type="button"
                        className="secondary"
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
                                  ▶ Watch video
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
          </>
        )}
      </section>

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
                              ▶ Watch video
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

      <ExerciseModal
        item={modalState?.item || null}
        initialTab={modalState?.initialTab || 'photo'}
        onClose={() => setModalState(null)}
      />
    </div>
  );
}
