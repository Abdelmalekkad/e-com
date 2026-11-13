import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  registerUser,
  clearAuthError,
  selectAuthLoading,
  selectAuthError,
} from '../features/auth/authSlice';

export default function RegisterView({ onSwitchToLogin, onSuccess, onCancel, pendingProduct }) {
  const dispatch = useDispatch();
  const loading = useSelector(selectAuthLoading);
  const backendError = useSelector(selectAuthError);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [localError, setLocalError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    dispatch(clearAuthError());

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    // Client-side validations
    if (!trimmedName || !trimmedEmail || !password || !confirmPassword) {
      setLocalError('Veuillez remplir tous les champs obligatoires.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setLocalError('Veuillez fournir une adresse email valide.');
      return;
    }

    if (password.length < 8) {
      setLocalError('Le mot de passe doit comporter au moins 8 caractères.');
      return;
    }

    if (password !== confirmPassword) {
      setLocalError('Les mots de passe ne correspondent pas.');
      return;
    }

    const result = await dispatch(
      registerUser({
        name: trimmedName,
        email: trimmedEmail,
        password,
      })
    );

    if (registerUser.fulfilled.match(result)) {
      if (onSuccess) onSuccess();
    }
  };

  const errorMessage = localError || backendError;

  return (
    <div className="auth-view-container">
      <div className="auth-card">
        {/* Header */}
        <div className="auth-card-header">
          <h2 className="auth-title">Créer un compte</h2>
          <p className="auth-subtitle">Rejoignez AutoZone DZ pour vos commandes</p>
        </div>

        {/* Pending Product Notice */}
        {pendingProduct && (
          <div className="auth-pending-alert" role="status" id="auth-pending-product-alert">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
            <span>
              Créez un compte pour ajouter <strong>{pendingProduct.name}</strong> à votre panier.
            </span>
          </div>
        )}

        {/* Error Alert */}
        {errorMessage && (
          <div className="auth-error-alert" role="alert">
            {errorMessage}
          </div>
        )}

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <div className="auth-form-group">
            <label htmlFor="register-name" className="auth-label">
              Nom complet
            </label>
            <input
              id="register-name"
              type="text"
              className="auth-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex. Karim Benali"
              required
              autoFocus
              autoComplete="name"
            />
          </div>

          <div className="auth-form-group">
            <label htmlFor="register-email" className="auth-label">
              Adresse email
            </label>
            <input
              id="register-email"
              type="email"
              className="auth-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nom@exemple.dz"
              required
              autoComplete="email"
            />
          </div>

          <div className="auth-form-group">
            <label htmlFor="register-password" className="auth-label">
              Mot de passe (8 caractères minimum)
            </label>
            <input
              id="register-password"
              type="password"
              className="auth-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              autoComplete="new-password"
            />
          </div>

          <div className="auth-form-group">
            <label htmlFor="register-confirm-password" className="auth-label">
              Confirmer le mot de passe
            </label>
            <input
              id="register-confirm-password"
              type="password"
              className="auth-input"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              required
              autoComplete="new-password"
            />
          </div>

          <button
            type="submit"
            className="auth-submit-btn"
            disabled={loading}
            id="register-submit-btn"
          >
            {loading ? 'Inscription en cours...' : 'Créer mon compte'}
          </button>
        </form>

        {/* Divider */}
        <div className="auth-divider">
          <span>ou</span>
        </div>

        {/* Google OAuth Button */}
        <a
          href="/api/auth/google"
          className="btn-google-auth"
          id="register-google-btn"
          aria-label="Continuer avec Google"
        >
          <svg className="google-icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
          </svg>
          <span>Continuer avec Google</span>
        </a>

        {/* Switch Link */}
        <div className="auth-card-footer">
          <span>Déjà inscrit ?</span>{' '}
          <button
            type="button"
            className="auth-switch-link"
            onClick={() => {
              dispatch(clearAuthError());
              onSwitchToLogin();
            }}
            id="switch-to-login-btn"
          >
            Se connecter
          </button>
        </div>

        {/* Back to Catalogue */}
        <div className="auth-back-link-wrapper">
          <button
            type="button"
            className="auth-back-btn"
            onClick={() => {
              dispatch(clearAuthError());
              if (onCancel) onCancel();
            }}
          >
            &larr; Retour au catalogue
          </button>
        </div>
      </div>
    </div>
  );
}

