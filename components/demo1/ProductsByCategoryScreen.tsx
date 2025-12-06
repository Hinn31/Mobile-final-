import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Category, Product, User, addCartItem, createOrderForProduct, fetchCategories, fetchProductsByCategory } from '../../Database/database';
// ✅ Import thêm DeliveryInfo
import AddressModal, { DeliveryInfo } from './AddressModal';
import CategorySelector from './CategorySelector';
import { HomeStackParamList } from './HomeStackParamList';

type Props = NativeStackScreenProps<HomeStackParamList, 'ProductsByCategory'>;

export default function ProductsByCategoryScreen({ navigation, route }: Props) {
  const { categoryId } = route.params;

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState(categoryId);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // ✅ State mới cho Modal
  const [addressModalVisible, setAddressModalVisible] = useState(false);
  const [pendingProduct, setPendingProduct] = useState<Product | null>(null);
  const [placingOrder, setPlacingOrder] = useState(false);

  useEffect(() => { fetchCategories().then(setCategories); }, []);
  useEffect(() => { fetchProductsByCategory(selectedCategoryId).then(setProducts); }, [selectedCategoryId]);

  const loadLoggedInUser = useCallback(async () => {
    const stored = await AsyncStorage.getItem('loggedInUser');
    setCurrentUser(stored ? JSON.parse(stored) : null);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadLoggedInUser();
    }, [loadLoggedInUser])
  );

  const requireUser = (): User | null => {
    if (!currentUser) {
      Alert.alert('Thông báo', 'Vui lòng đăng nhập để tiếp tục.');
      return null;
    }
    return currentUser;
  };

  const handleAddToCart = async (product: Product) => {
    const user = requireUser();
    if (!user) return;
    const success = await addCartItem(user.id, product.id, 1);
    Alert.alert(
      success ? 'Thành công' : 'Lỗi',
      success ? 'Đã thêm sản phẩm vào giỏ hàng.' : 'Không thể thêm vào giỏ hàng.'
    );
  };

  const handleBuyNow = (product: Product) => {
    const user = requireUser();
    if (!user) return;
    setPendingProduct(product);
    setAddressModalVisible(true);
  };

  const confirmBuyNow = async (info: DeliveryInfo) => {
    if (!pendingProduct || !currentUser) return;
    
    setAddressModalVisible(false); 

    try {
      setPlacingOrder(true);
      
      const shippingAddress = `Người nhận: ${info.name}\nSĐT: ${info.phone}\nĐ/c: ${info.address}`;

      const orderId = await createOrderForProduct(
        currentUser.id,
        pendingProduct.id,
        1,
        shippingAddress
      );

      if (!orderId) {
        Alert.alert('Lỗi', 'Không thể tạo đơn hàng.');
        return;
      }
      
      setPendingProduct(null);
      Alert.alert('Thành công', 'Đơn hàng được tạo.', [
        { text: 'Theo dõi đơn', onPress: () => navigation.navigate('Orders') },
        { text: 'Đóng' },
      ]);
    } catch (error) {
       console.log(error);
       Alert.alert('Lỗi', 'Có lỗi xảy ra.');
    } finally {
      setPlacingOrder(false);
    }
  };

  const getImageSource = (img: string) => {
    if (img.startsWith('file://') || img.startsWith('content://')) return { uri: img };
    
    // Map tất cả các ảnh có sẵn
    const imageMap: Record<string, any> = {
      'hinh1.jpg': require('../assets/images/csdl/hinh1.jpg'),
      'hinh2.jpg': require('../assets/images/csdl/hinh2.jpg'),
      'hinh3.jpg': require('../assets/images/csdl/hinh3.jpg'),
      'hinh4.jpg': require('../assets/images/csdl/hinh4.jpg'),
      'hinh4.1.jpg': require('../assets/images/csdl/hinh4.1.jpg'),
      'hinh5.jpg': require('../assets/images/csdl/hinh5.jpg'),
      'hinh5.1.jpg': require('../assets/images/csdl/hinh5.1.jpg'),
      'hinh6.jpg': require('../assets/images/csdl/hinh6.jpg'),
      'hinh7.jpg': require('../assets/images/csdl/hinh7.1.jpg'), // Fallback về hinh7.1.jpg nếu không có hinh7.jpg
      'hinh7.1.jpg': require('../assets/images/csdl/hinh7.1.jpg'),
    };
    
    return imageMap[img] || require('../assets/images/csdl/hinh1.jpg');
  };

  return (
    <>
      <View style={{ flex: 1, padding: 10, backgroundColor: '#f5f7fb' }}>
        <CategorySelector
          categories={categories}
          selectedId={selectedCategoryId}
          onSelect={(id) => setSelectedCategoryId(id)}
        />
        <FlatList
          data={products}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => navigation.navigate('ProductDetail', { product: item })}
            >
              <Image source={getImageSource(item.img)} style={styles.image} />
              <View style={styles.info}>
                <Text style={styles.name} numberOfLines={2}>{item.name}</Text>
                <Text style={styles.price}>{item.price.toLocaleString()} đ</Text>
                <View style={styles.buttonRow}>
                  <TouchableOpacity
                    style={styles.secondaryBtn}
                    onPress={() => handleAddToCart(item)}
                  >
                    <Text style={styles.secondaryText}>Giỏ hàng</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.primaryBtn}
                    onPress={() => handleBuyNow(item)}
                  >
                    <Text style={styles.primaryText}>Mua ngay</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={<Text style={{textAlign: 'center', marginTop: 20, color: '#888'}}>Không có sản phẩm nào.</Text>}
        />
      </View>

      {/* ✅ CẬP NHẬT MODAL */}
      <AddressModal
        visible={addressModalVisible}
        onCancel={() => {
          setAddressModalVisible(false);
          setPendingProduct(null);
        }}
        onSubmit={confirmBuyNow}
      />
    </>
  );
}

const styles = StyleSheet.create({
  card: { 
      flexDirection: 'row', 
      padding: 10, 
      marginBottom: 10, 
      backgroundColor: '#fff', 
      borderRadius: 12,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 4,
      elevation: 2 
  },
  image: { width: 90, height: 90, marginRight: 12, borderRadius: 8, resizeMode: 'contain' },
  info: { flex: 1, justifyContent: 'space-between' },
  name: { fontWeight: '600', fontSize: 15, color: '#333' },
  price: { color: '#FF6B6B', fontWeight: 'bold', fontSize: 16, marginVertical: 4 },
  buttonRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  secondaryBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: '#fff'
  },
  secondaryText: { color: '#555', fontWeight: '600', fontSize: 13 },
  primaryBtn: {
    flex: 1,
    backgroundColor: '#333',
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  primaryText: { color: '#fff', fontWeight: '600', fontSize: 13 },
});