// demo1/HomeStackScreen.tsx
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import HomeScreen from './HomeScreen';
import type { HomeStackParamList } from './HomeStackParamList';
import ProductDetailScreen from './ProductDetailScreen';
import ProductsByCategoryScreen from './ProductsByCategoryScreen';
import CategoriesScreen from '../demo1/CategoriesScreen';
import CartScreen from './CartScreen';
import OrderTrackingScreen from './OrderTrackingScreen';

const Stack = createNativeStackNavigator<HomeStackParamList>();

export default function HomeStackScreen() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Home" component={HomeScreen} />
      
      {/* 2. ĐĂNG KÝ MÀN HÌNH CATEGORIES VÀO ĐÂY */}
      <Stack.Screen 
        name="Categories" 
        component={CategoriesScreen} 
        options={{ title: 'Danh mục', headerShown: true }} 
      />

      <Stack.Screen name="ProductDetail" component={ProductDetailScreen} />
      <Stack.Screen name="ProductsByCategory" component={ProductsByCategoryScreen} />
      <Stack.Screen
        name="Cart"
        component={CartScreen}
        options={{ title: 'Giỏ hàng', headerShown: true }}
      />
      <Stack.Screen
        name="Orders"
        component={OrderTrackingScreen}
        options={{ title: 'Đơn hàng', headerShown: true }}
      />
    </Stack.Navigator>
  );
}