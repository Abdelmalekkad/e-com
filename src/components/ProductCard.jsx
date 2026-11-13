import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { selectCartItems } from '../features/cart/cartSlice';
import { formatDZD } from '../data/products';

export default function ProductCard({ product, onAddToCart, onProductAdded }) {
  const cartItems = useSelector(selectCartItems);
  const [imageError, setImageError] = useState(false);

  const cartItem = cartItems.find((item) => item.id === product.id);
  const quantityInCart = cartItem ? cartItem.quantity : 0;

  // Delegate strictly to authentication-gated handler in App.jsx
  const handleAddToCart = () => {
    if (onAddToCart) {
      onAddToCart(product);
    } else if (onProductAdded) {
      onProductAdded(product);
    }
  };

  const fallbackSrc = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><rect width="200" height="200" fill="%23f5f5f5"/><text x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%23aaa" font-family="sans-serif" font-size="13">Image</text></svg>`;

  return (
    <article className="product-card" id={`product-${product.id}`}>
      <div className="product-card-image">
        <img
          src={imageError ? fallbackSrc : product.image}
          alt={product.name}
          loading="lazy"
          onError={() => setImageError(true)}
        />
      </div>
      <div className="product-card-body">
        <h3 className="product-card-name" title={product.name}>{product.name}</h3>
        <div className="product-card-footer">
          <span className="product-card-price">{formatDZD(product.price)}</span>
          <button
            type="button"
            className="product-card-btn"
            onClick={handleAddToCart}
            aria-label={`Ajouter ${product.name} au panier`}
          >
            {quantityInCart > 0 ? `Ajouter (${quantityInCart})` : 'Ajouter'}
          </button>
        </div>
      </div>
    </article>
  );
}
