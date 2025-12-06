import { NativeStackScreenProps } from "@react-navigation/native-stack";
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
  User,
  deleteUser,
  fetchUsers,
  updateUser,
} from "../../Database/database";
import { AdminStackParamList } from "./AdminStackParamList";
import Header from "./Header";

type Props = NativeStackScreenProps<AdminStackParamList, "UserManagement">;

const ROLES = ["user", "admin"] as const;

const UserManagement = (_: Props) => {
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [editingPassword, setEditingPassword] = useState<{ userId: number; password: string } | null>(null);

  const loadUsers = useCallback(async () => {
    const data = await fetchUsers();
    setUsers(data);
    setFilteredUsers(data);
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredUsers(users);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = users.filter((user) => {
        // Tìm theo username
        if (user.username.toLowerCase().includes(query)) return true;
        // Tìm theo ID
        if (user.id.toString().includes(query)) return true;
        // Tìm theo role
        if (user.role.toLowerCase().includes(query)) return true;
        return false;
      });
      setFilteredUsers(filtered);
    }
  }, [searchQuery, users]);

  const toggleRole = (id: number) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id
          ? { ...u, role: u.role === "admin" ? "user" : "admin" }
          : u
      )
    );
    setFilteredUsers((prev) =>
      prev.map((u) =>
        u.id === id
          ? { ...u, role: u.role === "admin" ? "user" : "admin" }
          : u
      )
    );
  };

  const handleSaveRole = async (user: User) => {
    try {
      setLoading(true);
      await updateUser(user);
      Alert.alert("Thành công", "Cập nhật vai trò thành công");
      loadUsers();
    } catch (error) {
      Alert.alert("Lỗi", "Không thể cập nhật vai trò");
    } finally {
      setLoading(false);
    }
  };

  const handleSavePassword = async (userId: number, newPassword: string) => {
    if (!newPassword.trim() || newPassword.length < 3) {
      Alert.alert("Lỗi", "Mật khẩu phải có ít nhất 3 ký tự");
      return;
    }
    try {
      setLoading(true);
      const user = users.find((u) => u.id === userId);
      if (!user) {
        Alert.alert("Lỗi", "Không tìm thấy người dùng");
        return;
      }
      await updateUser({ ...user, password: newPassword.trim() });
      Alert.alert("Thành công", "Cập nhật mật khẩu thành công");
      setEditingPassword(null);
      loadUsers();
    } catch (error) {
      Alert.alert("Lỗi", "Không thể cập nhật mật khẩu");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = (user: User) => {
    if (user.id === 1 || user.role === "admin") {
      Alert.alert("Thông báo", "Không thể xóa tài khoản quản trị mặc định.");
      return;
    }
    Alert.alert(
      "Xác nhận",
      `Bạn muốn xóa người dùng ${user.username}?`,
      [
        { text: "Hủy" },
        {
          text: "Xóa",
          style: "destructive",
          onPress: async () => {
            try {
              setLoading(true);
              await deleteUser(user.id);
              Alert.alert("Thành công", "Đã xóa người dùng");
              loadUsers();
            } catch (error) {
              Alert.alert("Lỗi", "Không thể xóa người dùng");
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const renderItem = ({ item }: { item: User }) => {
    const isEditingPassword = editingPassword?.userId === item.id;
    return (
      <View style={styles.userCard}>
        <View style={{ flex: 1 }}>
          <Text style={styles.username}>{item.username}</Text>
          <Text style={styles.userId}>ID: {item.id}</Text>
          {isEditingPassword ? (
            <View style={styles.passwordEditContainer}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Nhập mật khẩu mới..."
                value={editingPassword.password}
                onChangeText={(text) =>
                  setEditingPassword({ userId: item.id, password: text })
                }
                secureTextEntry
                autoFocus
              />
              <View style={styles.passwordActionRow}>
                <TouchableOpacity
                  style={styles.passwordSaveBtn}
                  onPress={() => handleSavePassword(item.id, editingPassword.password)}
                >
                  <Text style={styles.passwordActionText}>Lưu</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.passwordCancelBtn}
                  onPress={() => setEditingPassword(null)}
                >
                  <Text style={styles.passwordActionText}>Hủy</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <View style={styles.passwordDisplayContainer}>
              <View style={styles.passwordInfoContainer}>
                <Text style={styles.passwordLabel}>Mật khẩu:</Text>
                <Text style={styles.passwordValue}>{item.password}</Text>
              </View>
              <TouchableOpacity
                style={styles.editPasswordBtn}
                onPress={() => setEditingPassword({ userId: item.id, password: "" })}
              >
                <Text style={styles.editPasswordText}>✏️ Đổi mật khẩu</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
        <TouchableOpacity
          style={[
            styles.roleChip,
            item.role === "admin" ? styles.roleAdmin : styles.roleUser,
          ]}
          onPress={() => toggleRole(item.id)}
        >
          <Text style={styles.roleText}>
            Vai trò: {item.role === "admin" ? "Admin" : "User"}
          </Text>
          <Text style={styles.roleHint}>(chạm để đổi)</Text>
        </TouchableOpacity>

        <View style={styles.actionCol}>
          <TouchableOpacity
            style={styles.saveBtn}
            onPress={() => handleSaveRole(item)}
          >
            <Text style={styles.actionText}>Lưu</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.deleteBtn}
            onPress={() => handleDeleteUser(item)}
          >
            <Text style={styles.actionText}>Xóa</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.screen}>
      <Header />
      <View style={styles.container}>
        <Text style={styles.title}>Quản lý người dùng</Text>
        <Text style={styles.subtitle}>
          Chạm vào vai trò để chuyển giữa User/Admin, sau đó bấm "Lưu".
        </Text>

        <TextInput
          style={styles.searchInput}
          placeholder="🔍 Tìm kiếm người dùng (username, ID, role)..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />

        {loading && (
          <ActivityIndicator style={{ marginVertical: 8 }} color="#6200ea" />
        )}

        <FlatList
          data={filteredUsers}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 40 }}
          ListEmptyComponent={
            <Text style={{ textAlign: "center", marginTop: 20 }}>
              {searchQuery.trim() ? "Không tìm thấy người dùng nào." : "Chưa có người dùng nào."}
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
    color: "#333",
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
    marginBottom: 16,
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
  userCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  username: {
    fontSize: 16,
    fontWeight: "600",
    color: "#222",
  },
  userId: {
    fontSize: 12,
    color: "#888",
  },
  roleChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: "center",
    marginHorizontal: 8,
  },
  roleAdmin: {
    backgroundColor: "#fdecea",
  },
  roleUser: {
    backgroundColor: "#e7f4ff",
  },
  roleText: {
    fontWeight: "700",
    color: "#333",
  },
  roleHint: {
    fontSize: 11,
    color: "#555",
  },
  actionCol: {
    gap: 8,
  },
  saveBtn: {
    backgroundColor: "#4caf50",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  deleteBtn: {
    backgroundColor: "#f44336",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  actionText: {
    color: "#fff",
    fontWeight: "bold",
  },
  passwordDisplayContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    gap: 8,
  },
  passwordInfoContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  passwordLabel: {
    fontSize: 12,
    color: "#666",
    fontWeight: "500",
  },
  passwordValue: {
    fontSize: 12,
    color: "#1976d2",
    fontWeight: "600",
    fontFamily: "monospace",
  },
  editPasswordBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: "#e3f2fd",
  },
  editPasswordText: {
    fontSize: 11,
    color: "#1976d2",
    fontWeight: "600",
  },
  passwordEditContainer: {
    marginTop: 8,
    gap: 8,
  },
  passwordInput: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    padding: 8,
    backgroundColor: "#fff",
    fontSize: 14,
  },
  passwordActionRow: {
    flexDirection: "row",
    gap: 8,
  },
  passwordSaveBtn: {
    flex: 1,
    backgroundColor: "#4caf50",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignItems: "center",
  },
  passwordCancelBtn: {
    flex: 1,
    backgroundColor: "#f44336",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignItems: "center",
  },
  passwordActionText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 12,
  },
});

export default UserManagement;

