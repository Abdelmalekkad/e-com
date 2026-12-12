import { createContext, useContext, useMemo, useState } from 'react';

const CartContext = createContext(null);

function getProductId(product) {
  return product?.id || product?.legacyId || product?._id;
}

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);

  // Add a product with a requested quantity while respecting available stock
  const addToCart = (product, quantityToAdd = 1) => {
    const productId = getProductId(product);
    if (!productId) {
      return { added: false, message: 'Produit invalide.' };
    }

    const availableStock = typeof product.stock === 'number' ? product.stock : 0;
    if (availableStock <= 0) {
      return { added: false, message: 'Ce produit est en rupture de stock.' };
    }

    const safeQty = Math.max(1, quantityToAdd);
    const existingItem = items.find((item) => item.id === productId);
    const currentQty = existingItem ? existingItem.quantity : 0;
    const remainingStock = availableStock - currentQty;

    if (remainingStock <= 0) {
      return {
        added: false,
        message: `Stock maximum (${availableStock}) déjà atteint dans le panier.`,
      };
    }

    const qtyToApply = Math.min(safeQty, remainingStock);

    setItems((prevItems) => {
      const index = prevItems.findIndex((item) => item.id === productId);
      if (index !== -1) {
        return prevItems.map((item) =>
          item.id === productId
            ? {
                ...item,
                quantity: Math.min(availableStock, item.quantity + qtyToApply),
              }
            : item
        );
      }

      return [
        ...prevItems,
        {
          id: productId,
          name: product.name,
          category: product.category,
          price: product.price,
          image: product.image,
          stock: availableStock,
          quantity: qtyToApply,
        },
      ];
    });

    if (qtyToApply < safeQty) {
      return {
        added: true,
        message: `Quantité ajustée : ${qtyToApply} ajouté(s) (limite de stock ${availableStock} atteinte).`,
      };
    }

    return {
      added: true,
      message: `${qtyToApply} × "${product.name}" ajouté au panier.`,
    };
  };

  // Increase quantity by 1 without exceeding available stock
  const increaseQuantity = (productId) => {
    setItems((prevItems) =>
      prevItems.map((item) => {
        if (item.id !== productId) return item;
        if (item.quantity >= item.stock) return item;
        return { ...item, quantity: item.quantity + 1 };
      })
    );
  };

  // Decrease quantity by 1 with a minimum of 1
  const decreaseQuantity = (productId) => {
    setItems((prevItems) =>
      prevItems.map((item) => {
        if (item.id !== productId) return item;
        if (item.quantity <= 1) return item;
        return { ...item, quantity: item.quantity - 1 };
      })
    );
  };

  // Remove a product completely from the cart
  const removeFromCart = (productId) => {
    setItems((prevItems) => prevItems.filter((item) => item.id !== productId));
  };

  const totalQuantity = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const totalPrice = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  const value = {
    items,
    totalQuantity,
    totalPrice,
    addToCart,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart doit être utilisé à l’intérieur de CartProvider');
  }
  return context;
}
