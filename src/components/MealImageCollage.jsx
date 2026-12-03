import React from 'react';
import { Utensils } from 'lucide-react';

/**
 * Collage of product images for a meal.
 * 1 image → full
 * 2 → 50/50 split
 * 3 → equal thirds
 * 4 → 2x2 grid
 * 5+ → 3 images + "+N" tile
 */
export default function MealImageCollage({
  images = [],
  alt = 'Comida',
  className = '',
  size = 'md',
}) {
  const valid = (images || []).filter(Boolean);
  const heightClass =
    size === 'sm' ? 'h-14 w-14' : size === 'lg' ? 'h-56 w-full' : 'h-14 w-14';

  if (valid.length === 0) {
    return (
      <div
        className={`${heightClass} ${className} rounded-2xl bg-slate-100 border border-slate-200/70 flex items-center justify-center overflow-hidden`}
      >
        <Utensils
          className={size === 'lg' ? 'w-12 h-12 text-slate-300' : 'w-5 h-5 text-slate-400'}
        />
      </div>
    );
  }

  if (valid.length === 1) {
    return (
      <div
        className={`${heightClass} ${className} rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/70`}
      >
        <img src={valid[0]} alt={alt} className="w-full h-full object-cover" />
      </div>
    );
  }

  if (valid.length === 2) {
    return (
      <div
        className={`${heightClass} ${className} rounded-2xl overflow-hidden border border-slate-200/70 grid grid-cols-2 gap-px bg-white`}
      >
        {valid.slice(0, 2).map((src, i) => (
          <img
            key={i}
            src={src}
            alt=""
            className="w-full h-full object-cover bg-slate-100"
          />
        ))}
      </div>
    );
  }

  if (valid.length === 3) {
    return (
      <div
        className={`${heightClass} ${className} rounded-2xl overflow-hidden border border-slate-200/70 grid grid-cols-3 gap-px bg-white`}
      >
        {valid.slice(0, 3).map((src, i) => (
          <img
            key={i}
            src={src}
            alt=""
            className="w-full h-full object-cover bg-slate-100"
          />
        ))}
      </div>
    );
  }

  // 4 or more → 2x2 grid; if more than 4, last cell is "+N"
  const showOverflow = valid.length > 4;
  const tiles = showOverflow ? valid.slice(0, 3) : valid.slice(0, 4);
  const overflow = valid.length - 3;

  return (
    <div
      className={`${heightClass} ${className} rounded-2xl overflow-hidden border border-slate-200/70 grid grid-cols-2 grid-rows-2 gap-px bg-white`}
    >
      {tiles.map((src, i) => (
        <img
          key={i}
          src={src}
          alt=""
          className="w-full h-full object-cover bg-slate-100"
        />
      ))}
      {showOverflow ? (
        <div className="w-full h-full bg-slate-800 text-white flex items-center justify-center font-bold text-sm">
          +{overflow}
        </div>
      ) : null}
    </div>
  );
}

/** Collect unique product images for a meal's ingredients (in order). */
export function getMealIngredientImages(meal, products) {
  const ingredients = Array.isArray(meal?.ingredients) ? meal.ingredients : [];
  const images = [];
  const seen = new Set();
  for (const ing of ingredients) {
    const product = products.find((p) => p.id === ing.productId);
    if (product?.image && !seen.has(product.id)) {
      seen.add(product.id);
      images.push(product.image);
    }
  }
  return images;
}
