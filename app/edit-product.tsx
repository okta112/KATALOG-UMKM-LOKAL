import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { loadProducts } from '@/utils/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  ScrollView,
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

export default function EditProductScreen() {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('Makanan');
  const [stock, setStock] = useState('');
  const [image, setImage] = useState('');

  const router = useRouter();
  const params = useLocalSearchParams();
  const productId = params.id as string;

  const categories = ['Makanan', 'Minuman', 'Lainnya'];
  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Izin diperlukan',
        'Izin mengakses galeri diperlukan untuk memilih gambar',
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
      base64: true,
    });

    if (!result.canceled) {
      setImage(`data:image/jpeg;base64,${result.assets[0].base64}`);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Izin diperlukan',
        'Izin mengakses kamera diperlukan untuk mengambil foto',
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
      base64: true,
    });

    if (!result.canceled) {
      setImage(`data:image/jpeg;base64,${result.assets[0].base64}`);
    }
  };
  const navigation = useNavigation();

  useEffect(() => {
    navigation.setOptions({ title: 'Edit Produk' });
  }, [navigation]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const products: Product[] = await loadProducts();
      if (!mounted) return;
      if (products) {
        const product = products.find(p => p.id === productId);
        if (product) {
          setName(product.name);
          setPrice(product.price.toString());
          setCategory(product.category);
          setStock(product.stock.toString());
          setImage(product.image);
        }
      }
    })();
    return () => {
      mounted = false;
    };
  }, [productId]);

  const handleUpdateProduct = async () => {
    if (!name || !price || !stock) {
      Alert.alert('Error', 'Harap isi semua field yang wajib diisi');
      return;
    }

    try {
      const storedProducts = await AsyncStorage.getItem('umkm_products');
      if (storedProducts) {
        const products: Product[] = JSON.parse(storedProducts);
        const updatedProducts = products.map(product =>
          product.id === productId
            ? {
                ...product,
                name,
                price: Number(price),
                category,
                stock: Number(stock),
                image,
              }
            : product,
        );

        AsyncStorage.setItem('umkm_products', JSON.stringify(updatedProducts));

        Alert.alert('Sukses', 'Produk berhasil diperbarui', [
          {
            text: 'OK',
            onPress: () => router.push({ pathname: '/' }),
          },
        ]);
      }
    } catch (error) {
      console.error('Error updating product:', error);
      Alert.alert('Error', 'Gagal memperbarui produk');
    }
  };

  const handleDeleteProduct = async () => {
    Alert.alert(
      'Hapus Produk',
      'Apakah Anda yakin ingin menghapus produk ini?',
      [
        {
          text: 'Batal',
          style: 'cancel',
        },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            try {
              const storedProducts = await AsyncStorage.getItem(
                'umkm_products',
              );
              if (storedProducts) {
                const products: Product[] = JSON.parse(storedProducts);
                const updatedProducts = products.filter(
                  product => product.id !== productId,
                );

                AsyncStorage.setItem(
                  'umkm_products',
                  JSON.stringify(updatedProducts),
                );

                Alert.alert('Sukses', 'Produk berhasil dihapus', [
                  {
                    text: 'OK',
                    onPress: () => router.push({ pathname: '/' }),
                  },
                ]);
              }
            } catch (error) {
              console.error('Error deleting product:', error);
              Alert.alert('Error', 'Gagal menghapus produk');
            }
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView edges={['bottom']} style={{ flex: 1 }}>
      <ThemedView style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.formGroup}>
            <ThemedText style={styles.label}>Nama Produk *</ThemedText>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Masukkan nama produk"
            />
          </View>

          <View style={styles.formGroup}>
            <ThemedText style={styles.label}>Harga (Rp) *</ThemedText>
            <TextInput
              style={styles.input}
              value={price}
              onChangeText={setPrice}
              placeholder="Masukkan harga"
              keyboardType="numeric"
            />
          </View>

          <View style={styles.formGroup}>
            <ThemedText style={styles.label}>Kategori</ThemedText>
            <View style={styles.categoryButtons}>
              {categories.map(cat => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.categoryButton,
                    category === cat && styles.categoryButtonActive,
                  ]}
                  onPress={() => setCategory(cat)}>
                  <ThemedText
                    style={category === cat && styles.categoryButtonTextActive}>
                    {cat}
                  </ThemedText>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.formGroup}>
            <ThemedText style={styles.label}>Stok *</ThemedText>
            <TextInput
              style={styles.input}
              value={stock}
              onChangeText={setStock}
              placeholder="Masukkan jumlah stok"
              keyboardType="numeric"
            />
          </View>

          <View style={styles.formGroup}>
            <ThemedText style={styles.label}>Gambar Produk</ThemedText>
            {image && image !== '' ? (
              <Image
                source={{ uri: image }}
                resizeMode="contain"
                style={styles.imagePreview}
              />
            ) : (
              <View style={styles.imagePlaceholder}>
                <IconSymbol name="photo" size={40} color="#ccc" />
                <ThemedText style={styles.placeholderText}>
                  Belum ada gambar
                </ThemedText>
              </View>
            )}

            <View style={styles.imageButtons}>
              <TouchableOpacity style={styles.imageButton} onPress={pickImage}>
                <IconSymbol name="photo.on.rectangle" size={20} color="#fff" />
                <ThemedText style={styles.imageButtonText}>
                  Pilih dari Galeri
                </ThemedText>
              </TouchableOpacity>

              <TouchableOpacity style={styles.imageButton} onPress={takePhoto}>
                <IconSymbol name="camera" size={20} color="#fff" />
                <ThemedText style={styles.imageButtonText}>
                  Ambil Foto
                </ThemedText>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            style={styles.updateButton}
            onPress={handleUpdateProduct}>
            <ThemedText style={styles.buttonText}>Perbarui Produk</ThemedText>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.deleteButton}
            onPress={handleDeleteProduct}>
            <ThemedText style={styles.buttonText}>Hapus Produk</ThemedText>
          </TouchableOpacity>
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  categoryButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
  },
  categoryButtonActive: {
    backgroundColor: '#4CAF50',
  },
  categoryButtonTextActive: {
    color: 'white',
  },
  imagePreview: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    marginBottom: 12,
    backgroundColor: '#f0f0f0',
  },
  updateButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  deleteButton: {
    backgroundColor: '#ff4444',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  imagePlaceholder: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    marginBottom: 12,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    marginTop: 8,
    color: '#666',
  },
  imageButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  imageButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    padding: 12,
    gap: 8,
  },
  imageButtonText: {
    color: 'white',
    fontSize: 14,
  },
});
