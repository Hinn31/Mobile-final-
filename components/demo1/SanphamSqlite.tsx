
import * as ImagePicker from "expo-image-picker";
import React, { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import RNPickerSelect from "react-native-picker-select";

import { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  addProduct,
  Category,
  deleteProduct,
  fetchCategories,
  fetchProducts,
  initDatabase,
  Product,
  updateProduct
} from "../../Database/database"; // tùy chỉnh đường dẫn
import { AdminStackParamList } from "./AdminStackParamList";

type Props = NativeStackScreenProps<AdminStackParamList, "ProductManagement">;

export default function SanphamSqlite({ route }: Props) {
  const [products, setProducts] = useState<Product[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [img, setImg] = useState("");
  const [search, setSearch] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  useEffect(() => {
    initDatabase(loadData);
  }, []);

  useEffect(() => {
    if (route.params?.categoryId) {
      setCategoryId(route.params.categoryId);
    }
    if (route.params?.categoryName) {
      setSearch(route.params.categoryName);
    }
  }, [route.params?.categoryId, route.params?.categoryName]);

  const loadData = async () => {
    const cats = await fetchCategories();
    setCategories(cats);
    const prods = await fetchProducts();
    setAllProducts(prods);
    setProducts(prods);
  };

  const handleAddOrUpdate = async () => {
    if (!name || !price || !categoryId) {
      Alert.alert("⚠️ Nhập đầy đủ thông tin!");
      return;
    }
    if (editingProduct) {
      await updateProduct({
        ...editingProduct,
        name,
        price: +price,
        img,
        categoryId,
      });
    } else {
      await addProduct({ name, price: +price, img, categoryId });
    }
    await loadData();
    setName("");
    setPrice("");
    setCategoryId(null);
    setImg("");
    setEditingProduct(null);
  };

  const handleDelete = (id: number) =>
    Alert.alert("Xác nhận", "Bạn muốn xóa sản phẩm?", [
      { text: "Hủy" },
      {
        text: "Xóa",
        onPress: async () => {
          await deleteProduct(id);
          loadData();
        },
      },
    ]);

  const applyFilters = () => {
    const keyword = search.trim().toLowerCase();
    const minVal = minPrice ? parseFloat(minPrice) : null;
    const maxVal = maxPrice ? parseFloat(maxPrice) : null;

    const filtered = allProducts.filter((item) => {
      const matchKeyword =
        keyword === "" ||
        item.name.toLowerCase().includes(keyword);
      const matchMin =
        minVal === null || (!isNaN(minVal) && item.price >= minVal);
      const matchMax =
        maxVal === null || (!isNaN(maxVal) && item.price <= maxVal);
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

  const pickImage = async () => {
    if (Platform.OS !== "web") {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Xin phép truy cập thư viện ảnh!");
        return;
      }
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled && result.assets.length > 0) {
      setImg(result.assets[0].uri);
    }
  };

const getImageSource = (uri?: string) => {
  if (!uri) return require("../assets/images/csdl/hinh1.jpg");
  if (uri.startsWith("file://") || uri.startsWith("content://")) return { uri };
  
  const imageMap: Record<string, any> = {
    'hinh1.jpg': require("../assets/images/csdl/hinh1.jpg"),
    'hinh2.jpg': require("../assets/images/csdl/hinh2.jpg"),
    'hinh3.jpg': require("../assets/images/csdl/hinh3.jpg"),
    'hinh4.jpg': require("../assets/images/csdl/hinh4.jpg"),
    'hinh4.1.jpg': require("../assets/images/csdl/hinh4.1.jpg"),
    'hinh5.jpg': require("../assets/images/csdl/hinh5.jpg"),
    'hinh5.1.jpg': require("../assets/images/csdl/hinh5.1.jpg"),
    'hinh6.jpg': require("../assets/images/csdl/hinh6.jpg"),
    'hinh7.jpg': require("../assets/images/csdl/hinh7.jpg"), // Fallback về hinh7.1.jpg nếu không có hinh7.jpg
    'hinh7.1.jpg': require("../assets/images/csdl/hinh7.1.jpg"),
  };
  
  return imageMap[uri] || require("../assets/images/csdl/hinh1.jpg");
};
  return (
    <View style={styles.container}>
      <Text style={styles.title}>📦 QUẢN LÝ SẢN PHẨM</Text>

      <TextInput
        style={styles.input}
        placeholder="Tên sản phẩm"
        value={name}
        onChangeText={setName}
      />
      <TextInput
        style={styles.input}
        placeholder="Giá"
        keyboardType="numeric"
        value={price}
        onChangeText={setPrice}
      />

      <RNPickerSelect
        onValueChange={(v) => setCategoryId(v)}
        items={categories.map((c) => ({ label: c.name, value: c.id }))}
        placeholder={{ label: "Chọn loại sản phẩm", value: null }}
        style={{ inputIOS: styles.input, inputAndroid: styles.input }}
        value={categoryId}
      />

      <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
        {img ? (
          <Image source={{ uri: img }} style={styles.image} />
        ) : (
          <Text>🖼️ Chọn hình</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity style={styles.button} onPress={handleAddOrUpdate}>
        <Text style={styles.buttonText}>
          {editingProduct ? "Cập nhật" : "Thêm mới"}
        </Text>
      </TouchableOpacity>

      <TextInput
        style={styles.input}
        placeholder="Tìm sản phẩm..."
        value={search}
        onChangeText={setSearch}
        onSubmitEditing={applyFilters}
      />
      <View style={styles.filterRow}>
        <TextInput
          style={[styles.input, styles.flexInput]}
          placeholder="Giá tối thiểu"
          keyboardType="numeric"
          value={minPrice}
          onChangeText={setMinPrice}
        />
        <TextInput
          style={[styles.input, styles.flexInput]}
          placeholder="Giá tối đa"
          keyboardType="numeric"
          value={maxPrice}
          onChangeText={setMaxPrice}
        />
      </View>
      <View style={styles.filterRow}>
        <TouchableOpacity style={[styles.button, styles.halfButton]} onPress={applyFilters}>
          <Text style={styles.buttonText}>Áp dụng lọc</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.buttonSecondary, styles.halfButton]} onPress={handleResetFilters}>
          <Text style={styles.buttonSecondaryText}>Xóa lọc</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={products}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Image source={getImageSource(item.img)} style={styles.imageSmall} />
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{item.name}</Text>
              <Text>{item.price.toLocaleString()} đ</Text>
            </View>
            <TouchableOpacity
              onPress={() => {
                setEditingProduct(item);
                setName(item.name);
                setPrice(item.price.toString());
                setCategoryId(item.categoryId);
                setImg(item.img);
              }}
            >
              <Text>✏️</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleDelete(item.id)}>
              <Text>🗑️</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15, backgroundColor: "#fff" },
  title: { fontSize: 20, fontWeight: "bold", marginBottom: 10, textAlign: "center" },
  input: { borderWidth: 1, borderColor: "#ccc", padding: 8, borderRadius: 8, marginBottom: 8 },
  button: { backgroundColor: "#007bff", padding: 10, borderRadius: 8, marginBottom: 10 },
  buttonSecondary: { backgroundColor: "#e0e0e0", padding: 10, borderRadius: 8, marginBottom: 10 },
  buttonSecondaryText: { color: "#333", textAlign: "center", fontWeight: "bold" },
  filterRow: { flexDirection: "row", gap: 10 },
  halfButton: { flex: 1 },
  flexInput: { flex: 1 },
  buttonText: { color: "#fff", textAlign: "center", fontWeight: "bold" },
  card: { flexDirection: "row", alignItems: "center", padding: 8, borderBottomWidth: 1, borderColor: "#eee" },
  image: { width: 80, height: 80, borderRadius: 8 },
  imageSmall: { width: 50, height: 50, borderRadius: 8, marginRight: 8 },
  imagePicker: { alignItems: "center", marginBottom: 10 },
  name: { fontWeight: "bold" },
});
