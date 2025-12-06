//AppNavigator3.tsx
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer } from '@react-navigation/native';
import AppTabs from './Apptabs';


import { HomeStackParamList } from './types';
const Stack = createNativeStackNavigator<HomeStackParamList>(); // ✅ Thêm kiểu dữ liệu

const AppNavigator3 = () => {
  return (
    // <NavigationContainer>
     
      <AppTabs/>
  );
};

export default AppNavigator3;