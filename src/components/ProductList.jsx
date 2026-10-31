import React from 'react';
import ProductCard from './ProductCard';

export default function ProductList({ products, onProductAdded, onResetFilters }) {
  if (products.length === 0) {
    return (
      <div className="empty-catalog-state">
        <div className="empty-catalog-icon">
          <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            <line x1="8" y1="11" x2="14" y2="11"></line>
          </svg>
        </div>
        <h3 className="empty-catalog-title">Aucun article ne correspond à votre sélection</h3>
        <p className="empty-catalog-text">
          Vérifiez l'orthographe ou choisissez une autre catégorie dans le catalogue.
        </p>
        {onResetFilters && (
          <button
            type="button"
            className="reset-filters-btn"
            onClick={onResetFilters}
          >
            Réinitialiser les filtres
          </button>
        )}
      </div>
    );
  }

  return (
    <section className="product-list-section" aria-label="Catalogue des produits">
      <div className="product-grid">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onProductAdded={onProductAdded}
          />
        ))}
      </div>
    </section>
  );
}
