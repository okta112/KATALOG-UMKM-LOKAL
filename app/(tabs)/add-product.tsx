import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { saveProducts } from '@/utils/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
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

export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  stock: number;
  image: string;
  isFavorite: boolean;
}

export default function AddProductScreen() {
  const initialValue = {
    name: '',
    price: '',
    category: 'Makanan',
    stock: '',
    image: '',
  };
  const [name, setName] = useState(initialValue.name);
  const [price, setPrice] = useState(initialValue.price);
  const [category, setCategory] = useState(initialValue.category);
  const [stock, setStock] = useState(initialValue.stock);
  const [image, setImage] = useState(initialValue.image);
  const router = useRouter();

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

  const generateId = () => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  };

  const handleAddProduct = async () => {
    if (!name || !price || !stock) {
      Alert.alert('Error', 'Harap isi semua field yang wajib diisi');
      return;
    }

    try {
      const newProduct: Product = {
        id: generateId(),
        name,
        price: Number(price),
        category,
        stock: Number(stock),
        image,
        isFavorite: false,
      };

      const storedProducts = await AsyncStorage.getItem('umkm_products');
      const products = storedProducts ? JSON.parse(storedProducts) : [];
      const updatedProducts = [...products, newProduct];
      saveProducts(updatedProducts);
      Alert.alert('Sukses', 'Produk berhasil ditambahkan', [
        {
          text: 'OK',
          onPress: () => {
            setName(initialValue.name);
            setPrice(initialValue.price);
            setCategory(initialValue.category);
            setStock(initialValue.stock);
            setImage(initialValue.image);
            router.push('/');
          },
        },
      ]);
    } catch (error) {
      console.error('Error adding product:', error);
      Alert.alert('Error', 'Gagal menambahkan produk');
    }
  };

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1 }}>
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

          <TouchableOpacity style={styles.addButton} onPress={handleAddProduct}>
            <ThemedText style={styles.addButtonText}>Tambah Produk</ThemedText>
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
  addButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 20,
  },
  addButtonText: {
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
