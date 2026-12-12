import { useState } from 'react';
import {
  FlatList,
  Image,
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

function CartItemRow({ item, onIncrease, onDecrease, onRemove }) {
  const [imageFailed, setImageFailed] = useState(false);
  const hasRemoteImage =
    typeof item.image === 'string' &&
    (item.image.startsWith('http://') || item.image.startsWith('https://'));

  const subtotal = item.price * item.quantity;

  return (
    <View style={styles.itemCard}>
      <View style={styles.itemTopRow}>
        {hasRemoteImage && !imageFailed ? (
          <Image
            source={{ uri: item.image }}
            style={styles.itemImage}
            resizeMode="cover"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text style={styles.imagePlaceholderText}>
              {item.category || 'Auto'}
            </Text>
          </View>
        )}

        <View style={styles.itemInfo}>
          <Text style={styles.itemName} numberOfLines={2}>
            {item.name}
          </Text>
          <Text style={styles.unitPrice}>
            Prix unitaire : {formatDZD(item.price)}
          </Text>
          <Text style={styles.stockNote}>Stock disponible : {item.stock}</Text>
        </View>
      </View>

      <View style={styles.itemBottomRow}>
        {/* Quantity controls (min 1, max stock) */}
        <View style={styles.quantityControls}>
          <TouchableOpacity
            style={[
              styles.qtyButton,
              item.quantity <= 1 && styles.qtyButtonDisabled,
            ]}
            onPress={() => onDecrease(item.id)}
            disabled={item.quantity <= 1}
          >
            <Text style={styles.qtyButtonText}>−</Text>
          </TouchableOpacity>

          <Text style={styles.qtyValue}>{item.quantity}</Text>

          <TouchableOpacity
            style={[
              styles.qtyButton,
              item.quantity >= item.stock && styles.qtyButtonDisabled,
            ]}
            onPress={() => onIncrease(item.id)}
            disabled={item.quantity >= item.stock}
          >
            <Text style={styles.qtyButtonText}>+</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.subtotalGroup}>
          <Text style={styles.subtotalLabel}>Sous-total</Text>
          <Text style={styles.subtotalValue}>{formatDZD(subtotal)}</Text>
        </View>

        <TouchableOpacity
          style={styles.removeButton}
          onPress={() => onRemove(item.id)}
        >
          <Text style={styles.removeButtonText}>Supprimer</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function CartScreen({ navigation }) {
  const {
    items,
    totalQuantity,
    totalPrice,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
  } = useCart();

  if (items.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Votre panier est vide</Text>
          <Text style={styles.emptyMessage}>
            Parcourez le catalogue AutoZone DZ pour ajouter des accessoires à
            votre panier.
          </Text>

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => navigation.navigate('Products')}
          >
            <Text style={styles.primaryButtonText}>Parcourir les produits</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <CartItemRow
            item={item}
            onIncrease={increaseQuantity}
            onDecrease={decreaseQuantity}
            onRemove={removeFromCart}
          />
        )}
      />

      <View style={styles.summaryFooter}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>
            Total ({totalQuantity} {totalQuantity === 1 ? 'article' : 'articles'})
          </Text>
          <Text style={styles.summaryTotal}>{formatDZD(totalPrice)}</Text>
        </View>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => navigation.navigate('Products')}
        >
          <Text style={styles.primaryButtonText}>Retour aux Produits</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f6f8',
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
    fontSize: 20,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 8,
  },
  emptyMessage: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  itemCard: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  itemTopRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  itemImage: {
    width: 68,
    height: 68,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
  },
  imagePlaceholder: {
    width: 68,
    height: 68,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
  },
  imagePlaceholderText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748b',
    textAlign: 'center',
  },
  itemInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  itemName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 4,
  },
  unitPrice: {
    fontSize: 13,
    color: '#475569',
    marginBottom: 2,
  },
  stockNote: {
    fontSize: 11,
    color: '#94a3b8',
  },
  itemBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  qtyButton: {
    width: 32,
    height: 32,
    borderRadius: 6,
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
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
  },
  qtyValue: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0f172a',
    minWidth: 20,
    textAlign: 'center',
  },
  subtotalGroup: {
    alignItems: 'flex-end',
  },
  subtotalLabel: {
    fontSize: 11,
    color: '#64748b',
  },
  subtotalValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1e293b',
  },
  removeButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#fecaca',
    backgroundColor: '#fef2f2',
  },
  removeButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#b91c1c',
  },
  summaryFooter: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  summaryLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#475569',
  },
  summaryTotal: {
    fontSize: 20,
    fontWeight: '700',
    color: '#e05a00',
  },
  primaryButton: {
    backgroundColor: '#e05a00',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '600',
  },
});
