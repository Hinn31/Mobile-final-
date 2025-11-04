import { StyleSheet, Text, View, TextInput, Button, Alert } from 'react-native';
import React, { useState } from 'react';

const HelloWorldage = () => {
  const [name, setName] = useState('');
  const [age, setAge] = useState('');

  const handlePress = () => {
    Alert.alert(`Hello ${name}, bạn ${age} tuổi 🎉`);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Xin chào! Nhập thông tin của bạn</Text>

      <TextInput
        style={styles.input}
        placeholder="Nhập tên..."
        value={name}
        onChangeText={(text) => setName(text)}
      />

      <TextInput
        style={styles.input}
        placeholder="Nhập tuổi..."
        value={age}
        onChangeText={(text) => setAge(text)}
        keyboardType="numeric"
      />

      <Button title="Hiển thị lời chào" onPress={handlePress} />
    </View>
  );
};

export default HelloWorldage;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center', 
    alignItems: 'center', 
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  input: {
    width: '80%',
    borderWidth: 1,
    borderColor: '#aaa',
    padding: 10,
    marginBottom: 15,
    borderRadius: 8,
    backgroundColor: '#fff',
  },
});
