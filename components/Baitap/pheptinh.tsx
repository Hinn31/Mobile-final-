import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';

type Operation = {
  label: string;
  value: string;
};

const Calculator3 = () => {
  const [a, setA] = useState<string>('');
  const [b, setB] = useState<string>('');
  const [operation, setOperation] = useState<string | null>(null);
  const [result, setResult] = useState<string>('');

  const parseNumbers = () => {
    const numA = parseFloat(a);
    const numB = parseFloat(b);
    if (isNaN(numA) || isNaN(numB)) {
      setResult('Vui lòng nhập đúng số!');
      return null;
    }
    return { numA, numB };
  };

  const handleCalculate = () => {
    const values = parseNumbers();
    if (!values || !operation) return;

    const { numA, numB } = values;
    let output = '';

    switch (operation) {
      case 'add':
        output = `Tổng: ${numA + numB}`;
        break;
      case 'subtract':
        output = `Hiệu: ${numA - numB}`;
        break;
      case 'multiply':
        output = `Tích: ${numA * numB}`;
        break;
      case 'divide':
        output = numB === 0 ? 'Không thể chia cho 0' : `Thương: ${numA / numB}`;
        break;
      case 'compare':
        output =
          numA > numB
            ? `Số lớn hơn là: ${numA}`
            : numA < numB
            ? `Số lớn hơn là: ${numB}`
            : 'Hai số bằng nhau';
        break;
      default:
        output = 'Phép toán không hợp lệ';
    }

    setResult(output);
  };

  // 🔹 Danh sách phép toán
  const operations: Operation[] = [
    { label: 'Cộng', value: 'add' },
    { label: 'Trừ', value: 'subtract' },
    { label: 'Nhân', value: 'multiply' },
    { label: 'Chia', value: 'divide' },
    { label: 'So sánh', value: 'compare' },
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Máy tính với Radio Buttons</Text>

      <TextInput
        style={styles.input}
        placeholder="Nhập số a"
        keyboardType="numeric"
        value={a}
        onChangeText={setA}
      />
      <TextInput
        style={styles.input}
        placeholder="Nhập số b"
        keyboardType="numeric"
        value={b}
        onChangeText={setB}
      />

      <Text style={styles.label}>Chọn phép toán:</Text>
      <View style={styles.radioGroup}>
        {operations.map((op: Operation) => (
          <TouchableOpacity
            key={op.value}
            style={styles.radioItem}
            onPress={() => setOperation(op.value)}
          >
            <View style={styles.radioCircle}>
              {operation === op.value && <View style={styles.radioDot} />}
            </View>
            <Text style={styles.radioLabel}>{op.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.calcButton} onPress={handleCalculate}>
        <Text style={styles.calcButtonText}>Tính</Text>
      </TouchableOpacity>

      <Text style={styles.result}>{result}</Text>
    </View>
  );
};

export default Calculator3;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    backgroundColor: '#121212',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
    color: '#E0E0E0',
  },
  input: {
    backgroundColor: '#1E1E1E',
    color: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#333333',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginVertical: 10,
    fontSize: 18,
  },
  label: {
    marginTop: 20,
    marginBottom: 10,
    fontSize: 18,
    fontWeight: '600',
    color: '#A0A0A0',
  },
  radioGroup: {
    marginTop: 10,
  },
  radioItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  radioCircle: {
    height: 24,
    width: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#4CAF50',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  radioDot: {
    height: 12,
    width: 12,
    borderRadius: 6,
    backgroundColor: '#4CAF50',
  },
  radioLabel: {
    fontSize: 17,
    color: '#E0E0E0',
  },
  calcButton: {
    marginTop: 30,
    backgroundColor: '#4CAF50',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 5,
  },
  calcButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  result: {
    fontSize: 22,
    marginTop: 30,
    color: '#4CAF50',
    textAlign: 'center',
    fontWeight: 'bold',
  },
});

