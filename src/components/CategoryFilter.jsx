import React from 'react';

export default function CategoryFilter({ categories, selectedCategory, onSelectCategory }) {
  return (
    <nav className="cat-filter" aria-label="Filtre par catégorie">
      {categories.map((category) => (
        <button
          key={category}
          type="button"
          className={`cat-filter-btn${category === selectedCategory ? ' active' : ''}`}
          onClick={() => onSelectCategory(category)}
          aria-pressed={category === selectedCategory}
        >
          {category === 'All' ? 'Tous' : category}
        </button>
      ))}
    </nav>
  );
}
