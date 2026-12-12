import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { API_ENDPOINTS } from '../config/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

function formatDZD(price) {
  if (typeof price !== 'number') return '— DZD';
  return `${price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} DZD`;
}

function ProductCard({ item, onPress }) {
  const [imageFailed, setImageFailed] = useState(false);
  const hasRemoteImage =
    typeof item.image === 'string' &&
    (item.image.startsWith('http://') || item.image.startsWith('https://'));

  const shortText = item.highlight || item.description;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      {hasRemoteImage && !imageFailed ? (
        <Image
          source={{ uri: item.image }}
          style={styles.productImage}
          resizeMode="cover"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <View style={styles.imagePlaceholder}>
          <Text style={styles.imagePlaceholderText}>
            {item.category || 'AutoZone DZ'}
          </Text>
        </View>
      )}

      <View style={styles.cardBody}>
        <Text style={styles.category}>{item.category}</Text>
        <Text style={styles.productTitle} numberOfLines={2}>
          {item.name}
        </Text>

        {shortText ? (
          <Text style={styles.shortDesc} numberOfLines={2}>
            {shortText}
          </Text>
        ) : null}

        <View style={styles.cardFooter}>
          <Text style={styles.price}>{formatDZD(item.price)}</Text>
          <Text style={styles.detailsLink}>Voir détails &rarr;</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function ProductsScreen({ navigation }) {
  const { user, isAuthenticated, initializing: authInitializing, logout } =
    useAuth();
  const { totalQuantity } = useCart();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(API_ENDPOINTS.products);
      const data = await response.json().catch(() => null);

      if (!response.ok || !data?.success) {
        setError(
          data?.message || 'Impossible de charger les produits depuis le serveur.'
        );
        setProducts([]);
        return;
      }

      setProducts(Array.isArray(data.data) ? data.data : []);
    } catch {
      setError(
        'Erreur réseau : vérifiez votre connexion internet et réessayez.'
      );
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return (
    <View style={styles.container}>
      {/* Top navigation bar for Cart and Login */}
      <View style={styles.topBar}>
        <View>
          <Text style={styles.heading}>Catalogue</Text>
          {!loading && !error && (
            <Text style={styles.countText}>
              {products.length} {products.length === 1 ? 'produit' : 'produits'}
            </Text>
          )}
        </View>

        <View style={styles.topBarActions}>
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => navigation.navigate('Cart')}
          >
            <Text style={styles.secondaryButtonText}>
              Panier ({totalQuantity})
            </Text>
          </TouchableOpacity>

          {authInitializing ? null : isAuthenticated ? (
            <TouchableOpacity style={styles.logoutButton} onPress={logout}>
              <Text style={styles.logoutButtonText}>
                {user?.name ? `${user.name.split(' ')[0]} · ` : ''}Déconnexion
              </Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.outlineButton}
              onPress={() => navigation.navigate('Login')}
            >
              <Text style={styles.outlineButtonText}>Connexion</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Loading State */}
      {loading ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color="#e05a00" />
          <Text style={styles.stateText}>Chargement des produits...</Text>
        </View>
      ) : error ? (
        /* Error State with Retry */
        <View style={styles.centerState}>
          <Text style={styles.errorTitle}>Erreur de chargement</Text>
          <Text style={styles.errorMessage}>{error}</Text>
          <TouchableOpacity style={styles.primaryButton} onPress={fetchProducts}>
            <Text style={styles.primaryButtonText}>Réessayer</Text>
          </TouchableOpacity>
        </View>
      ) : products.length === 0 ? (
        /* Empty State */
        <View style={styles.centerState}>
          <Text style={styles.emptyTitle}>Aucun produit disponible</Text>
          <Text style={styles.stateText}>
            Le catalogue est actuellement vide.
          </Text>
          <TouchableOpacity style={styles.primaryButton} onPress={fetchProducts}>
            <Text style={styles.primaryButtonText}>Actualiser</Text>
          </TouchableOpacity>
        </View>
      ) : (
        /* Real Product List */
        <FlatList
          data={products}
          keyExtractor={(item) => item.id || item.legacyId || item._id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <ProductCard
              item={item}
              onPress={() =>
                navigation.navigate('ProductDetails', { product: item })
              }
            />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f6f8',
  },
  topBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  heading: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1e293b',
  },
  countText: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  topBarActions: {
    flexDirection: 'row',
    gap: 8,
  },
  secondaryButton: {
    backgroundColor: '#1e293b',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 6,
  },
  secondaryButtonText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '600',
  },
  outlineButton: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 6,
  },
  outlineButtonText: {
    color: '#1e293b',
    fontSize: 13,
    fontWeight: '600',
  },
  logoutButton: {
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  logoutButtonText: {
    color: '#b91c1c',
    fontSize: 13,
    fontWeight: '600',
  },
  listContent: {
    padding: 16,
    gap: 14,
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
    height: 170,
    backgroundColor: '#f1f5f9',
  },
  imagePlaceholder: {
    width: '100%',
    height: 120,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagePlaceholderText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
  },
  cardBody: {
    padding: 14,
  },
  category: {
    fontSize: 11,
    fontWeight: '700',
    color: '#e05a00',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  productTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 6,
  },
  shortDesc: {
    fontSize: 13,
    color: '#64748b',
    lineHeight: 18,
    marginBottom: 12,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
  },
  detailsLink: {
    fontSize: 13,
    fontWeight: '600',
    color: '#e05a00',
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  stateText: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 12,
    textAlign: 'center',
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#b91c1c',
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 14,
    color: '#475569',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 18,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
  },
  primaryButton: {
    backgroundColor: '#e05a00',
    paddingVertical: 11,
    paddingHorizontal: 22,
    borderRadius: 8,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
});
