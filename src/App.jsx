import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Header from './components/Header';
import SearchBar from './components/SearchBar';
import CategoryFilter from './components/CategoryFilter';
import SortSelect from './components/SortSelect';
import ProductList from './components/ProductList';
import CartDrawer from './components/CartDrawer';
import Notification from './components/Notification';
import LoginView from './components/LoginView';
import RegisterView from './components/RegisterView';
import AdminProductView from './components/AdminProductView';
import { CATEGORIES } from './data/products';
import { addToCart, clearCart } from './features/cart/cartSlice';
import {
  fetchProducts,
  selectAllProducts,
  selectProductsLoading,
  selectProductsError,
} from './features/products/productSlice';
import {
  checkAuth,
  setToken,
  logout,
  clearAuthError,
  selectIsAuthenticated,
  selectIsAdmin,
} from './features/auth/authSlice';

const PENDING_PRODUCT_KEY = 'autozone_pending_product';

// Safely retrieve pending product from sessionStorage across page reloads/OAuth
const getStoredPendingProduct = () => {
  try {
    if (typeof sessionStorage === 'undefined') return null;
    const raw = sessionStorage.getItem(PENDING_PRODUCT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export default function App() {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isAdmin = useSelector(selectIsAdmin);
  const products = useSelector(selectAllProducts);
  const productsLoading = useSelector(selectProductsLoading);
  const productsError = useSelector(selectProductsError);

  // Navigation state: 'home' | 'login' | 'register' | 'admin'
  const [currentView, setCurrentView] = useState('home');

  // Pending product intent awaiting user authentication (restored from sessionStorage if present)
  const [pendingProduct, setPendingProduct] = useState(() => getStoredPendingProduct());

  // Ref guard guaranteeing exactly-once consumption of a pending product
  const hasConsumedPendingRef = useRef(false);

  // Local UI states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('featured');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');

  // Client-side security guard: non-admin attempting to access admin view redirected home immediately
  useEffect(() => {
    if (currentView === 'admin' && !isAdmin) {
      setCurrentView('home');
      setNotificationMessage('Accès refusé : privilèges administrateur requis.');
    }
  }, [currentView, isAdmin]);

  // Fetch live products from backend API on mount
  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  // Synchronous atomic consumption of pending product (guarantees exactly-once addition)
  const consumePendingProduct = useCallback((productCandidate) => {
    if (hasConsumedPendingRef.current) {
      return false;
    }

    const target = productCandidate || getStoredPendingProduct();
    if (!target) {
      return false;
    }

    // Set guard synchronously to prevent duplicate additions
    hasConsumedPendingRef.current = true;

    // Clear intent from both React state and sessionStorage
    setPendingProduct(null);
    try {
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.removeItem(PENDING_PRODUCT_KEY);
      }
    } catch {}

    // Dispatch addition to Redux cart
    dispatch(addToCart(target));
    return true;
  }, [dispatch]);

  // Handle Google OAuth callback & validate existing stored session on startup
  useEffect(() => {
    try {
      const searchParams = new URLSearchParams(window.location.search);
      const tokenFromUrl = searchParams.get('token');

      if (tokenFromUrl) {
        // 1. Store token in Redux and localStorage
        dispatch(setToken(tokenFromUrl));

        // 2. Remove token from URL using History API to prevent exposure
        window.history.replaceState({}, document.title, window.location.pathname);

        // 3. Validate token with backend /api/auth/me
        dispatch(checkAuth())
          .unwrap()
          .then((res) => {
            const userName = res?.user?.name ? res.user.name.split(' ')[0] : 'utilisateur';
            // 4. Restore and consume pending product if user was attempting to add before OAuth
            const pending = getStoredPendingProduct();
            if (pending && consumePendingProduct(pending)) {
              setNotificationMessage(`Connexion Google réussie ! "${pending.name}" a été ajouté à votre panier.`);
            } else {
              setNotificationMessage(`Connexion Google réussie ! Bienvenue, ${userName}.`);
            }
          })
          .catch(() => {
            // Authentication failed: do not add pending product
            setNotificationMessage('Échec de la validation du compte Google.');
          });

        setCurrentView('home');
      } else {
        // Normal startup: validate any existing token stored in localStorage
        dispatch(checkAuth());
      }
    } catch {
      dispatch(checkAuth());
    }
  }, [dispatch, consumePendingProduct]);

  // Compute category item counts from live products
  const categoryCounts = useMemo(() => {
    const counts = { All: products.length };
    products.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return counts;
  }, [products]);

  // Add to cart handler: requires authentication before adding product
  const handleAddToCart = (product) => {
    if (!isAuthenticated) {
      // Reset guard for this new pending selection
      hasConsumedPendingRef.current = false;
      setPendingProduct(product);
      try {
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.setItem(PENDING_PRODUCT_KEY, JSON.stringify(product));
        }
      } catch {}
      setNotificationMessage('Veuillez vous connecter pour ajouter des articles à votre panier.');
      setCurrentView('login');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    dispatch(addToCart(product));
    setNotificationMessage(`"${product.name}" ajouté au panier`);
  };

  // Reset filters handler
  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSortBy('featured');
  };

  // Navigation handler
  const handleNavigate = (view) => {
    dispatch(clearAuthError());
    if (view === 'admin' && !isAdmin) {
      setNotificationMessage('Accès refusé : privilèges administrateur requis.');
      setCurrentView('home');
      return;
    }
    if (view === 'home') {
      setPendingProduct(null);
      try {
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.removeItem(PENDING_PRODUCT_KEY);
        }
      } catch {}
    }
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Explicit cancel from authentication views
  const handleAuthCancel = () => {
    hasConsumedPendingRef.current = false;
    setPendingProduct(null);
    try {
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.removeItem(PENDING_PRODUCT_KEY);
      }
    } catch {}
    handleNavigate('home');
  };

  // Handle successful login: automatically add pending product if present
  const handleLoginSuccess = () => {
    const pending = pendingProduct || getStoredPendingProduct();
    if (pending && consumePendingProduct(pending)) {
      setNotificationMessage(`"${pending.name}" a été ajouté à votre panier !`);
    } else {
      setNotificationMessage('Connexion réussie !');
    }
    handleNavigate('home');
  };

  // Handle successful registration: automatically add pending product if present
  const handleRegisterSuccess = () => {
    const pending = pendingProduct || getStoredPendingProduct();
    if (pending && consumePendingProduct(pending)) {
      setNotificationMessage(`Compte créé ! "${pending.name}" a été ajouté à votre panier.`);
    } else {
      setNotificationMessage('Compte créé et connecté avec succès !');
    }
    handleNavigate('home');
  };

  // Logout handler
  const handleLogout = () => {
    hasConsumedPendingRef.current = false;
    setPendingProduct(null);
    try {
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.removeItem(PENDING_PRODUCT_KEY);
      }
    } catch {}
    dispatch(logout());
    dispatch(clearCart());
    setNotificationMessage('Vous avez été déconnecté.');
    setCurrentView('home');
  };

  // Filter and sort products (derived state using useMemo for performance)
  const filteredProducts = useMemo(() => {
    return products
      .filter((product) => {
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
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
        return 0; // 'featured' keeps catalog default order
      });
  }, [products, searchQuery, selectedCategory, sortBy]);

  return (
    <div className="app-layout">
      {/* Top Navigation & Cart Indicator */}
      <Header
        onOpenCart={() => setIsCartOpen(true)}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
        currentView={currentView}
      />

      {/* Main Content Area */}
      <main className="main-content">
        {currentView === 'login' && (
          <LoginView
            onSwitchToRegister={() => handleNavigate('register')}
            onSuccess={handleLoginSuccess}
            onCancel={handleAuthCancel}
            pendingProduct={pendingProduct}
          />
        )}

        {currentView === 'register' && (
          <RegisterView
            onSwitchToLogin={() => handleNavigate('login')}
            onSuccess={handleRegisterSuccess}
            onCancel={handleAuthCancel}
            pendingProduct={pendingProduct}
          />
        )}

        {currentView === 'admin' && isAdmin && (
          <AdminProductView onBackToStore={() => handleNavigate('home')} />
        )}

        {currentView === 'home' && (
          <>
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

                {/* Product Grid, Loading, Error, or Empty State */}
                <ProductList
                  products={filteredProducts}
                  loading={productsLoading}
                  error={productsError}
                  onRetry={() => dispatch(fetchProducts())}
                  onAddToCart={handleAddToCart}
                  onProductAdded={handleAddToCart}
                  onResetFilters={handleResetFilters}
                />
              </div>
            </section>
          </>
        )}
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
            <p className="footer-copyright">
              &copy; 2026 AutoZone DZ — Accessoires Automobile. Tous droits réservés.
            </p>
            <p className="footer-academic-note">
              Projet WAMD TD-TP 3 — Licence Informatique &bull; ENSTA
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
