import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  fetchAllOrdersWithItems,
  OrderWithItems,
  updateOrderStatus,
} from "../../Database/database";
import Header from "./Header";

const STATUS_OPTIONS: { key: string; label: string }[] = [
  { key: "pending", label: "Đang xử lý" },
  { key: "shipping", label: "Đang giao" },
  { key: "completed", label: "Hoàn thành" },
  { key: "cancelled", label: "Đã hủy" },
];

const statusColor: Record<string, string> = {
  pending: "#ff9800",
  shipping: "#2196f3",
  completed: "#4caf50",
  cancelled: "#f44336",
};

const OrderManagement = () => {
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<OrderWithItems[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAllOrdersWithItems();
      setOrders(data);
      setFilteredOrders(data);
    } catch (error) {
      Alert.alert("Lỗi", "Không thể tải danh sách đơn hàng");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredOrders(orders);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = orders.filter((order) => {
        // Tìm theo ID đơn hàng
        if (order.id.toString().includes(query)) return true;
        // Tìm theo User ID
        if (order.userId.toString().includes(query)) return true;
        // Tìm theo tên sản phẩm trong đơn hàng
        if (order.items.some((item) => item.productName.toLowerCase().includes(query))) return true;
        // Tìm theo trạng thái
        const statusLabel = STATUS_OPTIONS.find((s) => s.key === order.status)?.label || "";
        if (statusLabel.toLowerCase().includes(query)) return true;
        // Tìm theo địa chỉ
        if (order.shippingAddress?.toLowerCase().includes(query)) return true;
        return false;
      });
      setFilteredOrders(filtered);
    }
  }, [searchQuery, orders]);

  const handleChangeStatus = async (orderId: number, status: string) => {
    try {
      setUpdatingId(orderId);
      await updateOrderStatus(orderId, status);
      await loadOrders();
    } catch (error) {
      Alert.alert("Lỗi", "Không thể cập nhật trạng thái đơn hàng");
    } finally {
      setUpdatingId(null);
    }
  };

  const renderOrder = ({ item }: { item: OrderWithItems }) => (
    <View style={styles.orderCard}>
      <View style={styles.orderHeader}>
        <Text style={styles.orderId}>Đơn #{item.id}</Text>
        <Text style={styles.userText}>User ID: {item.userId}</Text>
      </View>
      <Text style={styles.dateText}>
        Ngày đặt: {new Date(item.createdAt).toLocaleString()}
      </Text>
      {item.shippingAddress ? (
        <Text style={styles.addressText}>{item.shippingAddress}</Text>
      ) : null}

      <View style={styles.itemsWrapper}>
        {item.items.map((child) => (
          <View style={styles.itemRow} key={child.id}>
            <Text style={styles.itemName}>{child.productName}</Text>
            <Text style={styles.itemQty}>x{child.quantity}</Text>
            <Text style={styles.itemPrice}>
              {(child.price * child.quantity).toLocaleString()} đ
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.footerRow}>
        <Text style={styles.totalLabel}>
          Tổng:{" "}
          <Text style={styles.totalValue}>
            {item.total.toLocaleString()} đ
          </Text>
        </Text>
        <Text
          style={[
            styles.currentStatus,
            { color: statusColor[item.status] ?? "#333" },
          ]}
        >
          Trạng thái:{" "}
          {STATUS_OPTIONS.find((s) => s.key === item.status)?.label ??
            item.status}
        </Text>
      </View>

      <View style={styles.statusRow}>
        {STATUS_OPTIONS.map((s) => {
          const isActive = item.status === s.key;
          return (
            <TouchableOpacity
              key={s.key}
              style={[
                styles.statusBtn,
                isActive && styles.statusBtnActive,
              ]}
              disabled={updatingId === item.id || isActive}
              onPress={() => handleChangeStatus(item.id, s.key)}
            >
              <Text
                style={[
                  styles.statusBtnText,
                  isActive && styles.statusBtnTextActive,
                ]}
              >
                {s.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );

  return (
    <View style={styles.screen}>
      <Header />
      <View style={styles.container}>
        <Text style={styles.title}>Quản lý đơn hàng</Text>
        
        <TextInput
          style={styles.searchInput}
          placeholder="🔍 Tìm kiếm đơn hàng (ID, User ID, sản phẩm, trạng thái)..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />

        {loading && (
          <ActivityIndicator
            style={{ marginVertical: 8 }}
            color="#6200ea"
          />
        )}
        <FlatList
          data={filteredOrders}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderOrder}
          contentContainerStyle={{ paddingBottom: 40 }}
          ListEmptyComponent={
            !loading ? (
              <Text style={styles.emptyText}>
                {searchQuery.trim() ? "Không tìm thấy đơn hàng nào." : "Chưa có đơn hàng nào."}
              </Text>
            ) : null
          }
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f5f5f5" },
  container: { flex: 1, padding: 16 },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 12,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginBottom: 16,
    backgroundColor: "#fff",
    fontSize: 16,
  },
  orderCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  orderId: { fontWeight: "700", fontSize: 16 },
  userText: { color: "#666", fontSize: 12 },
  dateText: { color: "#666", marginBottom: 6 },
  addressText: { color: "#444", marginBottom: 8 },
  itemsWrapper: { gap: 4, marginBottom: 8 },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  itemName: { flex: 1, fontWeight: "500" },
  itemQty: { width: 40, textAlign: "center", color: "#555" },
  itemPrice: { width: 90, textAlign: "right", color: "#333" },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
    marginBottom: 8,
  },
  totalLabel: { fontWeight: "600" },
  totalValue: { color: "#e91e63" },
  currentStatus: { fontWeight: "600" },
  statusRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 4,
  },
  statusBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "#fafafa",
  },
  statusBtnActive: {
    backgroundColor: "#6200ea",
    borderColor: "#6200ea",
  },
  statusBtnText: {
    fontSize: 12,
    color: "#333",
    fontWeight: "500",
  },
  statusBtnTextActive: {
    color: "#fff",
  },
  emptyText: {
    textAlign: "center",
    marginTop: 40,
    color: "#666",
  },
});

export default OrderManagement;



