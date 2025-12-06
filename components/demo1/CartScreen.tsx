import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useCallback, useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import {
  CartItem,
  createOrderFromCart,
  fetchCartItems,
  removeCartItem,
  updateCartItemQuantity,
} from "../../Database/database";
import { HomeStackParamList } from "./HomeStackParamList";
// ✅ Import Modal
import AddressModal, { DeliveryInfo } from "./AddressModal";

type Props = NativeStackScreenProps<HomeStackParamList, "Cart">;

const getImageSource = (img?: string) => {
  if (!img) return require("../assets/images/csdl/hinh1.jpg");
  if (img.startsWith("file://") || img.startsWith("content://")) {
    return { uri: img };
  }
  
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
  
  return imageMap[img] || require("../assets/images/csdl/hinh1.jpg");
};

const CartScreen = ({ navigation }: Props) => {
  const [userId, setUserId] = useState<number | null>(null);
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);
  
  // ✅ State quản lý hiển thị Modal
  const [modalVisible, setModalVisible] = useState(false);

  const loadCart = useCallback(async () => {
    const storedUser = await AsyncStorage.getItem("loggedInUser");
    if (!storedUser) {
      setUserId(null);
      setItems([]);
      return;
    }
    const user = JSON.parse(storedUser);
    setUserId(user.id);
    const data = await fetchCartItems(user.id);
    setItems(data);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadCart();
    }, [loadCart])
  );

  const total = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  const handleChangeQuantity = async (productId: number, delta: number) => {
    if (!userId) return;
    const current = items.find((item) => item.id === productId);
    const nextQty = (current?.quantity ?? 0) + delta;
    if (nextQty < 1) return;
    
    await updateCartItemQuantity(userId, productId, nextQty);
    loadCart();
  };

  const handleRemove = async (productId: number) => {
    if (!userId) return;
    Alert.alert("Xác nhận", "Xóa sản phẩm này khỏi giỏ?", [
      { text: "Hủy", style: "cancel" },
      { 
        text: "Xóa", 
        style: "destructive", 
        onPress: async () => {
          await removeCartItem(userId, productId);
          loadCart();
        } 
      }
    ]);
  };

  // ✅ 1. Hàm này chỉ mở Modal, KHÔNG kiểm tra địa chỉ ở đây
  const handleCheckoutPress = () => {
    if (!userId) {
        Alert.alert("Yêu cầu", "Vui lòng đăng nhập để thanh toán.");
        return;
    }
    if (items.length === 0) {
      Alert.alert("Giỏ hàng trống", "Hãy thêm sản phẩm trước khi thanh toán.");
      return;
    }
    // Mở Modal lên để người dùng nhập
    setModalVisible(true);
  };

  // ✅ 2. Hàm này nhận dữ liệu từ Modal và gửi đi Database
  const handleConfirmOrder = async (info: DeliveryInfo) => {
    setModalVisible(false); // Đóng modal

    try {
      setLoading(true);

      // Gộp thông tin thành 1 chuỗi để lưu vào DB
      const fullShippingInfo = `Người nhận: ${info.name}\nSĐT: ${info.phone}\nĐ/c: ${info.address}`;

      const orderId = await createOrderFromCart(userId!, fullShippingInfo);
      
      if (!orderId) {
        Alert.alert("Lỗi", "Không thể tạo đơn hàng. Vui lòng thử lại.");
        return;
      }

      Alert.alert("🎉 Thành công", "Đặt hàng thành công!", [
        { text: "Xem đơn hàng", onPress: () => navigation.navigate("Orders") },
        { text: "Về trang chủ", onPress: () => navigation.navigate("Home") }
      ]);
      
      loadCart();

    } catch (error) {
      Alert.alert("Lỗi", "Đã xảy ra lỗi hệ thống.");
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }: { item: CartItem }) => (
    <View style={styles.cartCard}>
      <Image source={getImageSource(item.img)} style={styles.cartImage} />
      <View style={styles.cardInfo}>
        <View>
            <Text style={styles.cartName} numberOfLines={2}>{item.name}</Text>
            <Text style={styles.cartPrice}>
            {(item.price * item.quantity).toLocaleString()} đ
            </Text>
        </View>

        <View style={styles.actionRow}>
            <View style={styles.quantityContainer}>
                <TouchableOpacity
                    style={styles.qtyBtn}
                    onPress={() => handleChangeQuantity(item.id, -1)}
                >
                    <Text style={styles.qtyText}>-</Text>
                </TouchableOpacity>
                <Text style={styles.qtyValue}>{item.quantity}</Text>
                <TouchableOpacity
                    style={styles.qtyBtn}
                    onPress={() => handleChangeQuantity(item.id, 1)}
                >
                    <Text style={styles.qtyText}>+</Text>
                </TouchableOpacity>
            </View>

            <TouchableOpacity
                style={styles.removeBtn}
                onPress={() => handleRemove(item.id)}
            >
                <Text style={styles.removeText}>Xóa</Text>
            </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f5f7fb" />
      
      <View style={styles.header}>
        <Text style={styles.title}>Giỏ hàng ({items.length})</Text>
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        ListEmptyComponent={
            <View style={styles.emptyContainer}>
                <Text style={styles.emptyIcon}>🛒</Text>
                <Text style={styles.emptyText}>Giỏ hàng của bạn đang trống.</Text>
                <TouchableOpacity style={styles.shopNowBtn} onPress={() => navigation.navigate('Home')}>
                    <Text style={styles.shopNowText}>Mua sắm ngay</Text>
                </TouchableOpacity>
            </View>
        }
        contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      />

      {items.length > 0 && (
          <View style={styles.summaryContainer}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Tổng thanh toán:</Text>
              <Text style={styles.summaryValue}>{total.toLocaleString()} đ</Text>
            </View>
            
            <TouchableOpacity
              style={[styles.checkoutBtn, loading && { opacity: 0.7 }]}
              onPress={handleCheckoutPress}
              disabled={loading}
            >
              <Text style={styles.checkoutText}>
                {loading ? "Đang xử lý..." : "ĐẶT HÀNG NGAY"}
              </Text>
            </TouchableOpacity>
          </View>
      )}

      {/* ✅ Gọi Modal tại đây */}
      <AddressModal
        visible={modalVisible}
        onCancel={() => setModalVisible(false)}
        onSubmit={handleConfirmOrder}
      />

    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f7fb" },
  header: { padding: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
  title: { fontSize: 20, fontWeight: "bold", color: '#333' },
  
  cartCard: {
    flexDirection: "row",
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  cartImage: { width: 80, height: 80, borderRadius: 12, backgroundColor: '#f0f0f0' },
  cardInfo: { flex: 1, marginLeft: 12, justifyContent: 'space-between' },
  cartName: { fontWeight: "600", fontSize: 15, color: '#333' },
  cartPrice: { color: "#FF6B6B", fontWeight: "bold", fontSize: 16, marginTop: 4 },
  
  actionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  quantityContainer: { flexDirection: "row", alignItems: "center", backgroundColor: '#f5f7fb', borderRadius: 8, padding: 2 },
  qtyBtn: { width: 28, height: 28, justifyContent: "center", alignItems: "center", backgroundColor: '#fff', borderRadius: 6, elevation: 1 },
  qtyText: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  qtyValue: { fontWeight: "600", width: 30, textAlign: "center", fontSize: 14 },
  
  removeBtn: { padding: 6 },
  removeText: { color: "#999", fontSize: 13, fontWeight: '500' },

  emptyContainer: { alignItems: 'center', marginTop: 60 },
  emptyIcon: { fontSize: 60, marginBottom: 10 },
  emptyText: { color: '#888', fontSize: 16, marginBottom: 20 },
  shopNowBtn: { paddingVertical: 10, paddingHorizontal: 20, backgroundColor: '#FF6B6B', borderRadius: 20 },
  shopNowText: { color: '#fff', fontWeight: 'bold' },

  summaryContainer: {
    position: "absolute", left: 0, right: 0, bottom: 0,
    backgroundColor: "#fff", padding: 20,
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    shadowColor: "#000", shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08, shadowRadius: 10, elevation: 10,
  },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  summaryLabel: { color: "#666", fontSize: 16 },
  summaryValue: { fontSize: 22, fontWeight: "bold", color: "#FF6B6B" },
  
  checkoutBtn: { backgroundColor: "#333", paddingVertical: 15, borderRadius: 14, alignItems: 'center' },
  checkoutText: { color: "#fff", fontWeight: "bold", fontSize: 16, textTransform: 'uppercase', letterSpacing: 1 },
});

export default CartScreen;