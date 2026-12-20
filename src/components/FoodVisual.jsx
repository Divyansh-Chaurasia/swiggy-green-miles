import React, { useState } from 'react';
import { FOOD_VISUALS } from '../data/campusData.js';

export function FoodVisual({ visualKey = 'dosa', alt = 'Dish', className = '' }) {
  const [failed, setFailed] = useState(false);
  const meta = FOOD_VISUALS[visualKey] || FOOD_VISUALS.dosa;

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br ${meta.gradient} text-white select-none ${className}`}
      >
        <span className="text-3xl drop-shadow-sm">{meta.emoji}</span>
        <span className="mt-1 text-[10px] font-bold uppercase tracking-wider opacity-90">
          {meta.tag}
        </span>
      </div>
    );
  }

  return (
    <img
      src={meta.url}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
