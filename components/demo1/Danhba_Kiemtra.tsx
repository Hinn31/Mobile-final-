import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Keyboard,
  TouchableWithoutFeedback,
  Alert,
} from "react-native";

type User = {
  id: string;
  name: string;
  phone: string;
};

const UsersManager = () => {
  const [contacts, setContacts] = useState<User[]>([
    { id: "1", name: "Nguyễn Văn A", phone: "0901234567" },
    { id: "2", name: "Trần Thị B", phone: "0912345678" },
  ]);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const handleAddOrUpdate = () => {
    if (!name.trim() || !phone.trim()) return;

    if (editingId !== null) {
      setContacts(
        contacts.map((contact) =>
          contact.id === editingId ? { ...contact, name, phone } : contact
        )
      );
      setEditingId(null);
    } else {
      const newUser = { id: Date.now().toString(), name, phone };
      setContacts([...contacts, newUser]);
    }

    setName("");
    setPhone("");
    Keyboard.dismiss();
  };

  const handleEdit = (user: User) => {
    setName(user.name);
    setPhone(user.phone);
    setEditingId(user.id);
  };

  const handleDelete = (id: string) => {
    Alert.alert(
      "Xác nhận",
      "Bạn có chắc chắn muốn xóa liên hệ này không?",
      [
        { text: "Hủy", style: "cancel" },
        {
          text: "Xóa",
          style: "destructive",
          onPress: () =>
            setContacts(contacts.filter((contact) => contact.id !== id)),
        },
      ]
    );
  };

  const filteredContacts = contacts.filter((contact) =>
    contact.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={styles.container}>
        <Text style={styles.title}>DANH BẠ</Text>

        <TextInput
          style={styles.input}
          placeholder="Tên"
          value={name}
          onChangeText={setName}
          placeholderTextColor="#aaa"
        />

        <TextInput
          style={styles.input}
          placeholder="Số điện thoại"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          placeholderTextColor="#aaa"
        />

        <TouchableOpacity style={styles.addBtn} onPress={handleAddOrUpdate}>
          <Text style={styles.addText}>
            {editingId !== null ? "LƯU" : "THÊM"}
          </Text>
        </TouchableOpacity>
        <TextInput
          style={styles.input}
          placeholder="Tìm kiếm..."
          value={searchInput}
          onChangeText={setSearchInput}
          placeholderTextColor="#aaa"
          returnKeyType="search"
          onSubmitEditing={() => setSearchQuery(searchInput)}
        />

        <FlatList
          data={filteredContacts}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.contactItem}>
              <View style={styles.contactInfo}>
                <Text style={styles.chatIcon}>💬</Text>
                <View>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.phone}>{item.phone}</Text>
                </View>
              </View>
              <View style={styles.actions}>
                <TouchableOpacity onPress={() => handleEdit(item)}>
                  <Text style={styles.icon}>✏️</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleDelete(item.id)}>
                  <Text style={styles.icon}>🗑️</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      </View>
    </TouchableWithoutFeedback>
  );
};

const COLORS = {
  primary: "#D81B60",
  primaryLight: "#F48FB1",
  white: "#FFFFFF",
  background: "#f7f7f7",
  textDark: "#333",
  textLight: "#777",
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: COLORS.background,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
    color: COLORS.primary,
  },
  input: {
    backgroundColor: COLORS.white,
    borderRadius: 15,
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: COLORS.primaryLight,
    marginBottom: 12,
    fontSize: 16,
    color: COLORS.textDark,
  },
  addBtn: {
    backgroundColor: COLORS.primary,
    padding: 15,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 15,
  },
  addText: {
    color: COLORS.white,
    fontWeight: "bold",
    fontSize: 16,
  },
  contactItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: COLORS.white,
    padding: 15,
    borderRadius: 20,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  contactInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  chatIcon: {
    fontSize: 24,
    marginRight: 10,
  },
  name: {
    fontWeight: "bold",
    fontSize: 17,
    color: COLORS.textDark,
  },
  phone: {
    fontSize: 14,
    color: COLORS.textLight,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
  },
  icon: {
    fontSize: 24,
    marginLeft: 15,
  },
});

export default UsersManager;
