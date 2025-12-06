// DetailsScreen.tsx
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { HomeStackParamList } from "./types";

type DetailsScreenProps = NativeStackScreenProps<HomeStackParamList, "Details">;

const DetailsScreen = ({ route, navigation }: DetailsScreenProps) => {
  const { product } = route.params;

  return (
    <ScrollView style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backBtn}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Chi Tiết Sản Phẩm</Text>
      </View>

      {/* IMAGE */}
      <Image source={product.image} style={styles.productImage} />

      {/* INFO BLOCK */}
      <View style={styles.infoBox}>
        <Text style={styles.name}>{product.name}</Text>
        <Text style={styles.price}>{product.price}đ</Text>

        <View style={styles.line} />

        <Text style={styles.label}>Mã sản phẩm:</Text>
        <Text style={styles.value}>{product.id}</Text>

        <Text style={styles.label}>Mô tả:</Text>
        <Text style={styles.description}>
          Đây là sản phẩm Doraemon chất lượng cao, đẹp, dễ thương và phù hợp với
          mọi lứa tuổi. Chất liệu bền – đẹp – an toàn.
        </Text>
      </View>

      {/* BUY BUTTON */}
      <TouchableOpacity style={styles.buyButton}>
        <Text style={styles.buyText}>MUA NGAY</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

export default DetailsScreen;

// ======================= STYLES =======================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  backBtn: {
    fontSize: 26,
    marginRight: 10,
    color: "#333",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },

  // Product Image
  productImage: {
    width: "100%",
    height: 320,
    resizeMode: "contain",
    backgroundColor: "#f7f7f7",
    marginBottom: 15,
  },

  // Info Box
  infoBox: {
    backgroundColor: "#fff",
    padding: 20,
  },
  name: {
    fontSize: 22,
    fontWeight: "700",
    color: "#333",
    marginBottom: 10,
  },
  price: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#E53935",
    marginBottom: 15,
  },
  line: {
    height: 1,
    backgroundColor: "#eee",
    marginVertical: 15,
  },
  label: {
    fontSize: 15,
    color: "#7A7A7A",
    marginTop: 8,
  },
  value: {
    fontSize: 16,
    color: "#333",
    fontWeight: "600",
  },
  description: {
    fontSize: 15,
    color: "#555",
    marginTop: 5,
    lineHeight: 22,
  },

  // Buy Button
  buyButton: {
    backgroundColor: "#FF7043",
    margin: 20,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    elevation: 2,
  },
  buyText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
});
