# AutoZone DZ — Application E-Commerce React + Redux

**École Nationale Supérieure de Technologie et des Technologies Avancées (ENSTA)**  
**Spécialité :** SS / IA — Premier Semestre 2026  
**Module :** WAMD (Web Applications & Mobile Development)  
**Devoir :** TD-TP 2 — Création d'une application React avec gestion d'état globale Redux  
**Nom de l'étudiant :** KADDOUR Abdelmalek Islam  
**Enseignant :** Dr. S. SENHADJI  

---

## 1. Présentation du Projet

**AutoZone DZ** est une boutique en ligne spécialisée dans les équipements et accessoires automobiles en Algérie. L'application propose un catalogue varié (sécurité, intérieur, électronique embarquée, éclairage LED, nettoyage et entretien) avec tarification réaliste en **Dinar Algérien (DZD)**.

L'objectif principal de ce travail pratique est de consolider l'architecture basée sur des **composants réutilisables React** et de mettre en œuvre une gestion d'état centralisée et prédictible via **Redux Toolkit et React-Redux**.

---

## 2. Technologies & Outils

| Outil / Technologie | Version | Rôle dans le projet |
| :--- | :--- | :--- |
| **React.js** | `^19.2.0` | Interface utilisateur déclarative et basée sur les composants |
| **JSX** | ECMAScript 2024 | Syntaxe et structure visuelle des composants |
| **Redux Toolkit** | `^2.13.0` | Gestion d'état global normalisée (`createSlice`, `configureStore`) |
| **React-Redux** | `^9.3.0` | Liaisons React pour Redux (`Provider`, `useSelector`, `useDispatch`) |
| **Vite** | `^8.3.0` | Serveur de développement ultrarapide et bundler de production |
| **Vanilla CSS** | CSS3 moderne | Styles personnalisés, variables CSS, design responsive sans dépendance superflue |
| **Node.js / npm** | Node v20+ | Gestionnaire de paquets et environnement d'exécution |

---

## 3. Architecture & Structure des Fichiers

```
src/
├── app/
│   └── store.js              # Configuration du store central Redux
├── features/
│   └── cart/
│       └── cartSlice.js       # Slice Redux : reducers, actions et sélecteurs
├── data/
│   └── products.js           # Catalogue des produits (DZD, catégories, stock)
├── components/
│   ├── Header.jsx            # En-tête, marque, navigation & badge dynamique du panier
│   ├── SearchBar.jsx         # Champ de recherche en direct avec bouton effacer
│   ├── CategoryFilter.jsx    # Filtres interactifs par catégorie (Pilules)
│   ├── SortSelect.jsx        # Sélecteur de tri (Prix croissant/décroissant, Nom, etc.)
│   ├── ProductCard.jsx       # Carte produit réutilisable (fallback image, badges, action ajout)
│   ├── ProductList.jsx       # Grille responsive avec gestion d'état vide
│   ├── CartDrawer.jsx        # Tiroir latéral panier (incrément, décrément, suppression, total DZD)
│   └── Notification.jsx      # Toast de confirmation d'ajout au panier
├── App.jsx                   # Composant coordinateur principal (états locaux de filtres/tiroir)
├── main.jsx                  # Point d'entrée montant <Provider store={store}>
└── index.css                 # Feuille de style responsive complète
```

### Concepts React Démontrés :
1. **Composants Fonctionnels & JSX** : Tous les éléments d'interface sont des composants fonctionnels purs.
2. **Réutilisabilité & Props** : Découpage modulaire avec transmission propre de données et de callbacks.
3. **État Local (`useState`)** : Réservé aux comportements purement locaux :
   - Recherche textuelle (`searchQuery`).
   - Catégorie sélectionnée (`selectedCategory`).
   - Critère de tri (`sortBy`).
   - Visibilité du panier (`isCartOpen`).
   - Messages de notification toast (`notificationMessage`).
4. **Optimisation des performances (`useMemo`)** : Le filtrage et le tri du catalogue sont mémorisés pour éviter tout recalcul superflu.
5. **Gestion d'événements** : Accessibilité (fermeture par touche Échap, validation, clics).

---

## 4. Architecture Redux & Gestion d'État

### Pourquoi Redux pour le panier ?
Dans une application e-commerce, plusieurs composants non apparentés doivent lire et modifier l'état du panier en simultané :
- Le **`Header`** doit afficher le nombre total d'articles dans son badge.
- La **`ProductCard`** doit pouvoir déclencher l'action d'ajout et refléter la quantité présente dans le panier.
- Le **`CartDrawer`** a besoin de la liste complète des articles, recalcule le sous-total et le montant total, et permet d'ajuster les quantités ou de vider le panier.

Redux Toolkit centralise cet état global pour éliminer le *prop drilling*.

