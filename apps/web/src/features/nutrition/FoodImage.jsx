import React, { useState } from 'react';
import MealArt, { usesIngredientPhoto } from './MealArt';

export function money(value) {
  return value.toLocaleString('en-US') + ' VND';
}

export function FoodImage({ src, name = '' }) {
  const [failed, setFailed] = useState(null);
  if (usesIngredientPhoto(name, src)) return <MealArt name={name} />;
  if (src && failed !== src) {
    return <img className="dish-photo" src={src} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(src)} />;
  }
  return (
    <div className="dish-photo dish-fallback" aria-hidden="true">
      <svg viewBox="0 0 156 110" height="100%">
        <ellipse cx="78" cy="95" rx="48" ry="5" fill="#c3dbcf" />
        <path d="M65 30q-8-6 0-15m15 14q-8-8 0-19m15 20q-8-6 0-15" stroke="#659e8b" strokeWidth="3" strokeLinecap="round" fill="none" />
        <ellipse cx="78" cy="56" rx="47" ry="17" fill="#fff" stroke="#216967" strokeWidth="4" />
        <path d="M37 59Q39 48 78 48T119 59" fill="#eaa951" />
        <path d="M44 57q10-23 31-4Q59 71 44 57m40-2q12-25 28-10Q99 68 84 55" fill="#4e996b" />
        <path d="M29 56q49 21 98 0Q118 90 90 91h-24Q38 90 29 56" fill="#176462" />
        <path d="M42 69q36 15 72 0" fill="none" stroke="#a6d9c3" strokeWidth="3" />
      </svg>
    </div>
  );
}
