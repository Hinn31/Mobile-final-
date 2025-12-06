import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
// ✅ Import initDatabase
import { getUserByCredentials, initDatabase } from '../../Database/database';
import type { RootStackParamList } from './AppNavigatorProduct';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const LoginSqlite = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isDbReady, setIsDbReady] = useState(false); // ✅ State chờ DB
  const navigation = useNavigation<NavigationProp>();

  // ✅ Khởi tạo Database ngay khi mở App
  useEffect(() => {
    const prepareDb = async () => {
      await initDatabase();
      setIsDbReady(true); // Đánh dấu đã xong
    };
    prepareDb();
  }, []);

  const handleLogin = async () => {
    if (!username.trim() || !password) {
      Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ thông tin');
      return;
    }

    const user = await getUserByCredentials(username.trim(), password);
    if (!user) {
      Alert.alert('Thất bại', 'Sai tên đăng nhập hoặc mật khẩu');
      return;
    }

    await AsyncStorage.setItem('loggedInUser', JSON.stringify(user));

    Alert.alert('Thành công', `Xin chào ${user.username}!`, [
      {
        text: 'OK',
        onPress: () => {
          // ✅ Admin điều hướng đến AdminDashboard, User điều hướng đến HomeTab
          if (user.role === 'admin') {
            navigation.replace('AdminDashboard');
          } else {
            navigation.replace('MainTabs', { screen: 'HomeTab' });
          }
        },
      },
    ]);
  };

  // ✅ Hiển thị màn hình Loading nếu DB chưa xong
  if (!isDbReady) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#6200ea" />
        <Text style={{ marginTop: 10 }}>Đang khởi tạo dữ liệu...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Đăng Nhập</Text>

      <TextInput
        style={styles.input}
        placeholder="Tên đăng nhập"
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
      />
      <TextInput
        style={styles.input}
        placeholder="Mật khẩu"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>Đăng Nhập</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('SignupSqlite')}>
        <Text style={styles.switchText}>Chưa có tài khoản? Đăng ký ngay</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#fff' },
  title: { fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginBottom: 40 },
  input: { borderWidth: 1, borderColor: '#ddd', padding: 15, borderRadius: 8, marginBottom: 15, fontSize: 16 },
  button: { backgroundColor: '#6200ea', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  switchText: { marginTop: 20, color: '#6200ea', textAlign: 'center' },
});

export default LoginSqlite;