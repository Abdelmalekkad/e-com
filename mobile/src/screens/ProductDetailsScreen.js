import { useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useCart } from '../context/CartContext';

function formatDZD(price) {
  if (typeof price !== 'number') return '— DZD';
  return `${price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} DZD`;
}

export default function ProductDetailsScreen({ navigation, route }) {
  const product = route.params?.product;
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [imageFailed, setImageFailed] = useState(false);
  const [confirmationMessage, setConfirmationMessage] = useState('');
  const [confirmationIsError, setConfirmationIsError] = useState(false);

  // Handle missing product parameter
  if (!product) {
    return (
      <View style={styles.emptyContainer}>
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Aucun produit sélectionné</Text>
          <Text style={styles.emptyText}>
            Veuillez choisir un produit depuis le catalogue pour voir ses
            détails.
          </Text>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => navigation.navigate('Products')}
          >
            <Text style={styles.primaryButtonText}>Retour au Catalogue</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const availableStock = typeof product.stock === 'number' ? product.stock : 0;
  const isOutOfStock = availableStock <= 0;

  const hasRemoteImage =
    typeof product.image === 'string' &&
    (product.image.startsWith('http://') ||
      product.image.startsWith('https://'));

  const handleDecrease = () => {
    setConfirmationMessage('');
    setQuantity((prev) => Math.max(1, prev - 1));
  };

  const handleIncrease = () => {
    setConfirmationMessage('');
    setQuantity((prev) => Math.min(availableStock, prev + 1));
  };

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    const result = addToCart(product, quantity);
    setConfirmationIsError(!result.added);
    setConfirmationMessage(result.message);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.card}>
        {/* Product Image or Fallback Placeholder */}
        {hasRemoteImage && !imageFailed ? (
          <Image
            source={{ uri: product.image }}
            style={styles.productImage}
            resizeMode="cover"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text style={styles.imagePlaceholderCategory}>
              {product.category || 'AutoZone DZ'}
            </Text>
            <Text style={styles.imagePlaceholderNote}>Aperçu non disponible</Text>
          </View>
        )}

        <View style={styles.cardBody}>
          {/* Category & Stock Badge Row */}
          <View style={styles.metaRow}>
            <Text style={styles.category}>{product.category}</Text>
            <View
              style={[
                styles.stockBadge,
                isOutOfStock
                  ? styles.stockEmpty
                  : availableStock <= 5
                  ? styles.stockLow
                  : styles.stockOk,
              ]}
            >
              <Text
                style={[
                  styles.stockBadgeText,
                  isOutOfStock
                    ? styles.stockEmptyText
                    : availableStock <= 5
                    ? styles.stockLowText
                    : styles.stockOkText,
                ]}
              >
                {isOutOfStock
                  ? 'Rupture de stock'
                  : availableStock <= 5
                  ? `Stock limité (${availableStock})`
                  : `${availableStock} en stock`}
              </Text>
            </View>
          </View>

          {/* Product Name */}
          <Text style={styles.title}>{product.name}</Text>

          {/* Optional Highlight */}
          {product.highlight ? (
            <View style={styles.highlightBox}>
              <Text style={styles.highlightText}>{product.highlight}</Text>
            </View>
          ) : null}

          {/* Price */}
          <Text style={styles.price}>{formatDZD(product.price)}</Text>

          {/* Description */}
          <Text style={styles.sectionLabel}>Description</Text>
          <Text style={styles.description}>{product.description}</Text>

          {/* Quantity Selector */}
          <View style={styles.quantitySection}>
            <Text style={styles.sectionLabel}>Quantité</Text>
            <View style={styles.quantityControls}>
              <TouchableOpacity
                style={[
                  styles.qtyButton,
                  (isOutOfStock || quantity <= 1) && styles.qtyButtonDisabled,
                ]}
                onPress={handleDecrease}
                disabled={isOutOfStock || quantity <= 1}
              >
                <Text style={styles.qtyButtonText}>−</Text>
              </TouchableOpacity>

              <Text style={styles.qtyValue}>{isOutOfStock ? 0 : quantity}</Text>

              <TouchableOpacity
                style={[
                  styles.qtyButton,
                  (isOutOfStock || quantity >= availableStock) &&
                    styles.qtyButtonDisabled,
                ]}
                onPress={handleIncrease}
                disabled={isOutOfStock || quantity >= availableStock}
              >
                <Text style={styles.qtyButtonText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Confirmation Message */}
          {confirmationMessage ? (
            <View
              style={[
                styles.confirmationBox,
                confirmationIsError && styles.confirmationBoxError,
              ]}
            >
              <Text
                style={[
                  styles.confirmationText,
                  confirmationIsError && styles.confirmationTextError,
                ]}
              >
                {confirmationMessage}
              </Text>
            </View>
          ) : null}

          {/* Add to Cart Button */}
          <TouchableOpacity
            style={[
              styles.primaryButton,
              isOutOfStock && styles.primaryButtonDisabled,
            ]}
            onPress={handleAddToCart}
            disabled={isOutOfStock}
          >
            <Text style={styles.primaryButtonText}>
              {isOutOfStock ? 'Indisponible' : 'Ajouter au panier'}
            </Text>
          </TouchableOpacity>

          {/* Navigate to Cart */}
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => navigation.navigate('Cart')}
          >
            <Text style={styles.secondaryButtonText}>Voir le Panier</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f6f8',
  },
  scrollContent: {
    padding: 16,
  },
  emptyContainer: {
    flex: 1,
    backgroundColor: '#f5f6f8',
    padding: 20,
    justifyContent: 'center',
  },
  emptyCard: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    padding: 24,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    overflow: 'hidden',
  },
  productImage: {
    width: '100%',
    height: 220,
    backgroundColor: '#f1f5f9',
  },
  imagePlaceholder: {
    width: '100%',
    height: 170,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  imagePlaceholderCategory: {
    fontSize: 16,
    fontWeight: '700',
    color: '#475569',
    marginBottom: 4,
  },
  imagePlaceholderNote: {
    fontSize: 12,
    color: '#94a3b8',
  },
  cardBody: {
    padding: 18,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  category: {
    fontSize: 12,
    fontWeight: '700',
    color: '#e05a00',
    textTransform: 'uppercase',
  },
  stockBadge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
  },
  stockOk: {
    backgroundColor: '#f0fdf4',
    borderColor: '#bbf7d0',
  },
  stockLow: {
    backgroundColor: '#fffbeb',
    borderColor: '#fde68a',
  },
  stockEmpty: {
    backgroundColor: '#fef2f2',
    borderColor: '#fecaca',
  },
  stockBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  stockOkText: {
    color: '#166534',
  },
  stockLowText: {
    color: '#b45309',
  },
  stockEmptyText: {
    color: '#991b1b',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 10,
  },
  highlightBox: {
    alignSelf: 'flex-start',
    backgroundColor: '#fff7ed',
    borderWidth: 1,
    borderColor: '#fed7aa',
    borderRadius: 6,
    paddingVertical: 5,
    paddingHorizontal: 10,
    marginBottom: 12,
  },
  highlightText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#9a3412',
  },
  price: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 16,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 6,
  },
  description: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 21,
    marginBottom: 20,
  },
  quantitySection: {
    marginBottom: 18,
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  qtyButton: {
    width: 38,
    height: 38,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyButtonDisabled: {
    opacity: 0.4,
    backgroundColor: '#f1f5f9',
  },
  qtyButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
  },
  qtyValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0f172a',
    minWidth: 28,
    textAlign: 'center',
  },
  confirmationBox: {
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    borderRadius: 8,
    padding: 12,
    marginBottom: 14,
  },
  confirmationBoxError: {
    backgroundColor: '#fef2f2',
    borderColor: '#fecaca',
  },
  confirmationText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#166534',
    textAlign: 'center',
  },
  confirmationTextError: {
    color: '#991b1b',
  },
  primaryButton: {
    backgroundColor: '#e05a00',
    paddingVertical: 13,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  primaryButtonDisabled: {
    backgroundColor: '#cbd5e1',
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: '#1e293b',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
});
