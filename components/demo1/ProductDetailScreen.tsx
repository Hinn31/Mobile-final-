import AsyncStorage from '@react-native-async-storage/async-storage';
import { RouteProp, useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Dimensions, FlatList, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Category, Product, User, addCartItem, createOrderForProduct, fetchCategories, fetchProductsByCategory } from '../../Database/database';
// ✅ Import Type
import AddressModal, { DeliveryInfo } from './AddressModal';
import CategorySelector from './CategorySelector';
import { HomeStackParamList } from './HomeStackParamList';

const { width } = Dimensions.get('window');
const RELATED_ITEM_WIDTH = (width - 48) / 2; // 2 cột với padding

type ProductDetailRouteProp = RouteProp<HomeStackParamList, 'ProductDetail'>;
type NavigationProp = NativeStackNavigationProp<HomeStackParamList>;

const ProductDetailScreen = () => {
  const route = useRoute<ProductDetailRouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const { product } = route.params;

  const [categories, setCategories] = useState<Category[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  
  // State Modal
  const [addressModalVisible, setAddressModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      const cats = await fetchCategories();
      setCategories(cats);
    };
    load();
  }, []);

  // ✅ Load sản phẩm liên quan (cùng category, loại bỏ sản phẩm hiện tại)
  useEffect(() => {
    const loadRelatedProducts = async () => {
      const products = await fetchProductsByCategory(product.categoryId);
      // Loại bỏ sản phẩm hiện tại khỏi danh sách
      const filtered = products.filter(p => p.id !== product.id);
      setRelatedProducts(filtered);
    };
    loadRelatedProducts();
  }, [product.categoryId, product.id]);

  const syncUser = useCallback(async () => {
    const stored = await AsyncStorage.getItem('loggedInUser');
    setCurrentUser(stored ? JSON.parse(stored) : null);
  }, []);

  useFocusEffect(useCallback(() => { syncUser(); }, [syncUser]));

  const requireUser = (): User | null => {
    if (!currentUser) {
      Alert.alert('Thông báo', 'Vui lòng đăng nhập để tiếp tục.');
      return null;
    }
    return currentUser;
  };

  const handleAddToCart = async () => {
    const user = requireUser();
    if (!user) return;
    const success = await addCartItem(user.id, product.id, 1);
    Alert.alert(
      success ? 'Thành công' : 'Lỗi',
      success ? 'Đã thêm sản phẩm vào giỏ hàng.' : 'Không thể thêm vào giỏ hàng.'
    );
  };

  const handleBuyNow = () => {
    const user = requireUser();
    if (!user) return;
    setAddressModalVisible(true);
  };

  // ✅ HÀM MỚI: Nhận info từ Modal
  const confirmBuyNow = async (info: DeliveryInfo) => {
    if (!currentUser) return;
    
    setAddressModalVisible(false);

    try {
      setLoading(true);
      const shippingAddress = `Người nhận: ${info.name}\nSĐT: ${info.phone}\nĐ/c: ${info.address}`;

      const orderId = await createOrderForProduct(
        currentUser.id,
        product.id,
        1,
        shippingAddress
      );

      if (!orderId) {
        Alert.alert('Lỗi', 'Không thể tạo đơn hàng.');
        return;
      }
      
      Alert.alert('Thành công', 'Đơn hàng đã được tạo.', [
        { text: 'Theo dõi đơn', onPress: () => navigation.navigate('Orders') },
        { text: 'Đóng' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getImageSource = (uri?: string) => {
    if (!uri) return require("../assets/images/csdl/hinh1.jpg");
    if (uri.startsWith("file://") || uri.startsWith("content://")) return { uri };
    
    // Map tất cả các ảnh có sẵn
    const imageMap: Record<string, any> = {
      'hinh1.jpg': require("../assets/images/csdl/hinh1.jpg"),
      'hinh2.jpg': require("../assets/images/csdl/hinh2.jpg"),
      'hinh3.jpg': require("../assets/images/csdl/hinh3.jpg"),
      'hinh4.jpg': require("../assets/images/csdl/hinh4.jpg"),
      'hinh4.1.jpg': require("../assets/images/csdl/hinh4.1.jpg"),
      'hinh5.jpg': require("../assets/images/csdl/hinh5.jpg"),
      'hinh5.1.jpg': require("../assets/images/csdl/hinh5.1.jpg"),
      'hinh6.jpg': require("../assets/images/csdl/hinh6.jpg"),
      'hinh7.jpg': require("../assets/images/csdl/hinh7.1.jpg"), // Fallback về hinh7.1.jpg nếu không có hinh7.jpg
      'hinh7.1.jpg': require("../assets/images/csdl/hinh7.1.jpg"),
    };
    
    return imageMap[uri] || require("../assets/images/csdl/hinh1.jpg");
  };

  const handleSelectCategory = (id: number) => {
    const selected = categories.find((c) => c.id === id);
    if (selected) {
      navigation.navigate('ProductsByCategory', { categoryId: selected.id, categoryName: selected.name });
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Image source={getImageSource(product.img)} style={styles.image} />
      <Text style={styles.name}>{product.name}</Text>
      <Text style={styles.price}>{product.price.toLocaleString()} đ</Text>

      <View style={styles.actionRow}>
        <TouchableOpacity style={styles.secondaryBtn} onPress={handleAddToCart}>
          <Text style={styles.secondaryText}>Thêm giỏ hàng</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.primaryBtn} onPress={handleBuyNow}>
          <Text style={styles.primaryText}>Mua ngay</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.label}>Xem các sản phẩm khác:</Text>
      <CategorySelector
        categories={categories}
        selectedId={product.categoryId}
        onSelect={handleSelectCategory}
      />

      {/* ✅ Sản phẩm liên quan */}
      {relatedProducts.length > 0 && (
        <>
          <Text style={styles.relatedTitle}>Sản phẩm liên quan</Text>
          <FlatList
            data={relatedProducts}
            keyExtractor={(item) => item.id.toString()}
            numColumns={2}
            scrollEnabled={false}
            columnWrapperStyle={styles.relatedRow}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.relatedCard}
                onPress={() => navigation.replace('ProductDetail', { product: item })}
              >
                <Image source={getImageSource(item.img)} style={styles.relatedImage} />
                <Text numberOfLines={2} style={styles.relatedName}>{item.name}</Text>
                <Text style={styles.relatedPrice}>{item.price.toLocaleString()} đ</Text>
              </TouchableOpacity>
            )}
          />
        </>
      )}

      {/* ✅ CẬP NHẬT MODAL */}
      <AddressModal
        visible={addressModalVisible}
        onCancel={() => setAddressModalVisible(false)}
        onSubmit={confirmBuyNow}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 40 },
  image: { width: '100%', height: 300, resizeMode: 'contain', borderRadius: 12, backgroundColor: '#f5f5f5' },
  name: { fontSize: 24, fontWeight: 'bold', marginVertical: 12, color: '#333' },
  price: { fontSize: 20, color: '#FF6B6B', fontWeight: 'bold', marginBottom: 16 },
  actionRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  secondaryBtn: { flex: 1, borderWidth: 1, borderColor: '#ddd', paddingVertical: 12, borderRadius: 10, alignItems: 'center', backgroundColor: '#fff' },
  secondaryText: { color: '#555', fontWeight: '600', fontSize: 15 },
  primaryBtn: { flex: 1, backgroundColor: '#FF6B6B', paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
  primaryText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  label: { marginTop: 24, fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 12 },
  
  // ✅ Styles cho sản phẩm liên quan
  relatedTitle: {
    marginTop: 32,
    marginBottom: 16,
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  relatedRow: {
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  relatedCard: {
    width: RELATED_ITEM_WIDTH,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  relatedImage: {
    width: '100%',
    height: 120,
    resizeMode: 'contain',
    borderRadius: 8,
    backgroundColor: '#f9f9f9',
    marginBottom: 8,
  },
  relatedName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
    minHeight: 36,
  },
  relatedPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF6B6B',
  },
});

export default ProductDetailScreen;