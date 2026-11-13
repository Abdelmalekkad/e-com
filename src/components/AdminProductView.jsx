import React, { useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  selectAllProducts,
  selectProductsLoading,
  selectProductsError,
  createProduct,
  updateProduct,
  deleteProduct,
  fetchProducts,
} from '../features/products/productSlice';
import { formatDZD } from '../data/products';

const CATEGORIES = ['Sécurité', 'Intérieur', 'Électronique', 'Éclairage', 'Nettoyage'];

export default function AdminProductView({ onBackToStore }) {
  const dispatch = useDispatch();
  const products = useSelector(selectAllProducts);
  const loading = useSelector(selectProductsLoading);
  const error = useSelector(selectProductsError);

  // Table filtering states
  const [searchFilter, setSearchFilter] = useState('');
  const [selectedCatFilter, setSelectedCatFilter] = useState('All');

  // Modal State for Add / Edit
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  // Form Fields
  const [formId, setFormId] = useState('');
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('Intérieur');
  const [formPrice, setFormPrice] = useState('');
  const [formStock, setFormStock] = useState('10');
  const [formHighlight, setFormHighlight] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formImage, setFormImage] = useState('/phone_holder.jpg');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete Confirmation Modal State
  const [productToDelete, setProductToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Status notification
  const [statusAlert, setStatusAlert] = useState(null);

  const showNotification = (type, text) => {
    setStatusAlert({ type, text });
    setTimeout(() => {
      setStatusAlert(null);
    }, 4000);
  };

  // Filtered products list for admin table
  const displayedProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCat =
        selectedCatFilter === 'All' || p.category === selectedCatFilter;
      const q = searchFilter.trim().toLowerCase();
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.id && p.id.toLowerCase().includes(q)) ||
        (p.legacyId && p.legacyId.toLowerCase().includes(q)) ||
        p.category.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [products, searchFilter, selectedCatFilter]);

  // Open modal in "Add" mode
  const handleOpenAdd = () => {
    setEditingProduct(null);
    setFormId(`auto-${Date.now().toString().slice(-4)}`);
    setFormName('');
    setFormCategory('Intérieur');
    setFormPrice('');
    setFormStock('10');
    setFormHighlight('');
    setFormDescription('');
    setFormImage('/phone_holder.jpg');
    setFormError('');
    setModalOpen(true);
  };

  // Open modal in "Edit" mode
  const handleOpenEdit = (product) => {
    setEditingProduct(product);
    setFormId(product.legacyId || product.id);
    setFormName(product.name || '');
    setFormCategory(product.category || 'Intérieur');
    setFormPrice(String(product.price ?? ''));
    setFormStock(String(product.stock ?? 0));
    setFormHighlight(product.highlight || '');
    setFormDescription(product.description || '');
    setFormImage(product.image || '');
    setFormError('');
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    if (isSubmitting) return;
    setModalOpen(false);
    setEditingProduct(null);
    setFormError('');
  };

  // Form submission (Add or Edit)
  const handleSubmitForm = async (e) => {
    e.preventDefault();
    setFormError('');

    // Validation
    const trimmedId = formId.trim();
    const trimmedName = formName.trim();
    const parsedPrice = Number(formPrice);
    const parsedStock = Number(formStock);
    const trimmedDesc = formDescription.trim();
    const trimmedImage = formImage.trim();

    if (!trimmedId || !trimmedName || !trimmedDesc || !trimmedImage) {
      setFormError('Veuillez remplir tous les champs obligatoires.');
      return;
    }

    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      setFormError('Le prix doit être un nombre strictement positif.');
      return;
    }

    if (isNaN(parsedStock) || parsedStock < 0) {
      setFormError('Le stock ne peut pas être un nombre négatif.');
      return;
    }

    if (!CATEGORIES.includes(formCategory)) {
      setFormError('Catégorie sélectionnée non valide.');
      return;
    }

    setIsSubmitting(true);

    try {
      if (editingProduct) {
        // Edit existing product
        const targetId = editingProduct.legacyId || editingProduct.id;
        const result = await dispatch(
          updateProduct({
            id: targetId,
            updates: {
              name: trimmedName,
              category: formCategory,
              price: parsedPrice,
              stock: parsedStock,
              highlight: formHighlight.trim(),
              description: trimmedDesc,
              image: trimmedImage,
            },
          })
        );

        if (updateProduct.fulfilled.match(result)) {
          showNotification('success', `Produit "${trimmedName}" modifié avec succès !`);
          setModalOpen(false);
          setEditingProduct(null);
        } else {
          setFormError(result.payload || 'Échec de la modification.');
        }
      } else {
        // Create new product
        const result = await dispatch(
          createProduct({
            legacyId: trimmedId,
            name: trimmedName,
            category: formCategory,
            price: parsedPrice,
            stock: parsedStock,
            highlight: formHighlight.trim(),
            description: trimmedDesc,
            image: trimmedImage,
          })
        );

        if (createProduct.fulfilled.match(result)) {
          showNotification('success', `Produit "${trimmedName}" créé avec succès !`);
          setModalOpen(false);
        } else {
          setFormError(result.payload || 'Échec de la création du produit.');
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Confirm and delete product
  const handleConfirmDelete = async () => {
    if (!productToDelete) return;
    setIsDeleting(true);

    const targetId = productToDelete.legacyId || productToDelete.id;
    const productName = productToDelete.name;

    try {
      const result = await dispatch(deleteProduct(targetId));

      if (deleteProduct.fulfilled.match(result)) {
        showNotification('success', `Produit "${productName}" supprimé avec succès.`);
        setProductToDelete(null);
      } else {
        showNotification('error', result.payload || 'Échec de la suppression du produit.');
      }
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="admin-page-container">
      <div className="container">
        {/* Top Header */}
        <div className="admin-header-bar">
          <div className="admin-title-group">
            <h1 className="admin-main-title">Gestion des Produits</h1>
            <p className="admin-sub-title">
              Interface d'administration AutoZone DZ — Stock &amp; Catalogue MongoDB
            </p>
          </div>

          <div className="admin-header-actions">
            <button
              type="button"
              className="admin-btn-back"
              onClick={onBackToStore}
            >
              &larr; Retour à la boutique
            </button>
            <button
              type="button"
              className="admin-btn-add"
              onClick={handleOpenAdd}
              id="admin-add-product-btn"
            >
              + Ajouter un produit
            </button>
          </div>
        </div>

        {/* Status notification toast */}
        {statusAlert && (
          <div
            className={`admin-alert ${
              statusAlert.type === 'success' ? 'admin-alert-success' : 'admin-alert-error'
            }`}
            role="alert"
          >
            <span>{statusAlert.text}</span>
          </div>
        )}

        {/* Global error alert from Redux */}
        {error && (
          <div className="admin-alert admin-alert-error" role="alert">
            <span>{error}</span>
            <button
              type="button"
              className="admin-alert-retry"
              onClick={() => dispatch(fetchProducts())}
            >
              Réessayer
            </button>
          </div>
        )}

        {/* Admin Toolbar (Search & Filter) */}
        <div className="admin-toolbar-card">
          <div className="admin-toolbar-grid">
            <div className="admin-search-box">
              <input
                type="text"
                className="admin-search-input"
                placeholder="Rechercher par nom, référence ou catégorie..."
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                id="admin-search-input"
              />
              {searchFilter && (
                <button
                  type="button"
                  className="admin-search-clear"
                  onClick={() => setSearchFilter('')}
                >
                  ×
                </button>
              )}
            </div>

            <div className="admin-cat-filter">
              <label htmlFor="admin-category-select" className="admin-filter-label">
                Filtrer par catégorie :
              </label>
              <select
                id="admin-category-select"
                className="admin-select"
                value={selectedCatFilter}
                onChange={(e) => setSelectedCatFilter(e.target.value)}
              >
                <option value="All">Toutes les catégories ({products.length})</option>
                {CATEGORIES.map((cat) => {
                  const count = products.filter((p) => p.category === cat).length;
                  return (
                    <option key={cat} value={cat}>
                      {cat} ({count})
                    </option>
                  );
                })}
              </select>
            </div>
          </div>
        </div>

        {/* Product Table */}
        <div className="admin-table-container">
          {loading && products.length === 0 ? (
            <div className="admin-loading-state">
              <div className="catalog-loading-spinner"></div>
              <p>Chargement du catalogue administrateur...</p>
            </div>
          ) : displayedProducts.length === 0 ? (
            <div className="admin-empty-state">
              <p>Aucun produit ne correspond à votre recherche.</p>
              {(searchFilter || selectedCatFilter !== 'All') && (
                <button
                  type="button"
                  className="admin-btn-secondary"
                  onClick={() => {
                    setSearchFilter('');
                    setSelectedCatFilter('All');
                  }}
                >
                  Réinitialiser les filtres
                </button>
              )}
            </div>
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-product-table">
                <thead>
                  <tr>
                    <th style={{ width: '60px' }}>Image</th>
                    <th>Réf. / Nom</th>
                    <th>Catégorie</th>
                    <th>Prix</th>
                    <th>Stock</th>
                    <th style={{ width: '150px', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {displayedProducts.map((p) => {
                    const refId = p.legacyId || p.id;
                    const isLowStock = p.stock <= 5;
                    const isOutOfStock = p.stock === 0;

                    return (
                      <tr key={refId} id={`admin-row-${refId}`}>
                        <td>
                          <div className="admin-product-thumb">
                            <img
                              src={p.image}
                              alt={p.name}
                              loading="lazy"
                              onError={(e) => {
                                e.target.src = '/phone_holder.jpg';
                              }}
                            />
                          </div>
                        </td>
                        <td>
                          <div className="admin-product-info">
                            <span className="admin-product-id">[{refId}]</span>
                            <strong className="admin-product-name">{p.name}</strong>
                            {p.highlight && (
                              <span className="admin-product-highlight">{p.highlight}</span>
                            )}
                          </div>
                        </td>
                        <td>
                          <span className="admin-category-badge">{p.category}</span>
                        </td>
                        <td>
                          <strong className="admin-price">{formatDZD(p.price)}</strong>
                        </td>
                        <td>
                          <span
                            className={`admin-stock-badge ${
                              isOutOfStock
                                ? 'stock-empty'
                                : isLowStock
                                ? 'stock-low'
                                : 'stock-ok'
                            }`}
                          >
                            {p.stock} en stock
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div className="admin-row-actions">
                            <button
                              type="button"
                              className="admin-btn-edit"
                              onClick={() => handleOpenEdit(p)}
                              title="Modifier ce produit"
                              id={`edit-btn-${refId}`}
                            >
                              Modifier
                            </button>
                            <button
                              type="button"
                              className="admin-btn-delete"
                              onClick={() => setProductToDelete(p)}
                              title="Supprimer ce produit"
                              id={`delete-btn-${refId}`}
                            >
                              Supprimer
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal Dialog for Add / Edit */}
      {modalOpen && (
        <div className="admin-modal-overlay" role="dialog" aria-modal="true">
          <div className="admin-modal-card">
            <div className="admin-modal-header">
              <h2 className="admin-modal-title">
                {editingProduct ? 'Modifier le Produit' : 'Ajouter un Nouveau Produit'}
              </h2>
              <button
                type="button"
                className="admin-modal-close"
                onClick={handleCloseModal}
                disabled={isSubmitting}
                aria-label="Fermer la boîte de dialogue"
              >
                ×
              </button>
            </div>

            {formError && (
              <div className="admin-alert admin-alert-error" role="alert">
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmitForm} className="admin-modal-form" noValidate>
              <div className="admin-form-row">
                <div className="admin-form-group" style={{ flex: '0 0 160px' }}>
                  <label htmlFor="prod-id" className="admin-form-label">
                    Référence (ID) *
                  </label>
                  <input
                    id="prod-id"
                    type="text"
                    className="admin-form-input"
                    value={formId}
                    onChange={(e) => setFormId(e.target.value)}
                    disabled={Boolean(editingProduct) || isSubmitting}
                    required
                    placeholder="Ex. auto-24"
                  />
                </div>

                <div className="admin-form-group" style={{ flex: '1' }}>
                  <label htmlFor="prod-name" className="admin-form-label">
                    Nom du Produit *
                  </label>
                  <input
                    id="prod-name"
                    type="text"
                    className="admin-form-input"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    disabled={isSubmitting}
                    required
                    placeholder="Ex. Compresseur d'air 12V Compact"
                    autoFocus
                  />
                </div>
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group" style={{ flex: '1' }}>
                  <label htmlFor="prod-category" className="admin-form-label">
                    Catégorie *
                  </label>
                  <select
                    id="prod-category"
                    className="admin-form-select"
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    disabled={isSubmitting}
                    required
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="admin-form-group" style={{ flex: '1' }}>
                  <label htmlFor="prod-price" className="admin-form-label">
                    Prix (DZD) *
                  </label>
                  <input
                    id="prod-price"
                    type="number"
                    min="1"
                    step="50"
                    className="admin-form-input"
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    disabled={isSubmitting}
                    required
                    placeholder="Ex. 4500"
                  />
                </div>

                <div className="admin-form-group" style={{ flex: '1' }}>
                  <label htmlFor="prod-stock" className="admin-form-label">
                    Stock disponible *
                  </label>
                  <input
                    id="prod-stock"
                    type="number"
                    min="0"
                    step="1"
                    className="admin-form-input"
                    value={formStock}
                    onChange={(e) => setFormStock(e.target.value)}
                    disabled={isSubmitting}
                    required
                    placeholder="Ex. 15"
                  />
                </div>
              </div>

              <div className="admin-form-group">
                <label htmlFor="prod-highlight" className="admin-form-label">
                  Points forts (court résumé)
                </label>
                <input
                  id="prod-highlight"
                  type="text"
                  className="admin-form-input"
                  value={formHighlight}
                  onChange={(e) => setFormHighlight(e.target.value)}
                  disabled={isSubmitting}
                  placeholder="Ex. 150 PSI / Écran Digital / Lampe LED"
                />
              </div>

              <div className="admin-form-group">
                <label htmlFor="prod-desc" className="admin-form-label">
                  Description détaillée *
                </label>
                <textarea
                  id="prod-desc"
                  rows="3"
                  className="admin-form-textarea"
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  disabled={isSubmitting}
                  required
                  placeholder="Description complète des caractéristiques, compatibilité et utilisation du produit..."
                />
              </div>

              <div className="admin-form-group">
                <label htmlFor="prod-image" className="admin-form-label">
                  URL ou chemin de l'image *
                </label>
                <input
                  id="prod-image"
                  type="text"
                  className="admin-form-input"
                  value={formImage}
                  onChange={(e) => setFormImage(e.target.value)}
                  disabled={isSubmitting}
                  required
                  placeholder="Ex. /phone_holder.jpg ou https://images.unsplash.com/..."
                />
              </div>

              <div className="admin-modal-actions">
                <button
                  type="button"
                  className="admin-btn-secondary"
                  onClick={handleCloseModal}
                  disabled={isSubmitting}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="admin-btn-primary"
                  disabled={isSubmitting}
                  id="admin-save-product-btn"
                >
                  {isSubmitting
                    ? 'Enregistrement...'
                    : editingProduct
                    ? 'Sauvegarder les modifications'
                    : 'Créer le produit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {productToDelete && (
        <div className="admin-modal-overlay" role="dialog" aria-modal="true">
          <div className="admin-modal-card admin-modal-confirm">
            <h3 className="admin-confirm-title">Confirmer la suppression</h3>
            <p className="admin-confirm-text">
              Êtes-vous sûr de vouloir supprimer définitivement le produit :
              <br />
              <strong>{productToDelete.name}</strong> ({productToDelete.legacyId || productToDelete.id}) ?
            </p>
            <p className="admin-confirm-warning">
              Cette action supprimera l'article de la base de données MongoDB et du catalogue public.
            </p>

            <div className="admin-modal-actions">
              <button
                type="button"
                className="admin-btn-secondary"
                onClick={() => setProductToDelete(null)}
                disabled={isDeleting}
              >
                Annuler
              </button>
              <button
                type="button"
                className="admin-btn-danger"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                id="admin-confirm-delete-btn"
              >
                {isDeleting ? 'Suppression...' : 'Supprimer définitivement'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