### Détails d'Implémentation Redux Toolkit :

#### 1. Configuration du Store (`src/app/store.js`)
```javascript
import { configureStore } from '@reduxjs/toolkit';
import cartReducer from '../features/cart/cartSlice';

export const store = configureStore({
  reducer: {
    cart: cartReducer
  }
});
```

#### 2. Cart Slice (`src/features/cart/cartSlice.js`)
- **État Initial :**
  ```javascript
  const initialState = {
    items: [] // Chaque élément : { id, name, price, category, image, quantity }
  };
  ```

- **Reducers & Actions :**
  - `addToCart(product)` : Ajoute un article ou incrémente sa quantité s'il existe déjà.
  - `removeFromCart(productId)` : Supprime l'article sélectionné du panier.
  - `increaseQuantity(productId)` : Incrémente la quantité de 1.
  - `decreaseQuantity(productId)` : Décrémente la quantité de 1 (suppression automatique si elle tombe à 0).
  - `clearCart()` : Réinitialise et vide le panier.

- **Sélecteurs :**
  - `selectCartItems` : Renvoie la liste des articles du panier.
  - `selectCartTotalQuantity` : Calcule dynamiquement le nombre total d'articles.
  - `selectCartTotalAmount` : Calcule la somme globale `Σ(prix * quantité)`.

#### 3. Intégration React-Redux
- **`Provider`** dans `src/main.jsx` enveloppe l'application pour rendre le store accessible à tous les composants descendants.
- **`useSelector`** : Sélectionne et écoute les données de manière réactive.
- **`useDispatch`** : Permet de dispatcher les actions vers le store.

---

## 5. Fonctionnalités Implémentées

- **Exigences Pédagogiques :**
  - [x] Grille de produits complète avec visuel, catégorie, titre, description, prix en DZD et bouton d'action.
  - [x] Mécanisme de fallback d'image pour prévenir toute erreur de chargement.
  - [x] Panier interactif sous forme de tiroir latéral (slide-over drawer).
  - [x] Gestion précise des quantités : incrémentation, décrémentation et suppression à 0.
  - [x] Synchronisation immédiate du compteur dans le header et des totaux.
  - [x] Suppression unitaire et vidage global du panier.
  - [x] État panier vide avec incitation à l'achat.
  - [x] Architecture Redux Toolkit complète (store, slice, reducers, actions, selectors).
- **Améliorations UX & Ergonomie :**
  - [x] Recherche en direct filtrant par nom, catégorie et description.
  - [x] Filtrage par catégories (Sécurité, Intérieur, Électronique, Éclairage, Nettoyage).
  - [x] Tri dynamique (Prix croissant/décroissant, alphabétique, vedettes).
  - [x] Toast de confirmation animé lors de chaque ajout au panier.
  - [x] Design 100% responsive adapté aux écrans Desktop, Tablette et Mobile.

---

## 6. Lancement et Test du Projet

### Prérequis
- Node.js (version 18 ou supérieure recommandée)
- npm (version 9 ou supérieure)

### 1. Installation des dépendances
```bash
npm install
```

### 2. Démarrage en mode développement
```bash
npm run dev
```
Ouvrez votre navigateur sur l'adresse locale affichée (généralement `http://localhost:5173/`).

### 3. Compilation pour la production
```bash
npm run build
```

---

## 7. Guide de Démonstration pour la Soutenance

Lors de la présentation orale devant l'enseignant :

1. **Présentation générale :** Présenter l'interface AutoZone DZ, la grille de produits et l'en-tête responsive.
2. **Démonstration de Redux (Ajout au panier) :**
   - Cliquer sur « Ajouter au panier » sur un article.
   - Montrer l'incrémentation instantanée du badge dans l'en-tête (`useSelector`).
   - Montrer la notification toast confirmant l'ajout.
   - Cliquer à nouveau pour montrer que la quantité augmente sans dupliquer la ligne.
3. **Gestion du tiroir panier :**
   - Ouvrir le tiroir panier.
   - Tester les boutons `+` et `−` pour vérifier le recalcul dynamique du total en DZD.
   - Décrémenter jusqu'à 0 ou cliquer sur la corbeille pour illustrer la suppression.
4. **Recherche et filtres :**
   - Filtrer par catégorie (ex: « Électronique »).
   - Utiliser la barre de recherche en direct pour trouver un produit spécifique.
5. **Revue de code :**
   - Ouvrir `src/features/cart/cartSlice.js` pour expliquer les reducers et actions `createSlice`.
   - Montrer l'utilisation des hooks `useSelector` et `useDispatch` dans les composants.

---

*Projet réalisé dans le cadre du TD-TP 2 WAMD — ENSTA 2026.*
