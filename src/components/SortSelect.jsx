import React from 'react';

export default function SortSelect({ sortBy, onSortChange }) {
  return (
    <div className="sort-select-wrapper">
      <label htmlFor="product-sort-select" className="sort-label">
        Trier par :
      </label>
      <select
        id="product-sort-select"
        className="sort-select"
        value={sortBy}
        onChange={(e) => onSortChange(e.target.value)}
      >
        <option value="featured">Sélection par défaut</option>
        <option value="price-asc">Prix : Croissant</option>
        <option value="price-desc">Prix : Décroissant</option>
        <option value="name-asc">Nom : A à Z</option>
      </select>
    </div>
  );
}
