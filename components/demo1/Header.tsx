// demo1/Header.tsx
import React, { useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CommonActions, useFocusEffect, useNavigation } from '@react-navigation/native';
import type { RootStackParamList } from './AppNavigatorProduct';

export default function Header() {
  const navigation = useNavigation();
  const [user, setUser] = React.useState<any>(null);

  useFocusEffect(
    useCallback(() => {
      const loadUser = async () => {
        const loggedInUser = await AsyncStorage.getItem('loggedInUser');
        setUser(loggedInUser ? JSON.parse(loggedInUser) : null);
      };
      loadUser();
    }, [])
  );

  const navigateToLogin = () => {
    const loginRoute = 'LoginSqlite' as keyof RootStackParamList;
    let parentNav: any = navigation;
    while (parentNav?.getParent?.()) {
      parentNav = parentNav.getParent();
    }
    const targetNav = parentNav ?? navigation;
    targetNav.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: loginRoute }],
      })
    );
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem('loggedInUser');
    setUser(null);
    navigateToLogin();
  };

  const handleOpenProfile = () => {
    // Điều hướng lên stack gốc để mở màn UserProfile
    let parentNav: any = navigation;
    while (parentNav?.getParent?.()) {
      parentNav = parentNav.getParent();
    }
    const targetNav = parentNav ?? navigation;
    targetNav.navigate('UserProfile' as never);
  };

  if (!user) return null;

  return (
    <View style={styles.header}>
      <TouchableOpacity onPress={handleOpenProfile}>
        <Text style={styles.text}>Xin chào, {user.username} ({user.role})</Text>
        <Text style={styles.subText}>Nhấn để sửa thông tin</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={handleLogout} style={styles.btn}>
        <Text style={styles.btnText}>Đăng xuất</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#6200ea',
  },
  text: { color: '#fff', fontSize: 16 },
  subText: { color: '#eee', fontSize: 11 },
  btn: { backgroundColor: '#d32f2f', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 6 },
  btnText: { color: '#fff', fontWeight: 'bold' },
});