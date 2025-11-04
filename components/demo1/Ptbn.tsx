import { StyleSheet, Text, View, TextInput, Button, Alert } from 'react-native';
import React, { useState } from 'react';

const GiaiPhuongTrinh = () => {
  const [a, setA] = useState('');
  const [b, setB] = useState('');

  const handlePress = () => {
    const numA = parseFloat(a);
    const numB = parseFloat(b);

    if (isNaN(numA) || isNaN(numB)) {
      Alert.alert('Lỗi', 'Vui lòng nhập số hợp lệ cho a và b!');
      return;
    }

   if (numA === 0 && numB === 0) {
      Alert.alert('Kết quả', 'Phương trình có vô số nghiệm.');
    } else if (numA === 0 && numB !== 0) {
      Alert.alert('Kết quả', 'Phương trình vô nghiệm.');
    } else {
      const x = -numB / numA;
      const xRounded = parseFloat(x.toFixed(2)); 
      Alert.alert('Kết quả', `Phương trình có nghiệm: x = ${xRounded}`);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Giải phương trình bậc nhất: ax + b = 0</Text>

      <TextInput
        style={styles.input}
        placeholder="Nhập a..."
        value={a}
        onChangeText={(text) => setA(text)}
        keyboardType="numeric"
      />

      <TextInput
        style={styles.input}
        placeholder="Nhập b..."
        value={b}
        onChangeText={(text) => setB(text)}
        keyboardType="numeric"
      />

      <Button title="Giải phương trình" onPress={handlePress} />
    </View>
  );
};

export default GiaiPhuongTrinh;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#eaf2f8',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#2c3e50',
  },
  input: {
    width: '80%',
    borderWidth: 1,
    borderColor: '#95a5a6',
    padding: 10,
    marginBottom: 15,
    borderRadius: 8,
    backgroundColor: '#fff',
  },
});
