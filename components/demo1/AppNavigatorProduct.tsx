// FILE: components/demo1/AppNavigatorProduct.tsx
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LoginSqlite from './LoginSqlite';
import SignupSqlite from './SignupSqlite';
import AdminDashboard from './AdminDashboard';
import AppTabs from '../demo1/Apptabs';
import type { BottomTabParamList } from '../demo1/Apptabs';
import UserManagement from './UserManagement';
import CategoryManagement from './CategoryManagement';
import ProductManagement from './ProductManagement';
import OrderManagement from './OrderManagement';
import UserProfileScreen from './UserProfileScreen';



export type RootStackParamList = {
  LoginSqlite: undefined;
  SignupSqlite: undefined;
  MainTabs: { screen?: keyof BottomTabParamList } | undefined;
  AdminDashboard: undefined;
  UserManagement: undefined;
  CategoryManagement: undefined;
  ProductManagement: undefined;
  OrderManagement: undefined;
  UserProfile: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigatorProduct() {
  return (
    <Stack.Navigator initialRouteName="LoginSqlite" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="LoginSqlite" component={LoginSqlite} />
      <Stack.Screen name="SignupSqlite" component={SignupSqlite} />
      <Stack.Screen name="MainTabs" component={AppTabs} />
      <Stack.Screen name="UserManagement" component={UserManagement} />
      <Stack.Screen name="CategoryManagement" component={CategoryManagement} />
      <Stack.Screen name="ProductManagement" component={ProductManagement} />
      <Stack.Screen
        name="OrderManagement"
        component={OrderManagement}
        options={{ headerShown: true, title: "Quản lý đơn hàng" }}
      />


      <Stack.Screen 
        name="AdminDashboard" 
        component={AdminDashboard} 
        options={{ headerShown: true, title: 'Quản trị' }} 
      />
      <Stack.Screen
        name="UserProfile"
        component={UserProfileScreen}
        options={{ headerShown: true, title: "Tài khoản của tôi" }}
      />
    </Stack.Navigator>
    
  );
}