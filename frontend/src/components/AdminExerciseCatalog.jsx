import React, { useEffect, useMemo, useRef, useState } from 'react';
import { workoutApi } from '../api';

const GOALS = [
  { value: 'weight_loss', label: 'Weight loss' },
  { value: 'muscle_gain', label: 'Muscle gain' },
  { value: 'maintenance', label: 'Maintenance' },
];

const EMPTY_EXERCISE = {
  name: '',
  category: '',
  equipment: 'body only',
  difficulty: 'beginner',
  activity_unit: 'reps',
  goal_tags: ['weight_loss'],
  review_status: 'approved',
  source: '',
  image_url: '',
  video_url: '',
  instructions: '',
};

const PAGE_SIZE = 25;

export default function AdminExerciseCatalog({ currentUser }) {
  const [categories, setCategories] = useState([]);
  const [exercises, setExercises] = useState([]);
  const [includeArchived, setIncludeArchived] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // Category CRUD state
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingCatId, setEditingCatId] = useState(null);
  const [editingCatName, setEditingCatName] = useState('');
  const [catBusy, setCatBusy] = useState(false);
  const [catError, setCatError] = useState('');
  const [catMessage, setCatMessage] = useState('');

  // Exercise CRUD state
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_EXERCISE);
  const [saving, setSaving] = useState(false);
  const [archivingId, setArchivingId] = useState(null);
  const [formError, setFormError] = useState('');
  const [formMessage, setFormMessage] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [filterReview, setFilterReview] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const formRef = useRef(null);

  async function loadCatalog(withArchived = includeArchived) {
    setLoading(true);
    setLoadError('');
    try {
      const [cats, exs] = await Promise.all([
        workoutApi.listCategories(currentUser),
        workoutApi.adminListExercises(currentUser, {
          include_archived: withArchived,
          limit: 200,
        }),
      ]);
      setCategories(cats);
      setExercises(exs);
      setForm((prev) =>
        !prev.category && cats.length > 0 ? { ...prev, category: cats[0].name } : prev
      );
    } catch (e) {
      setLoadError(e.message || 'Unable to load exercise catalog.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCatalog(includeArchived);
  }, [currentUser.id, includeArchived]);

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function toggleGoal(goalValue) {
    setForm((prev) => {
      const has = prev.goal_tags.includes(goalValue);
      const next = has
        ? prev.goal_tags.filter((g) => g !== goalValue)
        : [...prev.goal_tags, goalValue];
      return { ...prev, goal_tags: next };
    });
  }

  function startEditExercise(ex) {
    setEditingId(ex.id);
    setFormError('');
    setFormMessage('');
    setForm({
      name: ex.name,
      category: ex.category,
      equipment: ex.equipment,
      difficulty: ex.difficulty,
      activity_unit: ex.activity_unit,
      goal_tags: ex.goal_tags.length > 0 ? [...ex.goal_tags] : ['weight_loss'],
      review_status: ex.review_status,
      source: ex.source,
      image_url: ex.image_url || '',
      video_url: ex.video_url || '',
      instructions: ex.instructions,
    });
    if (formRef.current) {
      formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function cancelEdit() {
    setEditingId(null);
    setFormError('');
    setForm({
      ...EMPTY_EXERCISE,
      category: categories[0]?.name || '',
    });
  }

  async function handleCreateCategory(event) {
    event.preventDefault();
    if (catBusy) return;
    setCatError('');
    setCatMessage('');
    const name = newCategoryName.trim();
    if (!name) {
      setCatError('Enter a category name.');
      return;
    }
    setCatBusy(true);
    try {
      const created = await workoutApi.adminCreateCategory(currentUser, name);
      setCategories((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
      setNewCategoryName('');
      setCatMessage(`Added category "${created.name}".`);
      setForm((prev) => (!prev.category ? { ...prev, category: created.name } : prev));
    } catch (e) {
      setCatError(e.message || 'Unable to add category.');
    } finally {
      setCatBusy(false);
    }
  }

  async function handleRenameCategory(catId) {
    if (catBusy) return;
    setCatError('');
    setCatMessage('');
    const name = editingCatName.trim();
    if (!name) {
      setCatError('Category name cannot be empty.');
      return;
    }
    setCatBusy(true);
    try {
      const prevCat = categories.find((c) => c.id === catId);
      const updated = await workoutApi.adminRenameCategory(currentUser, catId, name);
      setCategories((prev) =>
        prev
          .map((c) => (c.id === catId ? updated : c))
          .sort((a, b) => a.name.localeCompare(b.name))
      );
      if (prevCat && prevCat.name !== updated.name) {
        setExercises((prev) =>
          prev.map((ex) => (ex.category === prevCat.name ? { ...ex, category: updated.name } : ex))
        );
        setForm((prev) =>
          prev.category === prevCat.name ? { ...prev, category: updated.name } : prev
        );
      }
      setEditingCatId(null);
      setEditingCatName('');
      setCatMessage(`Renamed category to "${updated.name}".`);
    } catch (e) {
      setCatError(e.message || 'Unable to rename category.');
    } finally {
      setCatBusy(false);
    }
  }

  async function handleArchiveCategory(cat) {
    if (catBusy) return;
    setCatError('');
    setCatMessage('');
    setCatBusy(true);
    try {
      await workoutApi.adminArchiveCategory(currentUser, cat.id);
      setCategories((prev) => prev.filter((c) => c.id !== cat.id));
      setCatMessage(`Archived category "${cat.name}".`);
    } catch (e) {
      setCatError(e.message || 'Unable to archive category.');
    } finally {
      setCatBusy(false);
    }
  }

  async function handleSaveExercise(event) {
    event.preventDefault();
    if (saving) return;
    setFormError('');
    setFormMessage('');

    if (!form.name.trim() || !form.category || !form.equipment.trim() || !form.source.trim() || !form.instructions.trim()) {
      setFormError('Please fill in name, category, equipment, source, and instructions.');
      return;
    }
    if (form.goal_tags.length === 0) {
      setFormError('Select at least one goal tag.');
      return;
    }

    const payload = {
      name: form.name.trim(),
      category: form.category,
      equipment: form.equipment.trim(),
      difficulty: form.difficulty,
      instructions: form.instructions.trim(),
      activity_unit: form.activity_unit,
      goal_tags: form.goal_tags,
      source: form.source.trim(),
      image_url: form.image_url.trim() || null,
      video_url: form.video_url.trim() || null,
      review_status: form.review_status,
    };

    setSaving(true);
    try {
      if (editingId != null) {
        const updated = await workoutApi.adminUpdateExercise(currentUser, editingId, payload);
        setExercises((prev) =>
          prev
            .map((ex) => (ex.id === updated.id ? updated : ex))
            .sort((a, b) => a.name.localeCompare(b.name))
        );
        setFormMessage(`Updated "${updated.name}".`);
        setEditingId(null);
        setForm({ ...EMPTY_EXERCISE, category: categories[0]?.name || '' });
      } else {
        const created = await workoutApi.adminCreateExercise(currentUser, payload);
        setExercises((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
        setFormMessage(`Created "${created.name}".`);
        setForm({ ...EMPTY_EXERCISE, category: form.category });
      }
    } catch (e) {
      setFormError(e.message || 'Unable to save exercise.');
    } finally {
      setSaving(false);
    }
  }

  async function handleArchiveExercise(ex) {
    if (archivingId !== null) return;
    setArchivingId(ex.id);
    setFormError('');
    setFormMessage('');
    try {
      await workoutApi.adminArchiveExercise(currentUser, ex.id);
      if (includeArchived) {
        setExercises((prev) =>
          prev.map((item) => (item.id === ex.id ? { ...item, is_active: false } : item))
        );
      } else {
        setExercises((prev) => prev.filter((item) => item.id !== ex.id));
      }
      if (editingId === ex.id) {
        cancelEdit();
      }
      setFormMessage(`Archived "${ex.name}". Existing saved plans keep their snapshot.`);
    } catch (e) {
      setFormError(e.message || 'Unable to archive exercise.');
    } finally {
      setArchivingId(null);
    }
  }

  const filteredExercises = useMemo(() => {
    const q = search.trim().toLowerCase();
    return exercises.filter((ex) => {
      if (filterCat && ex.category !== filterCat) return false;
      if (filterReview && ex.review_status !== filterReview) return false;
      if (!q) return true;
      return (
        ex.name.toLowerCase().includes(q) ||
        ex.equipment.toLowerCase().includes(q) ||
        ex.category.toLowerCase().includes(q)
      );
    });
  }, [exercises, search, filterCat, filterReview]);

  const visibleExercises = filteredExercises.slice(0, visibleCount);

  return (
    <div className="stack">
      <section aria-labelledby="admin-cat-title">
        <div className="section-heading">
          <h2 id="admin-cat-title">Exercise categories ({categories.length})</h2>
        </div>

        <form className="inline-add-form" onSubmit={handleCreateCategory}>
          <input
            aria-label="New category name"
            placeholder="New category name (e.g. Mobility)"
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            disabled={catBusy}
          />
          <button type="submit" disabled={catBusy}>
            {catBusy ? 'Saving…' : 'Add category'}
          </button>
        </form>

        {catError && <p role="alert" className="error">{catError}</p>}
        {catMessage && <p role="status" className="success">{catMessage}</p>}

        {categories.length === 0 && !loading ? (
          <p className="empty">No active categories yet. Add one before creating exercises.</p>
        ) : (
          <div className="category-chip-list">
            {categories.map((cat) => (
              <div key={cat.id} className="category-manage-item">
                {editingCatId === cat.id ? (
                  <>
                    <input
                      aria-label={`Rename ${cat.name}`}
                      value={editingCatName}
                      onChange={(e) => setEditingCatName(e.target.value)}
                      disabled={catBusy}
                    />
                    <button
                      type="button"
                      className="secondary compact-btn"
                      disabled={catBusy}
                      onClick={() => handleRenameCategory(cat.id)}
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      className="secondary compact-btn"
                      disabled={catBusy}
                      onClick={() => {
                        setEditingCatId(null);
                        setEditingCatName('');
                      }}
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <strong>{cat.name}</strong>
                    <button
                      type="button"
                      className="secondary compact-btn"
                      disabled={catBusy}
                      onClick={() => {
                        setEditingCatId(cat.id);
                        setEditingCatName(cat.name);
                        setCatError('');
                      }}
                    >
                      Rename
                    </button>
                    <button
                      type="button"
                      className="secondary compact-btn"
                      disabled={catBusy}
                      onClick={() => handleArchiveCategory(cat)}
                    >
                      Archive
                    </button>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="layout admin-catalog-layout">
        <section className="entry" aria-labelledby="admin-ex-form-title" ref={formRef}>
          <div className="section-heading">
            <h2 id="admin-ex-form-title">
              {editingId != null ? `Edit exercise #${editingId}` : 'Add exercise'}
            </h2>
            {editingId != null && (
              <button type="button" className="secondary compact-btn" onClick={cancelEdit}>
                Cancel
              </button>
            )}
          </div>

          <form onSubmit={handleSaveExercise} noValidate>
            <label htmlFor="ex-name">Name</label>
            <input
              id="ex-name"
              placeholder="e.g. Bodyweight Squat"
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
              disabled={saving}
            />

            <label htmlFor="ex-cat">Category</label>
            <select
              id="ex-cat"
              value={form.category}
              onChange={(e) => updateField('category', e.target.value)}
              disabled={saving}
            >
              <option value="">-- Select category --</option>
              {categories.map((c) => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </select>

            <div className="form-grid-2">
              <div>
                <label htmlFor="ex-diff">Difficulty</label>
                <select
                  id="ex-diff"
                  value={form.difficulty}
                  onChange={(e) => updateField('difficulty', e.target.value)}
                  disabled={saving}
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>
              <div>
                <label htmlFor="ex-unit">Unit</label>
                <select
                  id="ex-unit"
                  value={form.activity_unit}
                  onChange={(e) => updateField('activity_unit', e.target.value)}
                  disabled={saving}
                >
                  <option value="reps">Reps</option>
                  <option value="seconds">Seconds</option>
                </select>
              </div>
            </div>

            <div className="form-grid-2">
              <div>
                <label htmlFor="ex-equip">Equipment</label>
                <input
                  id="ex-equip"
                  placeholder="e.g. body only"
                  value={form.equipment}
                  onChange={(e) => updateField('equipment', e.target.value)}
                  disabled={saving}
                />
              </div>
              <div>
                <label htmlFor="ex-review">Review status</label>
                <select
                  id="ex-review"
                  value={form.review_status}
                  onChange={(e) => updateField('review_status', e.target.value)}
                  disabled={saving}
                >
                  <option value="approved">Approved</option>
                  <option value="pending">Pending</option>
                </select>
              </div>
            </div>

            <fieldset className="goal-fieldset">
              <legend>Goal tags</legend>
              <div className="checkbox-row">
                {GOALS.map((g) => (
                  <label key={g.value} className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={form.goal_tags.includes(g.value)}
                      onChange={() => toggleGoal(g.value)}
                      disabled={saving}
                    />
                    {g.label}
                  </label>
                ))}
              </div>
            </fieldset>

            <label htmlFor="ex-source">Source</label>
            <input
              id="ex-source"
              placeholder="e.g. Free Exercise DB"
              value={form.source}
              onChange={(e) => updateField('source', e.target.value)}
              disabled={saving}
            />

            <label htmlFor="ex-img">Image URL (optional)</label>
            <input
              id="ex-img"
              placeholder="https://..."
              value={form.image_url}
              onChange={(e) => updateField('image_url', e.target.value)}
              disabled={saving}
            />

            <label htmlFor="ex-vid">Video URL (optional)</label>
            <input
              id="ex-vid"
              placeholder="https://www.youtube.com/watch?v=..."
              value={form.video_url}
              onChange={(e) => updateField('video_url', e.target.value)}
              disabled={saving}
            />

            <label htmlFor="ex-inst">Instructions</label>
            <textarea
              id="ex-inst"
              rows={4}
              placeholder="Step-by-step instructions..."
              value={form.instructions}
              onChange={(e) => updateField('instructions', e.target.value)}
              disabled={saving}
            />

            <button type="submit" disabled={saving}>
              {saving
                ? 'Saving…'
                : editingId != null
                  ? 'Save changes'
                  : 'Create exercise'}
            </button>
          </form>

          {formError && <p role="alert" className="error">{formError}</p>}
          {formMessage && <p role="status" className="success">{formMessage}</p>}
        </section>

        <section aria-labelledby="admin-ex-list-title">
          <div className="section-heading">
            <h2 id="admin-ex-list-title">
              Exercises ({filteredExercises.length})
            </h2>
            <div className="heading-actions">
              <label className="checkbox-label inline-toggle">
                <input
                  type="checkbox"
                  checked={includeArchived}
                  onChange={(e) => setIncludeArchived(e.target.checked)}
                />
                Include archived
              </label>
              <button
                type="button"
                className="secondary"
                onClick={() => loadCatalog(includeArchived)}
                disabled={loading}
              >
                Reload
              </button>
            </div>
          </div>

          <div className="filter-bar">
            <input
              type="search"
              aria-label="Search admin exercises"
              placeholder="Search name or equipment…"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
            />
            <select
              aria-label="Filter by category"
              value={filterCat}
              onChange={(e) => {
                setFilterCat(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              style={{ width: 'auto', margin: 0 }}
            >
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </select>
            <select
              aria-label="Filter by review status"
              value={filterReview}
              onChange={(e) => {
                setFilterReview(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              style={{ width: 'auto', margin: 0 }}
            >
              <option value="">All review statuses</option>
              <option value="approved">Approved</option>
              <option value="pending">Pending</option>
            </select>
          </div>

          {loading ? (
            <p role="status">Loading exercises…</p>
          ) : loadError ? (
            <div className="missing-prompt">
              <p role="alert" className="error" style={{ margin: 0 }}>{loadError}</p>
              <button type="button" className="secondary" onClick={() => loadCatalog(includeArchived)}>
                Try again
              </button>
            </div>
          ) : filteredExercises.length === 0 ? (
            <p className="empty">No exercises match the current filter.</p>
          ) : (
            <>
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Exercise</th>
                      <th>Category</th>
                      <th>Status</th>
                      <th>Media</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleExercises.map((ex) => (
                      <tr key={ex.id}>
                        <td>
                          <strong>{ex.name}</strong>
                          <div className="metric-sub">
                            {ex.difficulty} · {ex.equipment} · {ex.activity_unit}
                          </div>
                        </td>
                        <td>{ex.category}</td>
                        <td>
                          <div className="chip-row">
                            <span className={ex.review_status === 'approved' ? 'badge active' : 'badge pending'}>
                              {ex.review_status}
                            </span>
                            {!ex.is_active && <span className="badge locked">Archived</span>}
                          </div>
                        </td>
                        <td>
                          <div className="chip-row">
                            {ex.image_url ? <span className="meta-chip accent">Img</span> : null}
                            {ex.video_url ? <span className="meta-chip accent">Vid</span> : null}
                            {!ex.image_url && !ex.video_url ? '—' : null}
                          </div>
                        </td>
                        <td>
                          <div className="heading-actions">
                            <button
                              type="button"
                              className="secondary compact-btn"
                              onClick={() => startEditExercise(ex)}
                            >
                              Edit
                            </button>
                            {ex.is_active && (
                              <button
                                type="button"
                                className="secondary compact-btn"
                                disabled={archivingId !== null}
                                onClick={() => handleArchiveExercise(ex)}
                              >
                                {archivingId === ex.id ? 'Archiving…' : 'Archive'}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {visibleCount < filteredExercises.length && (
                <div className="catalog-pagination">
                  <button
                    type="button"
                    className="secondary"
                    onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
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
      </div>
    </div>
  );
}
