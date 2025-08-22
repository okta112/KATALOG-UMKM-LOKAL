import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { loadProducts, saveProducts } from '@/utils/storage';
import { useRefetchOnFocus } from '@/utils/useRefetchOnFocus';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  FlatList,
  Image,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  stock: number;
  image: string;
  isFavorite: boolean;
}

export default function ProductListScreen() {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [activeTab, setActiveTab] = useState<'all' | 'favorites'>('all');
  const router = useRouter();

  useEffect(() => {
    let mounted = true;
    (async () => {
      const p = await loadProducts();
      if (!mounted) return;
      setProducts(p);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const loadItems = async () => {
    try {
      const p = await loadProducts();
      if (p) {
        setProducts(p);
      }
    } catch (error) {
      console.error('Error loading cart:', error);
    }
  };

  useRefetchOnFocus(loadItems);

  const toggleFavorite = (id: string) => {
    const updatedProducts = products.map(product =>
      product.id === id
        ? { ...product, isFavorite: !product.isFavorite }
        : product,
    );
    setProducts(updatedProducts);
    saveProducts(updatedProducts);
  };

  const addToCart = async (product: Product) => {
    try {
      if (product.stock <= 0) {
        alert(`Maaf, stok ${product.name} telah habis`);
        return;
      }

      const cartItem = {
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        quantity: 1,
      };

      const storedCart = await AsyncStorage.getItem('umkm_cart');
      const cartItems = storedCart ? JSON.parse(storedCart) : [];

      const existingItemIndex = cartItems.findIndex(
        (item: any) => item.id === product.id,
      );

      if (existingItemIndex >= 0) {
        const newQuantity = cartItems[existingItemIndex].quantity + 1;
        if (newQuantity > product.stock) {
          alert(`Maaf, stok ${product.name} tidak mencukupi`);
          return;
        }

        cartItems[existingItemIndex].quantity = newQuantity;
      } else {
        cartItems.push(cartItem);
      }

      await AsyncStorage.setItem('umkm_cart', JSON.stringify(cartItems));
      alert(`${product.name} ditambahkan ke keranjang!`);
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Gagal menambahkan ke keranjang');
    }
  };

  const categories = ['Semua', 'Makanan', 'Minuman', 'Lainnya'];

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === 'Semua' || product.category === selectedCategory;
    const matchesFavorites = activeTab === 'all' || product.isFavorite;
    return matchesSearch && matchesCategory && matchesFavorites;
  });
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1 }}>
      <ThemedView style={styles.container}>
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[
              styles.tabButton,
              activeTab === 'all' && styles.tabButtonActive,
            ]}
            onPress={() => setActiveTab('all')}>
            <ThemedText
              style={[
                styles.tabText,
                activeTab === 'all' && styles.tabTextActive,
              ]}>
              Semua Produk
            </ThemedText>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.tabButton,
              activeTab === 'favorites' && styles.tabButtonActive,
            ]}
            onPress={() => setActiveTab('favorites')}>
            <IconSymbol
              name="heart.fill"
              size={16}
              color={activeTab === 'favorites' ? '#fff' : '#666'}
              style={styles.tabIcon}
            />
            <ThemedText
              style={[
                styles.tabText,
                activeTab === 'favorites' && styles.tabTextActive,
              ]}>
              Favorit
            </ThemedText>
          </TouchableOpacity>
        </View>

        <View style={styles.searchContainer}>
          <IconSymbol
            name="magnifyingglass"
            size={20}
            color="#666"
            style={styles.searchIcon}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Cari produk..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <View style={styles.categoryContainer}>
          <FlatList
            horizontal
            data={categories}
            keyExtractor={item => item}
            contentContainerStyle={styles.categoryList}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.categoryButton,
                  selectedCategory === item && styles.categoryButtonActive,
                ]}
                onPress={() => setSelectedCategory(item)}>
                <ThemedText
                  style={
                    selectedCategory === item && styles.categoryTextActive
                  }>
                  {item}
                </ThemedText>
              </TouchableOpacity>
            )}
            showsHorizontalScrollIndicator={false}
          />
        </View>

        {filteredProducts.length === 0 ? (
          <View style={styles.emptyState}>
            <IconSymbol
              name={activeTab === 'favorites' ? 'heart.slash' : 'list.bullet'}
              size={64}
              color="#ccc"
            />
            <ThemedText style={styles.emptyText}>
              Belum ada produk{' '}
              {activeTab === 'favorites' ? 'favorit' : 'tersedia'}
            </ThemedText>
          </View>
        ) : (
          <FlatList
            data={filteredProducts}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
              <View style={styles.productCard}>
                {item.image && item.image !== '' ? (
                  <Image
                    source={{ uri: item.image }}
                    style={styles.productImage}
                  />
                ) : (
                  <View style={styles.productImage}>
                    <IconSymbol name="photo" size={80} color="#ccc" />
                  </View>
                )}
                <View style={styles.productInfo}>
                  <ThemedText style={styles.productName}>
                    {item.name}
                  </ThemedText>
                  <ThemedText style={styles.productPrice}>
                    Rp {item.price.toLocaleString('id-ID')}
                  </ThemedText>
                  <ThemedText style={styles.productCategory}>
                    {item.category}
                  </ThemedText>
                  <ThemedText style={styles.productStock}>
                    Stok: {item.stock}
                  </ThemedText>
                </View>
                <View style={styles.productActions}>
                  <TouchableOpacity
                    onPress={() => toggleFavorite(item.id)}
                    style={styles.favoriteButton}>
                    <IconSymbol
                      name={item.isFavorite ? 'heart.fill' : 'heart'}
                      size={24}
                      color={item.isFavorite ? 'red' : '#666'}
                    />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => addToCart(item)}
                    style={styles.cartButton}>
                    <IconSymbol name="cart.fill" size={24} color="#4CAF50" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => router.push(`/edit-product?id=${item.id}`)}
                    style={styles.editButton}>
                    <IconSymbol name="pencil" size={20} color="#666" />
                  </TouchableOpacity>
                </View>
              </View>
            )}
            contentContainerStyle={styles.productList}
          />
        )}
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  tabContainer: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    overflow: 'hidden',
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  tabButtonActive: {
    backgroundColor: '#4CAF50',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
  },
  tabTextActive: {
    color: 'white',
  },
  tabIcon: {
    marginRight: 6,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    margin: 16,
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 40,
  },
  categoryContainer: {
    marginBottom: 16,
  },
  categoryList: {
    paddingHorizontal: 12,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginHorizontal: 4,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
  },
  categoryButtonActive: {
    backgroundColor: '#4CAF50',
  },
  categoryTextActive: {
    color: 'white',
  },
  productList: {
    padding: 16,
  },
  productCard: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 8,
    marginBottom: 16,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  productImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginRight: 12,
    backgroundColor: '#f0f0f0',
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  productPrice: {
    fontSize: 14,
    color: '#4CAF50',
    marginBottom: 4,
  },
  productCategory: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  productStock: {
    fontSize: 12,
    color: '#666',
  },
  productActions: {
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  favoriteButton: {
    padding: 4,
  },
  cartButton: {
    padding: 4,
  },
  editButton: {
    padding: 4,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    marginTop: 16,
    color: '#666',
    fontSize: 16,
    textAlign: 'center',
  },
});
