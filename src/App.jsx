import React, { useState, useMemo } from 'react';
import Header from './components/Header';
import SearchBar from './components/SearchBar';
import CategoryFilter from './components/CategoryFilter';
import SortSelect from './components/SortSelect';
import ProductList from './components/ProductList';
import CartDrawer from './components/CartDrawer';
import Notification from './components/Notification';
import { PRODUCTS, CATEGORIES } from './data/products';

export default function App() {
  // Local UI states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('featured');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');

  // Compute category item counts
  const categoryCounts = useMemo(() => {
    const counts = { All: PRODUCTS.length };
    PRODUCTS.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return counts;
  }, []);

  // Handler for product addition feedback
  const handleProductAdded = (product) => {
    setNotificationMessage(`"${product.name}" ajouté au panier`);
  };

  // Reset filters handler
  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSortBy('featured');
  };

  // Filter and sort products (derived state using useMemo for performance)
  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter((product) => {
      // Category filter match
      const matchesCategory =
        selectedCategory === 'All' || product.category === selectedCategory;

      // Search query filter match (case-insensitive on name, category, highlight, or description)
      const query = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        (product.highlight && product.highlight.toLowerCase().includes(query)) ||
        product.description.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    }).sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      return 0; // 'featured' keeps catalog default order
    });
  }, [searchQuery, selectedCategory, sortBy]);

  return (
    <div className="app-layout">
      {/* Top Navigation & Cart Indicator */}
      <Header onOpenCart={() => setIsCartOpen(true)} />

      {/* Main Content Area */}
      <main className="main-content">
        {/* Hero Section */}
        <section className="store-hero">
          <div className="container hero-inner">
            <div className="hero-text">
              <h1 className="hero-title">Accessoires auto, livraison partout en Algérie</h1>
              <p className="hero-sub">Stock disponible, paiement à la livraison.</p>
              <a href="#catalogue" className="hero-btn">Voir le catalogue</a>
            </div>
            <div className="hero-image">
              <img src="/phone_holder.jpg" alt="Support téléphone magnétique pour voiture" />
            </div>
          </div>
        </section>

        {/* Filter and Catalog Section */}
        <section className="catalog-section" id="catalogue">
          <div className="container">
            <div className="catalog-header">
              <h2 className="catalog-heading">Catalogue</h2>
            </div>

            {/* Catalog Toolbar */}
            <div className="catalog-toolbar">
              {/* Row 1: Search & Sort Controls aligned neatly */}
              <div className="toolbar-controls-row">
                <SearchBar
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                />
                <SortSelect
                  sortBy={sortBy}
                  onSortChange={setSortBy}
                />
              </div>

              {/* Row 2: Category links */}
              <CategoryFilter
                categories={CATEGORIES}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
              />

              {/* Row 3: Result Statistics Bar */}
              <div className="results-status-bar">
                <span className="results-count">
                  <strong>{filteredProducts.length}</strong> {filteredProducts.length === 1 ? 'article disponible' : 'articles disponibles'}
                  {selectedCategory !== 'All' && ` dans "${selectedCategory}"`}
                  {searchQuery && ` pour "${searchQuery}"`}
                </span>

                {(selectedCategory !== 'All' || searchQuery) && (
                  <button
                    type="button"
                    className="clear-all-filters-btn"
                    onClick={handleResetFilters}
                  >
                    Réinitialiser les filtres
                  </button>
                )}
              </div>
            </div>

            {/* Product Grid or Empty State */}
            <ProductList
              products={filteredProducts}
              onProductAdded={handleProductAdded}
              onResetFilters={handleResetFilters}
            />
          </div>
        </section>
      </main>

      {/* Shopping Cart Drawer (Redux Driven) */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
      />

      {/* Notification Toast */}
      <Notification
        message={notificationMessage}
        onOpenCart={() => setIsCartOpen(true)}
        onDismiss={() => setNotificationMessage('')}
      />

      {/* Site Footer */}
      <footer className="site-footer">
        <div className="container footer-container">
          <div className="footer-col" id="apropos">
            <div className="footer-brand">
              <span className="footer-symbol">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1h12v1a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-8l-2.08-5.99zM6.5 16a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm11 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zM5 11l1.5-4.5h11L19 11H5z"/>
                </svg>
              </span>
              <span className="footer-brand-title">AutoZone</span>
            </div>
            <p className="footer-text">
              Boutique en ligne spécialisée dans les accessoires pour véhicules : électronique embarquée, confort intérieur, éclairage et kits de nettoyage.
            </p>
          </div>

          <div className="footer-col">
            <h4 className="footer-col-title">Catégories</h4>
            <ul className="footer-links">
              <li>Intérieur &amp; Confort</li>
              <li>Électronique &amp; Navigation</li>
              <li>Éclairage &amp; Ambiance</li>
              <li>Nettoyage &amp; Entretien</li>
            </ul>
          </div>

          <div className="footer-col" id="contact">
            <h4 className="footer-col-title">Informations &amp; Contact</h4>
            <ul className="footer-links">
              <li>Livraison disponible dans 58 wilayas</li>
              <li>Paiement à la réception du colis</li>
              <li>contact@autozone.dz</li>
              <li>Alger, Algérie</li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="container footer-bottom-inner">
            <p>© 2026 AutoZone &mdash; Projet académique universitaire.</p>
            <p className="footer-tagline">Conçu avec React &bull; Redux Toolkit &bull; CSS</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
