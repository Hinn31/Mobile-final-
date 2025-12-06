import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { AdminStackParamList } from "../demo1/AdminStackParamList";
import Header from "./Header";

type Props = NativeStackScreenProps<AdminStackParamList, "AdminDashboard">;

const AdminDashboard = ({ navigation }: Props) => {
  
  const navigateTo = (screenName: string) => {
    (navigation as any).navigate(screenName);
  };

  return (
    <View style={styles.screen}>
      <Header />
      
      <View style={styles.body}>
  <Text style={styles.title}>Admin Dashboard</Text>

  <TouchableOpacity
    style={styles.button}
    onPress={() => navigateTo("UserManagement")} 
  >
    <Text style={styles.buttonText}>Quản Lý Users</Text>
  </TouchableOpacity>

  <TouchableOpacity
    style={styles.button}
    onPress={() => navigateTo("CategoryManagement")}
  >
    <Text style={styles.buttonText}>Quản Lý Loại Sản Phẩm</Text>
  </TouchableOpacity>

  <TouchableOpacity
    style={styles.button}
  
    onPress={() => navigateTo("ProductManagement")}
  >
    <Text style={styles.buttonText}>Quản Lý Sản Phẩm</Text>
  </TouchableOpacity>

  <TouchableOpacity
    style={styles.button}
  
    onPress={() => navigateTo("OrderManagement")}
  >
    <Text style={styles.buttonText}>Quản Lý Đơn Hàng</Text>
  </TouchableOpacity>
</View>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.footerBtn} onPress={() => navigateTo("MainTabs")}>
          <Text style={styles.footerIcon}>🏠</Text>
          <Text style={styles.footerText}>User Home</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.footerBtnActive} disabled>
          <Text style={styles.footerIconActive}>⚙️</Text>
          <Text style={styles.footerTextActive}>Admin</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.footerBtn} onPress={() => navigateTo("LoginSqlite")}>
          <Text style={styles.footerIcon}>🔐</Text>
          <Text style={styles.footerText}>Login</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.footerBtn} onPress={() => navigateTo("SignupSqlite")}>
          <Text style={styles.footerIcon}>📝</Text>
          <Text style={styles.footerText}>Signup</Text>
        </TouchableOpacity>
      </View>
    </View> 
  );
};

const styles = StyleSheet.create({
  screen: { 
    flex: 1, 
    backgroundColor: "#f5f5f5" 
    
  },
  body: {
    flex: 1, 
    alignItems: "center",
    paddingTop: 40,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 30,
    color: "#555",
  },
  button: {
    width: 250,
    paddingVertical: 14,
    backgroundColor: "#6500FF",
    borderRadius: 10,
    marginBottom: 15,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },

  footer: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 10,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#ddd",
    elevation: 10,
  },
  footerBtn: {
    alignItems: "center",
    padding: 5,
  },
  footerBtnActive: {
    alignItems: "center",
    padding: 5,
    borderBottomWidth: 2,
    borderBottomColor: "#6500FF",
  },
  footerIcon: {
    fontSize: 20,
    marginBottom: 2,
    color: "#888",
  },
  footerIconActive: {
    fontSize: 20,
    marginBottom: 2,
    color: "#6500FF",
  },
  footerText: {
    fontSize: 10,
    color: "#888",
  },
  footerTextActive: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#6500FF",
  },
});

export default AdminDashboard;