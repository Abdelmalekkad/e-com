import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  selectCartItems,
  selectCartTotalQuantity,
  selectCartTotalAmount,
  removeFromCart,
  increaseQuantity,
  decreaseQuantity,
  clearCart
} from '../features/cart/cartSlice';
import { formatDZD } from '../data/products';

export default function CartDrawer({ isOpen, onClose }) {
  const dispatch = useDispatch();
  const cartItems = useSelector(selectCartItems);
  const totalQuantity = useSelector(selectCartTotalQuantity);
  const totalAmount = useSelector(selectCartTotalAmount);

  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [orderConfirmed, setOrderConfirmed] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerWilaya, setCustomerWilaya] = useState('16 - Alger');

  // Close drawer on Escape key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        if (checkoutModalOpen) {
          setCheckoutModalOpen(false);
        } else {
          onClose();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, checkoutModalOpen, onClose]);

  // Lock background body scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const handleConfirmOrder = (e) => {
    e.preventDefault();
    setOrderConfirmed(true);
    dispatch(clearCart());
  };

  const handleCloseModal = () => {
    setCheckoutModalOpen(false);
    setOrderConfirmed(false);
    setCustomerName('');
    setCustomerPhone('');
  };

  if (!isOpen) return null;

  return (
    <div className="cart-backdrop" onClick={onClose} role="presentation">
      <div
        className="cart-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="cart-header">
          <div className="cart-header-title-group">
            <h2 id="cart-drawer-title" className="cart-title">
              Mon Panier
            </h2>
            <span className="cart-count-pill">
              {totalQuantity} {totalQuantity === 1 ? 'article' : 'articles'}
            </span>
          </div>

          <button
            type="button"
            className="cart-close-btn"
            onClick={onClose}
            aria-label="Fermer le panier"
            title="Fermer"
          >
            ×
          </button>
        </div>

        {/* Drawer Body */}
        <div className="cart-body">
          {cartItems.length === 0 ? (
            <div className="cart-empty-view">
              <div className="cart-empty-icon">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="9" cy="21" r="1"></circle>
                  <circle cx="20" cy="21" r="1"></circle>
                  <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                </svg>
              </div>
              <h3 className="cart-empty-heading">Votre panier est vide</h3>
              <p className="cart-empty-subtext">
                Sélectionnez des articles dans notre catalogue pour commencer.
              </p>
              <button
                type="button"
                className="cart-browse-btn"
                onClick={onClose}
              >
                Parcourir les produits
              </button>
            </div>
          ) : (
            <ul className="cart-item-list" aria-label="Articles du panier">
              {cartItems.map((item) => (
                <li key={item.id} className="cart-item-row" id={`cart-item-${item.id}`}>
                  {/* Thumbnail */}
                  <img
                    src={item.image}
                    alt={item.name}
                    className="cart-item-image"
                    loading="lazy"
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=200&q=80';
                    }}
                  />

                  {/* Details */}
                  <div className="cart-item-details">
                    <span className="cart-item-category">{item.category}</span>
                    <h4 className="cart-item-name">{item.name}</h4>
                    <span className="cart-item-unit-price">
                      {formatDZD(item.price)} l'unité
                    </span>

                    {/* Quantity controls */}
                    <div className="cart-item-actions">
                      <div className="quantity-stepper">
                        <button
                          type="button"
                          className="stepper-btn"
                          onClick={() => dispatch(decreaseQuantity(item.id))}
                          aria-label={`Diminuer la quantité de ${item.name}`}
                          title="Diminuer"
                        >
                          −
                        </button>
                        <span className="stepper-value" aria-label={`Quantité: ${item.quantity}`}>
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          className="stepper-btn"
                          onClick={() => dispatch(increaseQuantity(item.id))}
                          aria-label={`Augmenter la quantité de ${item.name}`}
                          title="Augmenter"
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        className="cart-item-remove-btn"
                        onClick={() => dispatch(removeFromCart(item.id))}
                        aria-label={`Supprimer ${item.name}`}
                        title="Supprimer l'article"
                      >
                        Supprimer
                      </button>
                    </div>
                  </div>

                  {/* Line Total */}
                  <div className="cart-item-line-total">
                    {formatDZD(item.price * item.quantity)}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Drawer Footer (Summary & Checkout) */}
        {cartItems.length > 0 && (
          <div className="cart-footer">
            <div className="cart-summary-line">
              <span className="summary-label">Sous-total ({totalQuantity} articles):</span>
              <span className="summary-value">{formatDZD(totalAmount)}</span>
            </div>
            <div className="cart-summary-line delivery-line">
              <span className="summary-label">Livraison:</span>
              <span className="delivery-free">Disponible</span>
            </div>
            <div className="cart-total-line">
              <span className="total-label">Total à payer:</span>
              <span className="total-amount">{formatDZD(totalAmount)}</span>
            </div>

            <div className="cart-footer-buttons">
              <button
                type="button"
                className="checkout-btn"
                onClick={() => setCheckoutModalOpen(true)}
              >
                Commander maintenant
              </button>
              <button
                type="button"
                className="clear-cart-btn"
                onClick={() => dispatch(clearCart())}
              >
                Vider le panier
              </button>
            </div>
          </div>
        )}

        {/* Realistic Checkout Modal - NO EMOJIS */}
        {checkoutModalOpen && (
          <div className="checkout-modal-overlay" onClick={handleCloseModal}>
            <div className="checkout-modal-content" onClick={(e) => e.stopPropagation()}>
              {!orderConfirmed ? (
                <form onSubmit={handleConfirmOrder}>
                  <div className="modal-header-block">
                    <span className="modal-kicker">Paiement à la livraison</span>
                    <h3>Valider votre commande</h3>
                    <p>Vos coordonnées pour l&apos;expédition et la confirmation.</p>
                  </div>

                  <div className="modal-summary-box">
                    <div className="summary-row">
                      <span>Articles ({totalQuantity}):</span>
                      <strong>{formatDZD(totalAmount)}</strong>
                    </div>
                    <div className="summary-row">
                      <span>Livraison:</span>
                      <strong className="delivery-free">Disponible</strong>
                    </div>
                  </div>

                  <div className="checkout-form-fields">
                    <div className="form-group">
                      <label htmlFor="customer-name">Nom et Prénom</label>
                      <input
                        id="customer-name"
                        type="text"
                        required
                        placeholder="Ex: Mohamed Benali"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="customer-phone">Numéro de Téléphone</label>
                      <input
                        id="customer-phone"
                        type="tel"
                        required
                        placeholder="Ex: 0550 12 34 56"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="customer-wilaya">Wilaya de Livraison</label>
                      <select
                        id="customer-wilaya"
                        value={customerWilaya}
                        onChange={(e) => setCustomerWilaya(e.target.value)}
                      >
                        <option value="16 - Alger">16 - Alger</option>
                        <option value="09 - Blida">09 - Blida</option>
                        <option value="31 - Oran">31 - Oran</option>
                        <option value="25 - Constantine">25 - Constantine</option>
                        <option value="19 - Sétif">19 - Sétif</option>
                        <option value="15 - Tizi Ouzou">15 - Tizi Ouzou</option>
                        <option value="06 - Béjaïa">06 - Béjaïa</option>
                        <option value="Autre Wilaya">Autre Wilaya (58 Wilayas)</option>
                      </select>
                    </div>
                  </div>

                  <div className="modal-actions">
                    <button type="submit" className="modal-confirm-btn">
                      Confirmer la commande
                    </button>
                    <button
                      type="button"
                      className="modal-cancel-btn"
                      onClick={handleCloseModal}
                    >
                      Annuler
                    </button>
                  </div>
                </form>
              ) : (
                <div className="order-success-box">
                  <div className="success-badge-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                  </div>
                  <h3>Commande confirmée</h3>
                  <p>
                    Merci <strong>{customerName || 'Cher client'}</strong>. Votre commande a été enregistrée. Notre service expédition vous contactera au <strong>{customerPhone}</strong> avant livraison.
                  </p>
                  <button
                    type="button"
                    className="modal-confirm-btn"
                    onClick={() => {
                      handleCloseModal();
                      onClose();
                    }}
                  >
                    Retour à la boutique
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
