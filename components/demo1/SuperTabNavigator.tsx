import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons'; 

import LoginSqlite from './LoginSqlite';
import SignupSqlite from './SignupSqlite';
import AdminStackScreen from './AdminStackScreen'; 
import AppTabs from './Apptabs'; 
export type SuperTabParamList = {
  UserHome: undefined;
  AdminHome: undefined;
  Login: undefined;
  Signup: undefined;
};

const Tab = createBottomTabNavigator<SuperTabParamList>();

const SuperTabNavigator = () => {
  return (
    <Tab.Navigator
      initialRouteName="UserHome"
      screenOptions={({ route }) => ({
        headerShown: false, 
        tabBarActiveTintColor: '#6200ea',
        tabBarInactiveTintColor: 'gray', 
        tabBarStyle: { height: 60, paddingBottom: 8 }, 
        
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'help';

          if (route.name === 'UserHome') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'AdminHome') {
            iconName = focused ? 'settings' : 'settings-outline';
          } else if (route.name === 'Login') {
            iconName = focused ? 'log-in' : 'log-in-outline';
          } else if (route.name === 'Signup') {
            iconName = focused ? 'person-add' : 'person-add-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen 
        name="UserHome" 
        component={AppTabs} 
        options={{ title: 'Mua sắm' }} 
      />

      <Tab.Screen 
        name="AdminHome" 
        component={AdminStackScreen} 
        options={{ title: 'Admin' }} 
      />

      <Tab.Screen 
        name="Login" 
        component={LoginSqlite} 
        options={{ 
          title: 'Đăng nhập',
          tabBarStyle: { display: 'none' } 
        }} 
      />

      <Tab.Screen 
        name="Signup" 
        component={SignupSqlite} 
        options={{ 
          title: 'Đăng ký',
          tabBarStyle: { display: 'none' } 
        }} 
      />
    </Tab.Navigator>
  );
};

export default SuperTabNavigator;