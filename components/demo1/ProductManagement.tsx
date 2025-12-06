import { NativeStackScreenProps } from "@react-navigation/native-stack";
import * as FileSystem from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import * as MediaLibrary from "expo-media-library";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  Category,
  Product,
  addProduct,
  deleteProduct,
  fetchCategories,
  fetchProductsByCategory,
  updateProduct,
} from "../../Database/database";
import { AdminStackParamList } from "./AdminStackParamList";
import CategorySelector from "./CategorySelector";
import Header from "./Header";

type Props = NativeStackScreenProps<AdminStackParamList, "ProductManagement">;

const ProductManagement = ({ route }: Props) => {
  const initialCategoryId = route.params?.categoryId ?? null;

  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] =
    useState<number | null>(initialCategoryId);
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [newName, setNewName] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [newImage, setNewImage] = useState<string>(""); // ✅ State cho ảnh mới
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editingName, setEditingName] = useState("");
  const [editingPrice, setEditingPrice] = useState("");
  const [editingImage, setEditingImage] = useState<string>(""); // ✅ State cho ảnh khi sửa

  const selectedCategoryName = useMemo(() => {
    const found = categories.find((cat) => cat.id === selectedCategoryId);
    return found?.name ?? "Chưa chọn";
  }, [categories, selectedCategoryId]);

  const loadProducts = useCallback(async () => {
    if (!selectedCategoryId) {
      setProducts([]);
      setFilteredProducts([]);
      return;
    }
    const data = await fetchProductsByCategory(selectedCategoryId);
    setProducts(data);
    setFilteredProducts(data);
  }, [selectedCategoryId]);

  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredProducts(products);
    } else {
      const filtered = products.filter((prod) =>
        prod.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredProducts(filtered);
    }
  }, [searchQuery, products]);

  const loadCategories = useCallback(async () => {
    const data = await fetchCategories();
    setCategories(data);
    if (!selectedCategoryId && data.length > 0) {
      setSelectedCategoryId(data[0].id);
    }
  }, [selectedCategoryId]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const downloadSampleImages = async () => {
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Thông báo", "Cần quyền lưu ảnh vào thư viện.");
        return;
      }

      Alert.alert(
        "Tải ảnh mẫu",
        "Bạn muốn tải bao nhiêu ảnh mẫu?",
        [
          {
            text: "2 ảnh",
            onPress: () => downloadImages(2),
          },
          {
            text: "3 ảnh",
            onPress: () => downloadImages(3),
          },
          {
            text: "Hủy",
            style: "cancel",
          },
        ]
      );
    } catch (error) {
      console.error("Error requesting permissions:", error);
      Alert.alert("Lỗi", "Không thể yêu cầu quyền lưu ảnh.");
    }
  };

  const downloadImages = async (count: number) => {
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Thông báo", "Cần quyền lưu ảnh vào thư viện.");
        return;
      }

      Alert.alert("Thông báo", `Đang tải ${count} ảnh mẫu về thư viện...`);
      
    
      const sampleImageUrls = [
        "https://picsum.photos/400/400?random=1", 
        "https://picsum.photos/400/400?random=2", 
        "https://picsum.photos/400/400?random=3", 
      ];

      let successCount = 0;
      for (let i = 0; i < Math.min(count, sampleImageUrls.length); i++) {
        try {
          // Tải ảnh từ URL về thư mục tạm
          const fileUri = `${FileSystem.cacheDirectory}sample_image_${Date.now()}_${i + 1}.jpg`;
          const downloadResult = await FileSystem.downloadAsync(sampleImageUrls[i], fileUri);
          
          // Lưu vào thư viện
          const asset = await MediaLibrary.createAssetAsync(downloadResult.uri);
          console.log(`✅ Đã tải ảnh ${i + 1}:`, asset.uri);
          successCount++;
        } catch (err) {
          console.error(`Error downloading image ${i + 1}:`, err);
        }
      }

      if (successCount > 0) {
        Alert.alert(
          "✅ Thành công",
          `Đã tải ${successCount} ảnh mẫu vào thư viện!\n\nBây giờ bạn có thể:\n1. Bấm "Chọn ảnh" lại\n2. Chọn "🖼️ Chọn từ thư viện"\n3. Sẽ thấy ${successCount} ảnh mẫu vừa tải`
        );
      } else {
        Alert.alert("Lỗi", "Không thể tải ảnh mẫu. Vui lòng kiểm tra kết nối internet và thử lại.");
      }
    } catch (error) {
      console.error("Error downloading images:", error);
      Alert.alert("Lỗi", `Không thể tải ảnh mẫu: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  // ✅ Hàm kiểm tra thư viện có ảnh không
  const checkLibraryHasImages = async (): Promise<boolean> => {
    try {
      const { status } = await ImagePicker.getMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        return false;
      }

      const albums = await MediaLibrary.getAlbumsAsync();
      if (albums.length === 0) {
        return false;
      }

      // Kiểm tra album Camera hoặc All Photos
      const cameraAlbum = albums.find(album => album.title === "Camera" || album.title === "All Photos");
      if (cameraAlbum) {
        const assets = await MediaLibrary.getAssetsAsync({
          album: cameraAlbum,
          mediaType: MediaLibrary.MediaType.photo,
          first: 1,
        });
        return assets.assets.length > 0;
      }

      return false;
    } catch (error) {
      console.error("Error checking library:", error);
      return false;
    }
  };

  // ✅ Hàm hiển thị menu chọn: Camera, Thư viện, hoặc Tải ảnh mẫu
  const showImagePickerOptions = async (isEditing: boolean = false) => {
    const hasImages = await checkLibraryHasImages();
    
    const options: any[] = [
      {
        text: "📷 Chụp ảnh mới",
        onPress: () => pickImageFromCamera(isEditing),
      },
      {
        text: "🖼️ Chọn từ thư viện",
        onPress: () => pickImageFromLibrary(isEditing),
      },
    ];


    options.push({
      text: "Hủy",
      style: "cancel",
    });

    Alert.alert(
      "Chọn ảnh",
      hasImages 
        ? "Bạn muốn chọn ảnh từ đâu?"
        : "Thư viện đang trống.\n\nBạn có thể:\n- Chụp ảnh mới\n- Tải ảnh mẫu về thư viện",
      options
    );
  };

  // ✅ Hàm chụp ảnh từ camera
  const pickImageFromCamera = async (isEditing: boolean = false) => {
    try {
      // Kiểm tra quyền hiện tại
      let { status } = await ImagePicker.getCameraPermissionsAsync();
      
      // Nếu chưa có quyền, yêu cầu quyền
      if (status !== "granted") {
        const { status: newStatus } = await ImagePicker.requestCameraPermissionsAsync();
        if (newStatus !== "granted") {
          Alert.alert(
            "Cần quyền truy cập",
            "Ứng dụng cần quyền truy cập camera để chụp ảnh. Vui lòng cấp quyền trong Cài đặt.",
            [
              { text: "Hủy", style: "cancel" },
              { text: "Mở Cài đặt", onPress: () => {
                Alert.alert("Hướng dẫn", "Vui lòng vào Cài đặt > Ứng dụng > myApp > Quyền > Cho phép truy cập camera");
              }}
            ]
          );
          return;
        }
        status = newStatus;
      }

      // Mở camera
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const imageUri = result.assets[0].uri;
        if (isEditing) {
          setEditingImage(imageUri);
        } else {
          setNewImage(imageUri);
        }
        console.log("✅ Đã chụp ảnh:", imageUri);
      } else {
        console.log("User canceled camera");
      }
    } catch (error) {
      console.error("Error taking photo:", error);
      Alert.alert(
        "Lỗi", 
        `Không thể chụp ảnh: ${error instanceof Error ? error.message : 'Unknown error'}\n\nVui lòng thử lại.`
      );
    }
  };

  // ✅ Hàm chọn ảnh từ thư viện
  const pickImageFromLibrary = async (isEditing: boolean = false) => {
    try {
      // Kiểm tra quyền hiện tại
      let { status } = await ImagePicker.getMediaLibraryPermissionsAsync();
      
      // Nếu chưa có quyền, yêu cầu quyền
      if (status !== "granted") {
        const { status: newStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (newStatus !== "granted") {
          Alert.alert(
            "Cần quyền truy cập",
            "Ứng dụng cần quyền truy cập thư viện ảnh để chọn ảnh. Vui lòng cấp quyền trong Cài đặt.",
            [
              { text: "Hủy", style: "cancel" },
              { text: "OK" }
            ]
          );
          return;
        }
        status = newStatus;
      }

      // Mở image picker với cấu hình tốt hơn
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        allowsMultipleSelection: false, // Chỉ chọn 1 ảnh
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const imageUri = result.assets[0].uri;
        // Lưu URI ảnh (có thể là file:// hoặc content://)
        if (isEditing) {
          setEditingImage(imageUri);
        } else {
          setNewImage(imageUri);
        }
        console.log("✅ Đã chọn ảnh:", imageUri);
      } else if (result.canceled) {
        // Người dùng hủy, không làm gì
        console.log("User canceled image picker");
        return;
      } else {
        // Không có ảnh nào được chọn
        Alert.alert(
          "Thông báo",
          "Không tìm thấy ảnh trong thư viện.\n\n💡 Gợi ý:\n- Chụp ảnh mới bằng camera\n- Tải ảnh về điện thoại trước khi chọn\n- Kiểm tra xem điện thoại có ảnh trong thư viện không"
        );
      }
    } catch (error) {
      console.error("Error picking image:", error);
      Alert.alert(
        "Lỗi", 
        `Không thể chọn ảnh: ${error instanceof Error ? error.message : 'Unknown error'}\n\nVui lòng thử lại hoặc chụp ảnh mới.`
      );
    }
  };

  // ✅ Hàm lấy tên file từ URI
  const getImageFileName = (uri: string): string => {
    if (!uri) return "hinh1.jpg"; // Default image
    if (uri.startsWith("file://") || uri.startsWith("content://")) {
      // Nếu là URI local, lưu URI đầy đủ hoặc tên file
      // Để đơn giản, ta sẽ lưu URI vào database
      return uri;
    }
    return uri; // Nếu đã là tên file
  };

  // ✅ Hàm hiển thị ảnh
  const getImageSource = (img?: string) => {
    if (!img) return require("../assets/images/csdl/hinh1.jpg");
    if (img.startsWith("file://") || img.startsWith("content://")) {
      return { uri: img };
    }
    
    // Map các ảnh có sẵn
    const imageMap: Record<string, any> = {
      'hinh1.jpg': require("../assets/images/csdl/hinh1.jpg"),
      'hinh2.jpg': require("../assets/images/csdl/hinh2.jpg"),
      'hinh3.jpg': require("../assets/images/csdl/hinh3.jpg"),
      'hinh4.jpg': require("../assets/images/csdl/hinh4.jpg"),
      'hinh4.1.jpg': require("../assets/images/csdl/hinh4.1.jpg"),
      'hinh5.jpg': require("../assets/images/csdl/hinh5.jpg"),
      'hinh5.1.jpg': require("../assets/images/csdl/hinh5.1.jpg"),
      'hinh6.jpg': require("../assets/images/csdl/hinh6.jpg"),
      'hinh7.jpg': require("../assets/images/csdl/hinh7.1.jpg"),
      'hinh7.1.jpg': require("../assets/images/csdl/hinh7.1.jpg"),
    };
    
    return imageMap[img] || require("../assets/images/csdl/hinh1.jpg");
  };

  const handleAddProduct = async () => {
    if (!selectedCategoryId) {
      Alert.alert("Thông báo", "Vui lòng chọn loại sản phẩm trước.");
      return;
    }
    if (!newName.trim() || !newPrice.trim()) {
      Alert.alert("Thông báo", "Điền đầy đủ tên và giá sản phẩm.");
      return;
    }

    const imageFileName = getImageFileName(newImage);

    const success = await addProduct({
      name: newName.trim(),
      price: Number(newPrice),
      img: imageFileName || "hinh1.jpg", // ✅ Lưu tên ảnh hoặc URI
      categoryId: selectedCategoryId,
    });

    if (!success) {
      Alert.alert("Lỗi", "Không thể thêm sản phẩm.");
    } else {
      setNewName("");
      setNewPrice("");
      setNewImage(""); // ✅ Reset ảnh
      loadProducts();
    }
  };

  const startEdit = (product: Product) => {
    setEditingProduct(product);
    setEditingName(product.name);
    setEditingPrice(product.price.toString());
    setEditingImage(product.img || ""); // ✅ Set ảnh khi sửa
  };

  const handleSaveEdit = async () => {
    if (!editingProduct) return;
    if (!editingName.trim() || !editingPrice.trim()) {
      Alert.alert("Thông báo", "Không được để trống.");
      return;
    }

    const imageFileName = getImageFileName(editingImage);

    try {
      await updateProduct({
        ...editingProduct,
        name: editingName.trim(),
        price: Number(editingPrice),
        img: imageFileName || editingProduct.img || "hinh1.jpg", // ✅ Cập nhật ảnh
        categoryId: selectedCategoryId ?? editingProduct.categoryId,
      });
      setEditingProduct(null);
      setEditingName("");
      setEditingPrice("");
      setEditingImage(""); // ✅ Reset ảnh
      loadProducts();
    } catch (error) {
      console.error("update product error", error);
      Alert.alert("Lỗi", "Không thể cập nhật sản phẩm.");
    }
  };

  const handleDelete = (product: Product) => {
    Alert.alert("Xóa sản phẩm", `Xóa "${product.name}"?`, [
      { text: "Hủy" },
      {
        text: "Xóa",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteProduct(product.id);
            loadProducts();
          } catch (error) {
            console.error("delete product error", error);
            Alert.alert("Lỗi", "Không thể xóa.");
          }
        },
      },
    ]);
  };

  const renderItem = ({ item }: { item: Product }) => {
    const isEditing = editingProduct?.id === item.id;

    return (
      <View style={styles.card}>
        {/* ✅ Hiển thị ảnh sản phẩm */}
        {isEditing ? (
          <View style={styles.imageContainer}>
            {editingImage ? (
              <Image source={getImageSource(editingImage)} style={styles.productImage} />
            ) : (
              <Image source={getImageSource(item.img)} style={styles.productImage} />
            )}
            <TouchableOpacity
              style={styles.imagePickerBtn}
              onPress={() => showImagePickerOptions(true)}
            >
              <Text style={styles.imagePickerText}>📷 Chọn ảnh</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <Image source={getImageSource(item.img)} style={styles.productImage} />
        )}

        {isEditing ? (
          <>
            <TextInput
              style={styles.input}
              placeholder="Tên sản phẩm"
              value={editingName}
              onChangeText={setEditingName}
            />
            <TextInput
              style={styles.input}
              placeholder="Giá"
              value={editingPrice}
              keyboardType="numeric"
              onChangeText={setEditingPrice}
            />
          </>
        ) : (
          <>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.price}>{item.price.toLocaleString()} đ</Text>
          </>
        )}

        <View style={styles.row}>
          {isEditing ? (
            <>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSaveEdit}>
                <Text style={styles.btnText}>Lưu</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => {
                  setEditingProduct(null);
                  setEditingName("");
                  setEditingPrice("");
                  setEditingImage(""); // ✅ Reset ảnh khi hủy
                }}
              >
                <Text style={styles.cancelText}>Hủy</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <TouchableOpacity
                style={styles.editBtn}
                onPress={() => startEdit(item)}
              >
                <Text style={styles.btnText}>Sửa</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={() => handleDelete(item)}
              >
                <Text style={styles.btnText}>Xóa</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.screen}>
      <Header />
      <View style={styles.container}>
        <Text style={styles.title}>Quản lý sản phẩm</Text>
        {categories.length === 0 ? (
          <Text style={{ textAlign: "center", marginVertical: 16 }}>
            Chưa có loại sản phẩm nào. Vui lòng tạo trong mục quản lý loại.
          </Text>
        ) : (
          <>
            <Text style={styles.subTitle}>
              Loại đang chọn: {selectedCategoryName}
            </Text>
            <CategorySelector
              categories={categories}
              selectedId={selectedCategoryId ?? categories[0].id}
              onSelect={(id) => setSelectedCategoryId(id)}
            />

            <TextInput
              style={styles.searchInput}
              placeholder="🔍 Tìm kiếm sản phẩm..."
              value={searchQuery}
              onChangeText={setSearchQuery}
            />

            {/* ✅ Form thêm sản phẩm với chọn ảnh */}
            <View style={styles.addSection}>
              <Text style={styles.sectionLabel}>Thêm sản phẩm mới:</Text>
              
              {/* ✅ Chọn ảnh */}
              <View style={styles.imagePickerContainer}>
                {newImage ? (
                  <Image source={getImageSource(newImage)} style={styles.previewImage} />
                ) : (
                  <View style={styles.placeholderImage}>
                    <Text style={styles.placeholderText}>Chưa chọn ảnh</Text>
                  </View>
                )}
                <TouchableOpacity
                  style={styles.imagePickerBtn}
                  onPress={() => showImagePickerOptions(false)}
                >
                  <Text style={styles.imagePickerText}>📷 Chọn ảnh</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.addRow}>
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="Tên sản phẩm..."
                  value={newName}
                  onChangeText={setNewName}
                />
                <TextInput
                  style={[styles.input, { width: 100 }]}
                  placeholder="Giá"
                  keyboardType="numeric"
                  value={newPrice}
                  onChangeText={setNewPrice}
                />
                <TouchableOpacity
                  style={styles.saveBtn}
                  onPress={handleAddProduct}
                >
                  <Text style={styles.btnText}>Thêm</Text>
                </TouchableOpacity>
              </View>
            </View>

            <FlatList
              data={filteredProducts}
              keyExtractor={(item) => item.id.toString()}
              renderItem={renderItem}
              ListEmptyComponent={
                <Text style={{ textAlign: "center", marginTop: 20 }}>
                  {searchQuery.trim() ? "Không tìm thấy sản phẩm nào." : "Chưa có sản phẩm nào cho loại này."}
                </Text>
              }
            />
          </>
        )}
      </View>
    </View>
  );
};

export default ProductManagement;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f5f5f5" },
  container: { flex: 1, padding: 16 },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 8, color: "#222" },
  subTitle: { fontSize: 16, marginBottom: 8, color: "#555" },
  sectionLabel: { fontSize: 16, fontWeight: "600", marginBottom: 8, color: "#333" },
  card: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
    elevation: 2,
  },
  // ✅ Styles cho ảnh
  imageContainer: {
    marginBottom: 12,
    alignItems: "center",
  },
  productImage: {
    width: 120,
    height: 120,
    borderRadius: 8,
    backgroundColor: "#f0f0f0",
    marginBottom: 8,
    resizeMode: "contain",
  },
  imagePickerContainer: {
    alignItems: "center",
    marginBottom: 12,
  },
  previewImage: {
    width: 120,
    height: 120,
    borderRadius: 8,
    backgroundColor: "#f0f0f0",
    marginBottom: 8,
    resizeMode: "contain",
  },
  placeholderImage: {
    width: 120,
    height: 120,
    borderRadius: 8,
    backgroundColor: "#e0e0e0",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  placeholderText: {
    color: "#999",
    fontSize: 12,
  },
  imagePickerBtn: {
    backgroundColor: "#6200ea",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  imagePickerText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
  addSection: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 10,
    marginBottom: 16,
    elevation: 2,
  },
  name: { fontSize: 16, fontWeight: "700", marginBottom: 4 },
  price: { fontSize: 15, marginBottom: 8, color: "#555" },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    backgroundColor: "#fff",
    padding: 8,
    borderRadius: 8,
    marginBottom: 6,
  },
  row: { flexDirection: "row", gap: 8 },
  addRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  editBtn: {
    backgroundColor: "#2196f3",
    padding: 8,
    borderRadius: 8,
  },
  deleteBtn: {
    backgroundColor: "#f44336",
    padding: 8,
    borderRadius: 8,
  },
  saveBtn: {
    backgroundColor: "#4caf50",
    padding: 8,
    borderRadius: 8,
  },
  cancelBtn: {
    borderWidth: 1,
    padding: 8,
    borderRadius: 8,
    borderColor: "#aaa",
  },
  btnText: { color: "#fff", fontWeight: "bold" },
  cancelText: { color: "#555", fontWeight: "bold" },
});
