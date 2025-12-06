import AsyncStorage from "@react-native-async-storage/async-storage";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useEffect, useState } from "react";
import {
  Alert,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { getUserById, updateUser, User } from "../../Database/database";
import type { RootStackParamList } from "./AppNavigatorProduct";
import Header from "./Header";

type Props = NativeStackScreenProps<RootStackParamList, "UserProfile">;

const UserProfileScreen = ({ navigation }: Props) => {
  const [user, setUser] = useState<User | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      const stored = await AsyncStorage.getItem("loggedInUser");
      if (!stored) {
        Alert.alert("Thông báo", "Vui lòng đăng nhập lại.");
        navigation.goBack();
        return;
      }
      const parsed = JSON.parse(stored);
      const dbUser = await getUserById(parsed.id);
      if (!dbUser) {
        Alert.alert("Lỗi", "Không tìm thấy thông tin người dùng.");
        navigation.goBack();
        return;
      }
      setUser(dbUser);
      setUsername(dbUser.username);
      setPassword(dbUser.password);
    };
    load();
  }, [navigation]);

  const handleSave = async () => {
    if (!user) return;
    if (!username.trim() || !password.trim()) {
      Alert.alert("Thông báo", "Tên đăng nhập và mật khẩu không được để trống.");
      return;
    }
    try {
      setLoading(true);
      const updated: User = {
        ...user,
        username: username.trim(),
        password: password.trim(),
      };
      await updateUser(updated);
      await AsyncStorage.setItem(
        "loggedInUser",
        JSON.stringify({
          id: updated.id,
          username: updated.username,
          role: updated.role,
        })
      );
      Alert.alert("Thành công", "Đã cập nhật thông tin tài khoản.");
      navigation.goBack();
    } catch (error) {
      Alert.alert("Lỗi", "Không thể cập nhật thông tin.");
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <Header />
        <View style={styles.body}>
          <Text>Đang tải thông tin...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header />
      <View style={styles.body}>
        <Text style={styles.title}>Thông tin tài khoản</Text>
        <Text style={styles.label}>Tên đăng nhập</Text>
        <TextInput
          style={styles.input}
          value={username}
          onChangeText={setUsername}
          placeholder="Tên đăng nhập"
        />
        <Text style={styles.label}>Mật khẩu</Text>
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          placeholder="Mật khẩu"
          secureTextEntry
        />
        <TouchableOpacity
          style={[styles.button, loading && { opacity: 0.7 }]}
          onPress={handleSave}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? "Đang lưu..." : "Lưu thay đổi"}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5" },
  body: { flex: 1, padding: 16 },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 20,
  },
  label: { fontSize: 14, color: "#555", marginBottom: 4, marginTop: 10 },
  input: {
    backgroundColor: "#fff",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  button: {
    marginTop: 24,
    backgroundColor: "#6200ea",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
});

export default UserProfileScreen;





