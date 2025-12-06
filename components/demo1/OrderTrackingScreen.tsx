import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useCallback, useMemo, useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { fetchOrdersWithItems, OrderWithItems } from "../../Database/database";
import { HomeStackParamList } from "./HomeStackParamList";

type Props = NativeStackScreenProps<HomeStackParamList, "Orders">;

const statusLabel: Record<string, string> = {
  pending: "Đang xử lý",
  shipping: "Đang giao",
  completed: "Hoàn thành",
  cancelled: "Đã hủy",
};

const statusColor: Record<string, string> = {
  pending: "#ff9800",
  shipping: "#2196f3",
  completed: "#4caf50",
  cancelled: "#f44336",
};

const OrderTrackingScreen = (_: Props) => {
  const [orders, setOrders] = useState<OrderWithItems[]>([]);

  const loadOrders = useCallback(async () => {
    const stored = await AsyncStorage.getItem("loggedInUser");
    if (!stored) {
      setOrders([]);
      return;
    }
    const user = JSON.parse(stored);
    const data = await fetchOrdersWithItems(user.id);
    setOrders(data);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadOrders();
    }, [loadOrders])
  );

  const renderItem = ({ item }: { item: OrderWithItems }) => (
    <View style={styles.orderCard}>
      <View style={styles.orderHeader}>
        <Text style={styles.orderId}>Đơn #{item.id}</Text>
        <Text
          style={[
            styles.status,
            { color: statusColor[item.status] ?? "#333" },
          ]}
        >
          {statusLabel[item.status] ?? item.status}
        </Text>
      </View>
      <Text style={styles.orderDate}>
        Ngày đặt: {new Date(item.createdAt).toLocaleString()}
      </Text>
      {item.shippingAddress ? (
        <Text style={styles.addressText}>
          Địa chỉ: {item.shippingAddress}
        </Text>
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
      <Text style={styles.totalLabel}>
        Tổng: <Text style={styles.totalValue}>{item.total.toLocaleString()} đ</Text>
      </Text>
    </View>
  );

  const totalCount = useMemo(() => orders.length, [orders]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Đơn hàng của bạn ({totalCount})</Text>
      <FlatList
        data={orders}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Bạn chưa có đơn hàng nào.</Text>
        }
        contentContainerStyle={{ paddingBottom: 40 }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#f5f5f5" },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 16 },
  orderCard: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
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
    alignItems: "center",
    marginBottom: 4,
  },
  orderId: { fontWeight: "600", fontSize: 16 },
  status: { fontWeight: "bold" },
  orderDate: { color: "#666", marginBottom: 8 },
  addressText: { color: "#444", marginBottom: 8 },
  itemsWrapper: { gap: 6, marginBottom: 10 },
  itemRow: { flexDirection: "row", justifyContent: "space-between" },
  itemName: { flex: 1, fontWeight: "500" },
  itemQty: { width: 40, textAlign: "center", color: "#555" },
  itemPrice: { width: 100, textAlign: "right", color: "#333" },
  totalLabel: { textAlign: "right", fontWeight: "600" },
  totalValue: { color: "#e91e63" },
  emptyText: { textAlign: "center", marginTop: 40, color: "#666" },
});

export default OrderTrackingScreen;

