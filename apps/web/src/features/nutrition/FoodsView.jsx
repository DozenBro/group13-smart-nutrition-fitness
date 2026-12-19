import React, { useEffect, useState } from 'react';
import { useRefreshOnFocus } from '../../shared/useSnapshot';
import { foodApi } from '../../shared/api';
import { kcal } from '../../shared/dateUtils';
import { FoodImage, money } from './FoodImage';

const PAGE = 12;
const fields = [
  ['name', 'Food name'], ['portion_desc', 'Portion size'],
  ['calories', 'Calories (kcal)', 'number'], ['price_vnd', 'Price (VND)', 'number'],
  ['protein_g', 'Protein (g)', 'number'], ['carbs_g', 'Carbs (g)', 'number'], ['fat_g', 'Fat (g)', 'number'],
  ['meal_slot', 'Slots (breakfast, lunch, dinner, snack)'], ['preference_tags', 'Tags (comma separated)'],
  ['nutrition_source', 'Nutrition source'], ['price_source', 'Price source and date'], ['image_url', 'Image URL', 'url'],
];

function FoodEditor({ food, busy, onCancel, onSave }) {
  function submit(event) {
    event.preventDefault();
    const values = new FormData(event.target);
    const payload = { is_meal: values.has('is_meal') };
    for (const [key, , type] of fields) {
      const value = values.get(key).trim();
      payload[key] = type === 'number' ? Number(value) : value || null;
    }
    onSave(payload);
  }
  return (
    <form onSubmit={submit} className="food-editor">
      <h3>{food.id ? 'Edit food' : 'Add food item'}</h3>
      <div className="meal-fields">
        {fields.map(([key, label, type = 'text']) => (
          <label key={key}>{label}
            <input type={type} name={key} defaultValue={food[key] ?? ''}
              required={!['preference_tags', 'image_url'].includes(key)}
              min={key === 'calories' ? '0.01' : '0'} step={key === 'price_vnd' ? '1' : '0.01'} />
          </label>
        ))}
      </div>
      <label><input type="checkbox" name="is_meal" defaultChecked={food.is_meal} /> Suitable as a whole meal</label>
      <div className="meal-heading">
        <button disabled={busy}>Save food</button>
        <button className="secondary" type="button" disabled={busy} onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

export default function FoodsView({ isAdmin, onBack }) {
  const [foods, setFoods] = useState([]);
  const [filters, setFilters] = useState({});
  const [retry, setRetry] = useState(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState(null);
  const [archive, setArchive] = useState(null);
  const offset = filters.offset || 0;

  async function load(next) {
    setRetry(null);
    setBusy(true);
    setError('');
    try {
      const data = await foodApi.list({ ...next, limit: PAGE + 1 });
      setFilters(next);
      setFoods(data);
    } catch (e) { setError(e.message); setRetry(next); }
    finally { setBusy(false); }
  }

  useEffect(() => { load({}); }, []);

  useRefreshOnFocus(() => load(filters), busy || !!editing || !!archive || !!retry);

  function edit(food) {
    setError('');
    setNotice('');
    setArchive(null);
    setEditing(food);
    if (food) document.getElementById('catalog-heading')?.scrollIntoView({ block: 'start' });
  }

  async function save(payload) {
    setBusy(true);
    setNotice('');
    setError('');
    try {
      if (archive) {
        await foodApi.remove(archive.id);
        setNotice('Archived ' + archive.name + '. Saved plans are unchanged.');
      } else {
        const saved = editing.id ? await foodApi.update(editing.id, payload) : await foodApi.create(payload);
        setNotice('Saved ' + saved.name + '.');
      }
      const previousPage = archive && foods.length === 1 && offset > 0;
      setEditing(null);
      setArchive(null);
      await load({ ...filters, offset: previousPage ? offset - PAGE : offset });
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  return (
    <div className="nutrition">
      <section>
        <div className="meal-heading" id="catalog-heading">
          <h1>Food catalog</h1>
          {onBack && <button className="secondary" onClick={onBack}>Back to meals</button>}
          {isAdmin && !editing && <button disabled={busy} onClick={() => edit({ meal_slot: 'lunch', is_meal: true })}>Add food item</button>}
        </div>
        {isAdmin && editing && <FoodEditor food={editing} busy={busy} onCancel={() => edit(null)} onSave={save} />}
        <form hidden={!!editing} className="meal-fields" onSubmit={e => {
          e.preventDefault();
          setNotice('');
          setArchive(null);
          load(Object.fromEntries(new FormData(e.target)));
        }}>
          <label>Search<input name="search" placeholder="e.g. Phở" /></label>
          <label>Meal slot<select name="meal_slot">
            <option value="">Every slot</option>
            {['breakfast', 'lunch', 'dinner', 'snack'].map(s => <option key={s}>{s}</option>)}
          </select></label>
          <label>Maximum price (VND)<input name="max_price_vnd" id="filter-price" type="number" min="0" step="1" /></label>
          <label>Exact tag<input name="tag" placeholder="e.g. vegetarian" /></label>
          <label>Use<select name="is_meal"><option value="">All foods</option><option value="true">Whole meals</option><option value="false">Other portions</option></select></label>
          <button disabled={busy}>Apply filters</button>
          <button type="reset" className="secondary" disabled={busy} onClick={() => { setArchive(null); setNotice(''); load({}); }}>Reset</button>
        </form>
        {error && <p role="alert" className="error">{error}</p>}
        {retry && <button className="secondary" onClick={() => load(retry)}>Retry</button>}
        {notice && <p role="status" className="success">{notice}</p>}
      </section>
      {!editing && <section>
        <div className="meal-heading">
          <h2>{busy ? 'Loading…' : foods.length ? 'Page ' + (offset / PAGE + 1) : 'No matching foods'}</h2>
          {offset > 0 && <button className="secondary" disabled={busy} onClick={() => load({ ...filters, offset: offset - PAGE })}>Previous</button>}
          {foods.length > PAGE && <button className="secondary" disabled={busy} onClick={() => load({ ...filters, offset: offset + PAGE })}>Next</button>}
        </div>
        <div className="dish-grid">
          {foods.slice(0, PAGE).map(food => (
            <article key={food.id} className="dish">
              <FoodImage src={food.image_url} name={food.name} />
              <div className="dish-info">
                <strong className="slot">{food.is_meal ? 'Whole meal' : 'Catalog only'} · {food.meal_slot.replaceAll(',', ' / ')}</strong>
                <h3>{food.name}</h3><span>{food.portion_desc}</span>
                <b>{kcal(food.calories)} kcal · {money(food.price_vnd)}</b>
                <details>
                  <summary>Nutrition & sources</summary>
                  <p>Protein {food.protein_g} g · Carbs {food.carbs_g} g · Fat {food.fat_g} g</p>
                  <p>{food.preference_tags?.replaceAll(',', ', ')}</p>
                  <p>{food.nutrition_source}</p><p>{food.price_source}</p>
                </details>
                {isAdmin && (archive?.id === food.id ?
                  <div className="meal-heading"><button disabled={busy} onClick={() => save()}>Confirm archive</button>
                    <button disabled={busy} className="secondary" onClick={() => setArchive(null)}>Cancel</button></div> :
                  <div className="meal-heading"><button disabled={busy} onClick={() => edit(food)}>Edit</button>
                    <button disabled={busy} className="secondary" onClick={() => setArchive(food)}>Archive</button></div>)}
              </div>
            </article>
          ))}
        </div>
      </section>}
    </div>
  );
}
