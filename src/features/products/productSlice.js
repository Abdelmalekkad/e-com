import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

/**
 * Async Thunk: Fetch all products from MongoDB backend
 * GET /api/products
 */
export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch('/api/products');
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        return rejectWithValue(
          data?.message || 'Erreur lors de la récupération des produits'
        );
      }

      // The backend returns { success: true, count: N, data: [...] }
      return data?.data || [];
    } catch {
      return rejectWithValue(
        'Impossible de contacter le serveur. Veuillez vérifier votre connexion.'
      );
    }
  }
);

/**
 * Async Thunk: Fetch a single product by legacy ID
 * GET /api/products/:id
 */
export const fetchProductById = createAsyncThunk(
  'products/fetchProductById',
  async (productId, { rejectWithValue }) => {
    try {
      const response = await fetch(`/api/products/${productId}`);
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        return rejectWithValue(
          data?.message || `Produit "${productId}" introuvable`
        );
      }

      return data?.data;
    } catch {
      return rejectWithValue(
        'Impossible de contacter le serveur. Veuillez vérifier votre connexion.'
      );
    }
  }
);

/**
 * Async Thunk: Create a new product (Admin only)
 * POST /api/products
 */
export const createProduct = createAsyncThunk(
  'products/createProduct',
  async (productData, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(productData),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        return rejectWithValue(
          data?.message || 'Erreur lors de la création du produit'
        );
      }

      return data?.data;
    } catch {
      return rejectWithValue(
        'Erreur réseau : impossible de joindre le serveur'
      );
    }
  }
);

/**
 * Async Thunk: Update an existing product (Admin only)
 * PUT /api/products/:id
 */
export const updateProduct = createAsyncThunk(
  'products/updateProduct',
  async ({ id, updates }, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;
      const response = await fetch(`/api/products/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updates),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        return rejectWithValue(
          data?.message || 'Erreur lors de la modification du produit'
        );
      }

      return data?.data;
    } catch {
      return rejectWithValue(
        'Erreur réseau : impossible de joindre le serveur'
      );
    }
  }
);

/**
 * Async Thunk: Delete a product (Admin only)
 * DELETE /api/products/:id
 */
export const deleteProduct = createAsyncThunk(
  'products/deleteProduct',
  async (productId, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;
      const response = await fetch(`/api/products/${productId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        return rejectWithValue(
          data?.message || 'Erreur lors de la suppression du produit'
        );
      }

      return productId;
    } catch {
      return rejectWithValue(
        'Erreur réseau : impossible de joindre le serveur'
      );
    }
  }
);

const initialState = {
  items: [],
  loading: false,
  error: null,
};

export const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    clearProductError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchProducts
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
        state.error = null;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Échec du chargement des produits';
      })

      // fetchProductById
      .addCase(fetchProductById.fulfilled, (state, action) => {
        const product = action.payload;
        if (!product) return;
        const index = state.items.findIndex(
          (p) => p.id === product.id || p.legacyId === product.legacyId
        );
        if (index !== -1) {
          state.items[index] = product;
        } else {
          state.items.push(product);
        }
      })

      // createProduct
      .addCase(createProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        state.loading = false;
        // Prepend new product so it shows at top of the catalog
        state.items.unshift(action.payload);
        state.error = null;
      })
      .addCase(createProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Échec de la création du produit';
      })

      // updateProduct
      .addCase(updateProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        state.loading = false;
        const updated = action.payload;
        if (updated) {
          const index = state.items.findIndex(
            (p) => p.id === updated.id || p.legacyId === updated.legacyId
          );
          if (index !== -1) {
            state.items[index] = updated;
          }
        }
        state.error = null;
      })
      .addCase(updateProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Échec de la mise à jour du produit';
      })

      // deleteProduct
      .addCase(deleteProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.loading = false;
        const deletedId = action.payload;
        state.items = state.items.filter(
          (p) => p.id !== deletedId && p.legacyId !== deletedId
        );
        state.error = null;
      })
      .addCase(deleteProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Échec de la suppression du produit';
      });
  },
});

export const { clearProductError } = productSlice.actions;

// Selectors
export const selectAllProducts = (state) => state.products.items;
export const selectProductsLoading = (state) => state.products.loading;
export const selectProductsError = (state) => state.products.error;
export const selectProductById = (state, id) =>
  state.products.items.find((p) => p.id === id || p.legacyId === id);

export default productSlice.reducer;
