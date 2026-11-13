import React from 'react';
import { useSelector } from 'react-redux';
import { selectCartTotalQuantity } from '../features/cart/cartSlice';
import {
  selectCurrentUser,
  selectIsAuthenticated,
  selectIsAdmin,
} from '../features/auth/authSlice';

export default function Header({ onOpenCart, onNavigate, onLogout, currentView = 'home' }) {
  const totalQuantity = useSelector(selectCartTotalQuantity);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isAdmin = useSelector(selectIsAdmin);
  const user = useSelector(selectCurrentUser);

  return (
    <header className="site-header">
      <div className="container header-main">
        {/* Simple text-based wordmark on the left */}
        <a
          href="#"
          className="brand-group"
          aria-label="AutoZone Accueil"
          onClick={(e) => {
            e.preventDefault();
            if (onNavigate) onNavigate('home');
          }}
        >
          <span className="brand-name">AutoZone</span>
        </a>

        {/* Clean horizontal navigation on the right */}
        <nav className="site-nav" aria-label="Navigation principale">
          <a
            href="#catalogue"
            className={`nav-link ${currentView === 'home' ? 'active' : ''}`}
            onClick={() => {
              if (onNavigate) onNavigate('home');
            }}
          >
            Catalogue
          </a>
          <a
            href="#apropos"
            className="nav-link"
            onClick={() => {
              if (onNavigate) onNavigate('home');
            }}
          >
            À propos
          </a>
          <a
            href="#contact"
            className="nav-link"
            onClick={() => {
              if (onNavigate) onNavigate('home');
            }}
          >
            Contact
          </a>

          {/* Admin Navigation Entry (Strictly visible only to authenticated administrators) */}
          {isAuthenticated && isAdmin && (
            <button
              type="button"
              className={`nav-link nav-admin-btn ${currentView === 'admin' ? 'active' : ''}`}
              onClick={() => {
                if (onNavigate) onNavigate('admin');
              }}
              id="nav-admin-link"
              title="Interface d'administration des produits"
            >
              Administration
            </button>
          )}

          {/* Authentication Entry Point */}
          {isAuthenticated ? (
            <div className="nav-user-group">
              <span className="nav-user-name" title={user?.email || ''}>
                {user?.name ? user.name.split(' ')[0] : 'Mon Compte'}
                {isAdmin && <span className="nav-role-badge">Admin</span>}
              </span>
              <button
                type="button"
                className="nav-link nav-logout-btn"
                onClick={onLogout}
                id="nav-logout-btn"
                title="Se déconnecter"
              >
                Déconnexion
              </button>
            </div>
          ) : (
            <button
              type="button"
              className={`nav-auth-btn ${currentView === 'login' || currentView === 'register' ? 'active' : ''}`}
              onClick={() => {
                if (onNavigate) onNavigate('login');
              }}
              id="nav-login-btn"
            >
              Connexion
            </button>
          )}

          {/* Cart Trigger */}
          <button
            type="button"
            className="nav-cart-btn"
            onClick={onOpenCart}
            aria-label={`Ouvrir le panier (${totalQuantity} article${totalQuantity !== 1 ? 's' : ''})`}
            id="cart-trigger-btn"
          >
            <span>Panier</span>
            <span className="nav-cart-badge" id="cart-count-badge">
              {totalQuantity}
            </span>
          </button>
        </nav>
      </div>
    </header>
  );
}
