import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Dimensions,
  FlatList,
  Image,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { Product, User, addCartItem, createOrderForProduct, fetchProducts } from '../../Database/database';
import AddressModal, { DeliveryInfo } from './AddressModal';
import Header from './Header'; // Đảm bảo đường dẫn đúng với cấu trúc thư mục của bạn
import type { HomeStackParamList } from './HomeStackParamList';

const { width } = Dimensions.get('window');
const SPACING = 10;
const ITEM_WIDTH = (width - SPACING * 3) / 2;

type HomeScreenProps = NativeStackScreenProps<HomeStackParamList, 'Home'>;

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

export const HomeScreen = ({ navigation }: HomeScreenProps) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  const [pendingProduct, setPendingProduct] = useState<Product | null>(null);
  const [addressModalVisible, setAddressModalVisible] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadLoggedInUser = useCallback(async () => {
    const stored = await AsyncStorage.getItem('loggedInUser');
    setCurrentUser(stored ? JSON.parse(stored) : null);
  }, []);

  useFocusEffect(useCallback(() => { loadLoggedInUser(); }, [loadLoggedInUser]));

  const loadData = async () => {
    const prods = await fetchProducts();
    const sorted = prods.reverse();
    setAllProducts(sorted);
    setProducts(sorted);
  };

  const requireUser = (): User | null => {
    if (!currentUser) {
      Alert.alert("Thông báo", "Vui lòng đăng nhập để sử dụng tính năng này.");
      return null;
    }
    return currentUser;
  };

  const handleAddToCart = async (product: Product) => {
    const user = requireUser();
    if (!user) return;
    const success = await addCartItem(user.id, product.id, 1);
    Alert.alert(success ? "Thành công" : "Lỗi", success ? "Đã thêm vào giỏ hàng." : "Thất bại.");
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
      const shippingInfo = `Người nhận: ${info.name}\nSĐT: ${info.phone}\nĐ/c: ${info.address}`;
      const orderId = await createOrderForProduct(
        currentUser.id,
        pendingProduct.id,
        1,
        shippingInfo
      );
      if (!orderId) {
        Alert.alert("Lỗi", "Không thể tạo đơn hàng. Vui lòng thử lại.");
        return;
      }
      setPendingProduct(null);
      Alert.alert("Thành công", "Đã tạo đơn hàng.", [
        { text: "Xem đơn hàng", onPress: () => navigation.navigate("Orders") },
        { text: "Đóng" },
      ]);
    } catch (e) {
      console.log(e);
      Alert.alert("Lỗi", "Có lỗi xảy ra");
    } finally {
      setPlacingOrder(false);
    }
  };

  const applyFilters = () => {
    const keyword = search.trim().toLowerCase();
    const minVal = minPrice ? parseFloat(minPrice) : null;
    const maxVal = maxPrice ? parseFloat(maxPrice) : null;

    const filtered = allProducts.filter((item) => {
      const matchKeyword = keyword === "" || item.name.toLowerCase().includes(keyword);
      const matchMin = minVal === null || (!isNaN(minVal) && item.price >= minVal);
      const matchMax = maxVal === null || (!isNaN(maxVal) && item.price <= maxVal);
      return matchKeyword && matchMin && matchMax;
    });
    setProducts(filtered);
  };

  const handleResetFilters = () => {
    setSearch("");
    setMinPrice("");
    setMaxPrice("");
    setProducts(allProducts);
  };

  const renderItem = ({ item }: { item: Product }) => (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() => navigation.navigate('ProductDetail', { product: item })}
      style={styles.productCard}
    >
      <View style={styles.imageContainer}>
        <Image source={getImageSource(item.img)} style={styles.productImage} />
      </View>
      <View style={styles.productInfo}>
        <Text numberOfLines={2} style={styles.productName}>{item.name}</Text>
        <Text style={styles.productPrice}>{item.price.toLocaleString()} đ</Text>
      </View>
      <View style={styles.cardActions}>
        <TouchableOpacity style={styles.iconBtn} onPress={() => handleAddToCart(item)}>
          <Text style={styles.iconBtnText}>+</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.buyBtnSmall} onPress={() => handleBuyNow(item)}>
          <Text style={styles.buyBtnTextSmall}>Mua</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      {/* Banner */}
      <View style={styles.bannerWrapper}>
        <Image source={require('../assets/images/csdl/banner.jpg')} style={styles.bannerImage} />
        <View style={styles.overlay} />
        <View style={styles.bannerContent}>
            <Text style={styles.bannerTitle}>NEW COLLECTION</Text>
            <Text style={styles.bannerSubtitle}>Summer 2025</Text>
        </View>
      </View>
      
      {/* Menu điều hướng: Home, Danh mục sản phẩm */}
      <View style={styles.navigationMenu}>
        <TouchableOpacity 
          style={[styles.navMenuItem, styles.navMenuItemActive]} 
          onPress={() => navigation.navigate('Home')}
        >
          <Text style={styles.navMenuIcon}>🏠</Text>
          <Text style={[styles.navMenuText, styles.navMenuTextActive]}>Home</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.navMenuItem} 
          onPress={() => navigation.navigate('Categories')}
        >
          <Text style={styles.navMenuIcon}>📂</Text>
          <Text style={styles.navMenuText}>Danh mục sản phẩm</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.quickMenuContainer}>
        
        <TouchableOpacity style={styles.quickMenuItem} onPress={() => navigation.navigate('Cart')}>
          <Text style={styles.quickMenuIcon}>🛒</Text>
          <Text style={styles.quickMenuText}>Giỏ hàng</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.quickMenuItem} onPress={() => navigation.navigate('Orders')}>
          <Text style={styles.quickMenuIcon}>📦</Text>
          <Text style={styles.quickMenuText}>Đơn hàng</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.searchSection}>
        <Text style={styles.sectionHeader}>Tìm kiếm</Text>
        <TextInput
          style={styles.inputSearch}
          placeholder="Bạn đang tìm gì hôm nay?..."
          placeholderTextColor="#888"
          value={search}
          onChangeText={setSearch}
        />
        <View style={styles.priceRow}>
          <TextInput
            style={[styles.inputPrice, { marginRight: 8 }]}
            placeholder="Min giá"
            keyboardType="numeric"
            value={minPrice}
            onChangeText={setMinPrice}
          />
          <TextInput
            style={styles.inputPrice}
            placeholder="Max giá"
            keyboardType="numeric"
            value={maxPrice}
            onChangeText={setMaxPrice}
          />
        </View>
        <View style={styles.filterBtnRow}>
          <TouchableOpacity style={styles.btnApply} onPress={applyFilters}>
            <Text style={styles.btnTextWhite}>Lọc ngay</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.btnReset} onPress={handleResetFilters}>
            <Text style={styles.btnTextDark}>Đặt lại</Text>
          </TouchableOpacity>
        </View>
      </View>
      <View style={styles.listHeaderTitle}>
        <Text style={styles.sectionTitle}>Sản phẩm mới</Text>
        <View style={styles.divider} />
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <Header />
      <FlatList
        data={products}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.listContent}
        
        ListHeaderComponent={renderHeader()} 
        
        ListEmptyComponent={
            <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>Không tìm thấy sản phẩm nào</Text>
            </View>
        }
        showsVerticalScrollIndicator={false}
      />

      <AddressModal
        visible={addressModalVisible}
        onCancel={() => {
          setAddressModalVisible(false);
          setPendingProduct(null);
        }}
        onSubmit={confirmBuyNow}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F8FA' },
  headerContainer: { marginBottom: 10, backgroundColor: '#fff', paddingBottom: 20, borderBottomLeftRadius: 24, borderBottomRightRadius: 24, elevation: 5 },
  bannerWrapper: { height: 220, width: '100%', position: 'relative' },
  bannerImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.3)' },
  bannerContent: { position: 'absolute', bottom: 50, left: 20 },
  bannerTitle: { color: '#fff', fontSize: 24, fontWeight: '800', letterSpacing: 1 },
  bannerSubtitle: { color: '#eee', fontSize: 14, fontWeight: '500', marginTop: 4 },
  
  navigationMenu: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: 15,
    borderRadius: 12,
    padding: 8,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  navMenuItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: 'transparent',
  },
  navMenuItemActive: {
    backgroundColor: '#FF6B6B',
  },
  navMenuIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  navMenuText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#666',
  },
  navMenuTextActive: {
    color: '#fff',
    fontWeight: '700',
  },
  
  quickMenuContainer: { flexDirection: 'row', justifyContent: 'space-around', backgroundColor: '#fff', marginHorizontal: 20, marginTop: 15, paddingVertical: 15, borderRadius: 12, elevation: 4 },
  quickMenuItem: { alignItems: 'center' },
  quickMenuIcon: { fontSize: 24, marginBottom: 4 },
  quickMenuText: { fontSize: 12, fontWeight: '600', color: '#333' },
  searchSection: { paddingHorizontal: 20, marginTop: 20 },
  sectionHeader: { fontSize: 16, fontWeight: '700', color: '#222', marginBottom: 10 },
  inputSearch: { backgroundColor: '#F0F2F5', borderRadius: 10, paddingHorizontal: 15, paddingVertical: 12, fontSize: 14, color: '#333', marginBottom: 10 },
  priceRow: { flexDirection: 'row', marginBottom: 10 },
  inputPrice: { flex: 1, backgroundColor: '#F0F2F5', borderRadius: 10, paddingHorizontal: 15, paddingVertical: 10, fontSize: 14 },
  filterBtnRow: { flexDirection: 'row', gap: 10 },
  btnApply: { flex: 2, backgroundColor: '#FF6B6B', paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
  btnReset: { flex: 1, backgroundColor: '#EAEAEA', paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
  btnTextWhite: { color: '#fff', fontWeight: 'bold' },
  btnTextDark: { color: '#333', fontWeight: '600' },
  listHeaderTitle: { marginTop: 25, paddingHorizontal: 20, alignItems: 'center', marginBottom: 10 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: '#333', textTransform: 'uppercase' },
  divider: { width: 40, height: 3, backgroundColor: '#FF6B6B', marginTop: 4, borderRadius: 2 },
  listContent: { paddingBottom: 80 },
  columnWrapper: { justifyContent: 'space-between', paddingHorizontal: SPACING },
  productCard: { width: ITEM_WIDTH, backgroundColor: '#fff', borderRadius: 12, marginBottom: SPACING, padding: 10, elevation: 3 },
  imageContainer: { width: '100%', height: 140, borderRadius: 8, overflow: 'hidden', backgroundColor: '#f9f9f9', marginBottom: 8 },
  productImage: { width: '100%', height: '100%', resizeMode: 'contain' },
  productInfo: { marginBottom: 10 },
  productName: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 4, height: 36 },
  productPrice: { fontSize: 15, fontWeight: 'bold', color: '#FF6B6B' },
  cardActions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto' },
  iconBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#F0F2F5', justifyContent: 'center', alignItems: 'center' },
  iconBtnText: { fontSize: 18, color: '#333', lineHeight: 20 },
  buyBtnSmall: { backgroundColor: '#333', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6 },
  buyBtnTextSmall: { color: '#fff', fontSize: 12, fontWeight: '600' },
  emptyContainer: { alignItems: 'center', marginTop: 50 },
  emptyText: { color: '#888', fontSize: 16 }
});

export default HomeScreen;