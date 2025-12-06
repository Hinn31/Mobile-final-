// SignupSqlite.tsx
import { CommonActions, useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { addUser } from '../../Database/database';

const SignupSqlite = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const navigation = useNavigation<any>();

  const handleSignup = async () => {
    if (!username || !password) {
      Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ thông tin');
      return;
    }

    const success = await addUser(username, password, 'user');
    if (success) {
      Alert.alert('Thành công', 'Đăng ký thành công!', [
        { 
          text: 'OK', 
          onPress: () => {
            // Try to navigate within current navigator first (works for tab navigator)
            try {
              navigation.navigate('LoginSqlite');
            } catch (e) {
              // If that fails, get root navigator and reset to LoginSqlite (for root stack)
              const rootNavigator = navigation.getParent();
              if (rootNavigator) {
                rootNavigator.dispatch(
                  CommonActions.reset({
                    index: 0,
                    routes: [{ name: 'LoginSqlite' }],
                  })
                );
              } else {
                // Fallback: try replace
                navigation.replace('LoginSqlite');
              }
            }
          }
        },
      ]);
    } else {
      Alert.alert(
        'Đăng ký thất bại',
        'Tên đăng nhập đã tồn tại hoặc có lỗi xảy ra. Vui lòng thử tên khác.'
      );
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Đăng Ký Tài Khoản</Text>

      <TextInput
        style={styles.input}
        placeholder="Tên đăng ký"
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

      <TouchableOpacity style={styles.button} onPress={handleSignup}>
        <Text style={styles.buttonText}>Đăng Ký</Text>
      </TouchableOpacity>

  <TouchableOpacity onPress={() => navigation.navigate("LoginSqlite")}>
        <Text style={styles.switchText}>Đã có tài khoản? Đăng nhập ngay</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center', backgroundColor: '#fff' },
  title: { fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginBottom: 40 },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    fontSize: 16,
  },
  button: {
    backgroundColor: '#6200ea',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  switchText: { marginTop: 20, color: '#6200ea', textAlign: 'center' },
});

export default SignupSqlite;