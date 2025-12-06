// AppTabs.tsx
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react';
import { Text } from 'react-native';
import AdminStackScreen from '../demo1/AdminStackScreen';
import HomeStackScreen from '../demo1/HomeStackScreen';
import LoginSqlite from './LoginSqlite';
import SignupSqlite from './SignupSqlite';

export type BottomTabParamList = {
  HomeTab: undefined;
  AdminTab: undefined;
  SignupSqlite: undefined;
  LoginSqlite: undefined;
};

const Tab = createBottomTabNavigator<BottomTabParamList>();

const AppTabs = () => {
  return (
    <Tab.Navigator 
      screenOptions={{ 
        headerShown: false,
        tabBarActiveTintColor: '#6200ea',
        tabBarInactiveTintColor: '#666',
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopWidth: 1,
          borderTopColor: '#e0e0e0',
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeStackScreen}
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => (
            <Text style={{ fontSize: 18, color, fontWeight: 'bold' }}>🏠</Text>
          ),
        }}
      />
      <Tab.Screen
        name="AdminTab"
        component={AdminStackScreen}
        options={{
          title: 'Admin',
          tabBarIcon: ({ color, size }) => (
            <Text style={{ fontSize: 18, color, fontWeight: 'bold' }}>👨‍💼</Text>
          ),
        }}
      />
      <Tab.Screen
        name="SignupSqlite"
        component={SignupSqlite}
        options={{
          title: 'Sign up',
          tabBarIcon: ({ color, size }) => (
            <Text style={{ fontSize: 18, color, fontWeight: 'bold' }}>📝</Text>
          ),
        }}
      />
      <Tab.Screen
        name="LoginSqlite"
        component={LoginSqlite}
        options={{
          title: 'Login',
          tabBarIcon: ({ color, size }) => (
            <Text style={{ fontSize: 18, color, fontWeight: 'bold' }}>🔐</Text>
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export default AppTabs;