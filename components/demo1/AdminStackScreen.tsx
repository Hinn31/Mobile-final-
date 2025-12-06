import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";
import AdminDashboard from "../demo1/AdminDashboard";
import { AdminStackParamList } from "../demo1/AdminStackParamList";
import CategoryManagement from "../demo1/CategoryManagement";
import OrderManagement from "../demo1/OrderManagement";
import ProductManagement from "../demo1/ProductManagement";
import UserManagement from "../demo1/UserManagement";

const Stack = createNativeStackNavigator<AdminStackParamList>();

export default function AdminStackScreen() {
  return (
    <Stack.Navigator
      initialRouteName="AdminDashboard"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="AdminDashboard" component={AdminDashboard} />
      <Stack.Screen name="UserManagement" component={UserManagement} />
      <Stack.Screen
        name="CategoryManagement"
        component={CategoryManagement}
      />
      <Stack.Screen name="ProductManagement" component={ProductManagement} />
      <Stack.Screen name="OrderManagement" component={OrderManagement} />
    </Stack.Navigator>
  );
}

