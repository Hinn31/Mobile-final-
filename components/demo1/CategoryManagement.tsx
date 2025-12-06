import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  Category,
  addCategory,
  deleteCategoryRecord,
  fetchCategories,
  updateCategory,
} from "../../Database/database";
import { AdminStackParamList } from "./AdminStackParamList";
import Header from "./Header";

type Props = NativeStackScreenProps<AdminStackParamList, "CategoryManagement">;

const CategoryManagement = ({ navigation }: Props) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [filteredCategories, setFilteredCategories] = useState<Category[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingName, setEditingName] = useState("");
  const [loading, setLoading] = useState(false);

  const loadCategories = useCallback(async () => {
    const data = await fetchCategories();
    setCategories(data);
    setFilteredCategories(data);
  }, []);

  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredCategories(categories);
    } else {
      const filtered = categories.filter((cat) =>
        cat.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredCategories(filtered);
    }
  }, [searchQuery, categories]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const handleAddCategory = async () => {
    if (!newCategory.trim()) {
      Alert.alert("Thông báo", "Nhập tên loại sản phẩm trước khi thêm.");
      return;
    }
    setLoading(true);
    const success = await addCategory(newCategory.trim());
    if (!success) {
      Alert.alert("Lỗi", "Không thể thêm loại sản phẩm.");
    } else {
      setNewCategory("");
      loadCategories();
    }
    setLoading(false);
  };

  const startEdit = (category: Category) => {
    setEditingId(category.id);
    setEditingName(category.name);
  };

  const handleSaveEdit = async () => {
    if (editingId === null) return;
    if (!editingName.trim()) {
      Alert.alert("Thông báo", "Tên loại sản phẩm không được để trống.");
      return;
    }
    setLoading(true);
    const success = await updateCategory(editingId, editingName.trim());
    if (!success) {
      Alert.alert("Lỗi", "Không thể cập nhật loại sản phẩm.");
    } else {
      setEditingId(null);
      setEditingName("");
      loadCategories();
    }
    setLoading(false);
  };

  const handleDelete = (category: Category) => {
    Alert.alert(
      "Xóa loại sản phẩm",
      `Bạn muốn xóa "${category.name}"?`,
      [
        { text: "Hủy" },
        {
          text: "Xóa",
          style: "destructive",
          onPress: async () => {
            setLoading(true);
            const success = await deleteCategoryRecord(category.id);
            if (!success) {
              Alert.alert("Lỗi", "Không thể xóa loại sản phẩm.");
            } else {
              loadCategories();
            }
            setLoading(false);
          },
        },
      ]
    );
  };

  const handleAddProductForCategory = (category: Category) => {
    navigation.navigate("ProductManagement", {
      categoryId: category.id,
      categoryName: category.name,
    });
  };

  const renderItem = ({ item }: { item: Category }) => {
    const isEditing = editingId === item.id;
    return (
      <View style={styles.categoryCard}>
        {isEditing ? (
          <TextInput
            style={styles.editInput}
            value={editingName}
            onChangeText={setEditingName}
          />
        ) : (
          <Text style={styles.categoryName}>{item.name}</Text>
        )}

        <View style={styles.actionRow}>
          {isEditing ? (
            <>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSaveEdit}>
                <Text style={styles.actionText}>Lưu</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => {
                  setEditingId(null);
                  setEditingName("");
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
                <Text style={styles.actionText}>Sửa</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={() => handleDelete(item)}
              >
                <Text style={styles.actionText}>Xóa</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        <TouchableOpacity
          style={styles.addProductBtn}
          onPress={() => handleAddProductForCategory(item)}
        >
          <Text style={styles.addProductText}>Thêm sản phẩm</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.screen}>
      <Header />
      <View style={styles.container}>
        <Text style={styles.title}>Quản lý loại sản phẩm</Text>

        <TextInput
          style={styles.searchInput}
          placeholder="🔍 Tìm kiếm danh mục..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />

        <View style={styles.addRow}>
          <TextInput
            style={[styles.editInput, { flex: 1 }]}
            placeholder="Tên loại sản phẩm mới..."
            value={newCategory}
            onChangeText={setNewCategory}
          />
          <TouchableOpacity style={styles.saveBtn} onPress={handleAddCategory}>
            <Text style={styles.actionText}>Thêm</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={filteredCategories}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 40 }}
          ListEmptyComponent={
            <Text style={{ textAlign: "center", marginTop: 20 }}>
              {searchQuery.trim() ? "Không tìm thấy danh mục nào." : "Chưa có loại sản phẩm nào."}
            </Text>
          }
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f5f5f5" },
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#f5f5f5",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 16,
    color: "#222",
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
  addRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 16,
  },
  categoryCard: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#222",
    marginBottom: 6,
  },
  editInput: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
    backgroundColor: "#fff",
  },
  actionRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 10,
  },
  saveBtn: {
    backgroundColor: "#4caf50",
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  editBtn: {
    backgroundColor: "#2196f3",
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  deleteBtn: {
    backgroundColor: "#f44336",
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  cancelBtn: {
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#aaa",
  },
  actionText: {
    color: "#fff",
    fontWeight: "bold",
  },
  cancelText: {
    color: "#555",
    fontWeight: "bold",
  },
  addProductBtn: {
    marginTop: 6,
    paddingVertical: 8,
    alignItems: "center",
    borderRadius: 8,
    backgroundColor: "#ffb74d",
  },
  addProductText: {
    color: "#4e342e",
    fontWeight: "700",
  },
});

export default CategoryManagement;

