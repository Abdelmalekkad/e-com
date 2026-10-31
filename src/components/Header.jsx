import React from 'react';
import { useSelector } from 'react-redux';
import { selectCartTotalQuantity } from '../features/cart/cartSlice';

export default function Header({ onOpenCart }) {
  const totalQuantity = useSelector(selectCartTotalQuantity);

  return (
    <header className="site-header">
      <div className="container header-main">
        {/* Simple text-based wordmark on the left */}
        <a href="#" className="brand-group" aria-label="AutoZone Accueil">
          <span className="brand-name">AutoZone</span>
        </a>

        {/* Clean horizontal navigation on the right */}
        <nav className="site-nav" aria-label="Navigation principale">
          <a href="#catalogue" className="nav-link">Catalogue</a>
          <a href="#apropos" className="nav-link">À propos</a>
          <a href="#contact" className="nav-link">Contact</a>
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
