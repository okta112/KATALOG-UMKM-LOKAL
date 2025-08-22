import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { useRefetchOnFocus } from '@/utils/useRefetchOnFocus';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Product } from './add-product';

interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

export default function CartScreen() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [note, setNote] = useState('');

  useEffect(() => {
    let mounted = true;
    (async () => {
      await loadCartItems();
      if (!mounted) return;
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const loadCartItems = async () => {
    try {
      const storedCart = await AsyncStorage.getItem('umkm_cart');
      if (storedCart) {
        setCartItems(JSON.parse(storedCart));
      }
    } catch (error) {
      console.error('Error loading cart:', error);
    }
  };

  useRefetchOnFocus(loadCartItems);

  const updateQuantity = async (id: string, newQuantity: number) => {
    if (newQuantity < 1) return;

    try {
      const storedProducts = await AsyncStorage.getItem('umkm_products');
      if (storedProducts) {
        const products: Product[] = JSON.parse(storedProducts);
        const product = products.find(p => p.id === id);

        if (product && newQuantity > product.stock) {
          Alert.alert(
            'Stok Tidak Cukup',
            `Stok ${product.name} hanya tersedia ${product.stock} item`,
          );
          return;
        }
      }

      const updatedCart = cartItems.map(item =>
        item.id === id ? { ...item, quantity: newQuantity } : item,
      );

      setCartItems(updatedCart);
      await AsyncStorage.setItem('umkm_cart', JSON.stringify(updatedCart));
    } catch (error) {
      console.error('Error updating quantity:', error);
    }
  };

  const removeItem = async (id: string) => {
    const updatedCart = cartItems.filter(item => item.id !== id);
    setCartItems(updatedCart);
    await AsyncStorage.setItem('umkm_cart', JSON.stringify(updatedCart));
  };

  const calculateTotal = () => {
    return cartItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0,
    );
  };

  const checkout = async () => {
    try {
      const storedProducts = await AsyncStorage.getItem('umkm_products');
      if (storedProducts) {
        const products: Product[] = JSON.parse(storedProducts);

        const insufficientStockItems = cartItems.filter(item => {
          const product = products.find(p => p.id === item.id);
          return product && product.stock < item.quantity;
        });

        if (insufficientStockItems.length > 0) {
          Alert.alert(
            'Stok Tidak Cukup',
            `Beberapa produk tidak memiliki stok yang cukup: ${insufficientStockItems
              .map(i => i.name)
              .join(', ')}`,
            [{ text: 'OK' }],
          );
          return;
        }

        const updatedProducts = products.map(product => {
          const cartItem = cartItems.find(item => item.id === product.id);
          if (cartItem) {
            const newStock = product.stock - cartItem.quantity;
            return { ...product, stock: newStock >= 0 ? newStock : 0 };
          }
          return product;
        });

        await AsyncStorage.setItem(
          'umkm_products',
          JSON.stringify(updatedProducts),
        );

        Alert.alert(
          'Checkout Berhasil',
          'Pesanan Anda telah berhasil diproses. Stok produk telah diperbarui.',
          [
            {
              text: 'OK',
              onPress: async () => {
                setCartItems([]);
                await AsyncStorage.removeItem('umkm_cart');
              },
            },
          ],
        );
      }
    } catch (error) {
      console.error('Error during checkout:', error);
      Alert.alert('Error', 'Terjadi kesalahan saat proses checkout');
    }
  };

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1 }}>
      <ThemedView style={styles.container}>
        {cartItems.length === 0 ? (
          <View style={styles.emptyState}>
            <IconSymbol name="cart" size={64} color="#ccc" />
            <ThemedText style={styles.emptyText}>
              Keranjang belanja kosong
            </ThemedText>
          </View>
        ) : (
          <>
            <FlatList
              data={cartItems}
              keyExtractor={item => item.id}
              renderItem={({ item }) => (
                <View style={styles.cartItem}>
                  {item.image && item.image !== '' ? (
                    <Image
                      source={{ uri: item.image }}
                      style={styles.cartItemImage}
                    />
                  ) : (
                    <View style={styles.cartItemImage}>
                      <IconSymbol name="photo" size={60} color="#ccc" />
                    </View>
                  )}
                  <View style={styles.cartItemInfo}>
                    <ThemedText style={styles.cartItemName}>
                      {item.name}
                    </ThemedText>
                    <ThemedText style={styles.cartItemPrice}>
                      Rp {item.price.toLocaleString('id-ID')}
                    </ThemedText>
                  </View>
                  <View style={styles.quantityControls}>
                    <TouchableOpacity
                      onPress={() => updateQuantity(item.id, item.quantity - 1)}
                      style={styles.quantityButton}>
                      <IconSymbol name="minus" size={16} color="#666" />
                    </TouchableOpacity>
                    <ThemedText style={styles.quantityText}>
                      {item.quantity}
                    </ThemedText>
                    <TouchableOpacity
                      onPress={() => updateQuantity(item.id, item.quantity + 1)}
                      style={styles.quantityButton}>
                      <IconSymbol name="plus" size={16} color="#666" />
                    </TouchableOpacity>
                  </View>
                  <TouchableOpacity
                    onPress={() => removeItem(item.id)}
                    style={styles.removeButton}>
                    <IconSymbol name="trash" size={20} color="#ff4444" />
                  </TouchableOpacity>
                </View>
              )}
              contentContainerStyle={styles.cartList}
            />

            <View style={styles.noteContainer}>
              <ThemedText style={styles.noteLabel}>Catatan:</ThemedText>
              <TextInput
                style={styles.noteInput}
                placeholder="Tulis catatan di sini..."
                value={note}
                onChangeText={setNote}
                multiline
              />
            </View>

            <View style={styles.summary}>
              <View style={styles.summaryRow}>
                <ThemedText>Total:</ThemedText>
                <ThemedText style={styles.totalPrice}>
                  Rp {calculateTotal().toLocaleString('id-ID')}
                </ThemedText>
              </View>

              <TouchableOpacity
                style={styles.checkoutButton}
                onPress={checkout}>
                <ThemedText style={styles.checkoutButtonText}>
                  Checkout (Dummy)
                </ThemedText>
              </TouchableOpacity>
            </View>
          </>
        )}
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  cartList: {
    padding: 16,
  },
  cartItem: {
    flexDirection: 'row',
    alignItems: 'center',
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
  cartItemImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 12,
  },
  cartItemInfo: {
    flex: 1,
  },
  cartItemName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  cartItemPrice: {
    fontSize: 14,
    color: '#4CAF50',
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 12,
  },
  quantityButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityText: {
    marginHorizontal: 8,
    fontSize: 16,
    fontWeight: 'bold',
  },
  removeButton: {
    padding: 4,
  },
  noteContainer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  noteLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  noteInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  summary: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    backgroundColor: 'white',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  totalPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  checkoutButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
  },
  checkoutButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    marginTop: 16,
    color: '#666',
    fontSize: 16,
  },
});
