import React from 'react';

export function VegIcon({ isVeg = true, size = 14, className = '' }) {
  const color = isVeg ? '#1BA672' : '#B91C1C';
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-[3px] bg-white ${className}`}
      style={{
        width: size,
        height: size,
        border: `1.5px solid ${color}`,
      }}
      title={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
    >
      {isVeg ? (
        <span
          className="rounded-full"
          style={{
            width: Math.max(5, Math.round(size * 0.44)),
            height: Math.max(5, Math.round(size * 0.44)),
            backgroundColor: color,
          }}
        />
      ) : (
        <span
          style={{
            width: 0,
            height: 0,
            borderLeft: `${Math.round(size * 0.28)}px solid transparent`,
            borderRight: `${Math.round(size * 0.28)}px solid transparent`,
            borderBottom: `${Math.round(size * 0.48)}px solid ${color}`,
          }}
        />
      )}
    </span>
  );
}
