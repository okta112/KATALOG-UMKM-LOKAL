import AsyncStorage from '@react-native-async-storage/async-storage';

export const saveProducts = async (products: any[]) => {
  try {
    await AsyncStorage.setItem('umkm_products', JSON.stringify(products));
  } catch (error) {
    console.error('Error saving products:', error);
  }
};

export const loadProducts = async () => {
  try {
    const products = await AsyncStorage.getItem('umkm_products');
    return products ? JSON.parse(products) : [];
  } catch (error) {
    console.error('Error loading products:', error);
    return [];
  }
};
