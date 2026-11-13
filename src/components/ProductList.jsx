import React from 'react';
import ProductCard from './ProductCard';

export default function ProductList({
  products,
  loading = false,
  error = null,
  onRetry,
  onAddToCart,
  onProductAdded,
  onResetFilters,
}) {
  // 1. Loading state: active API fetch with empty list
  if (loading && products.length === 0) {
    return (
      <div className="catalog-status-state" role="status" aria-live="polite">
        <div className="catalog-loading-spinner" aria-hidden="true"></div>
        <h3 className="catalog-status-title">Chargement des produits...</h3>
        <p className="catalog-status-subtext">
          Récupération du catalogue depuis la base de données MongoDB.
        </p>
      </div>
    );
  }

  // 2. Error state: API request failed
  if (error && products.length === 0) {
    return (
      <div className="catalog-status-state catalog-error-box" role="alert">
        <div className="catalog-status-icon error-icon" aria-hidden="true">
          <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
        </div>
        <h3 className="catalog-status-title">Impossible de charger le catalogue</h3>
        <p className="catalog-status-subtext">{error}</p>
        {onRetry && (
          <button
            type="button"
            className="catalog-retry-btn"
            onClick={onRetry}
          >
            Réessayer
          </button>
        )}
      </div>
    );
  }

  // 3. Empty state: no products match filters or database is empty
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

  // 4. Products Grid
  return (
    <section className="product-list-section" aria-label="Catalogue des produits">
      <div className="product-grid">
        {products.map((product) => (
          <ProductCard
            key={product.id || product.legacyId}
            product={product}
            onAddToCart={onAddToCart}
            onProductAdded={onProductAdded}
          />
        ))}
      </div>
    </section>
  );
}
