import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from "react-native";

export default function App() {
  const [height, setHeight] = useState(""); 
  const [weight, setWeight] = useState(""); 
  const [bmi, setBmi] = useState<number | null>(null); 
  const [category, setCategory] = useState(""); 
  const [color, setColor] = useState("#000"); 
  const [idealWeight, setIdealWeight] = useState<number | null>(null);
  const [advice, setAdvice] = useState("");

  const calculateBMI = () => {
    const h = parseFloat(height);
    const w = parseFloat(weight);

    if (isNaN(h) || isNaN(w) || h <= 0 || w <= 0) {
      Alert.alert("Lỗi", "Vui lòng nhập chiều cao và cân nặng hợp lệ");
      return;
    }

    const bmiValue = w / (h * h);
    const roundedBMI = Math.round(bmiValue * 10) / 10;
    setBmi(roundedBMI);

    const ideal = Math.round(22.5 * h * h * 10) / 10;
    setIdealWeight(ideal);

    if (bmiValue < 18.5) {
      setCategory("Underweight");
      setColor("#3498db");
      setAdvice("Bạn nên tăng cân: ăn đủ chất, tập luyện nhẹ.");
    } else if (bmiValue < 25) {
      setCategory("Normal weight");
      setColor("#2ecc71");
      setAdvice("Duy trì cân nặng hiện tại và luyện tập đều đặn.");
    } else if (bmiValue < 30) {
      setCategory("Overweight");
      setColor("#e67e22");
      setAdvice("Bạn nên giảm cân: ăn ít đồ ngọt, tăng vận động.");
    } else {
      setCategory("Obese");
      setColor("#e74c3c");
      setAdvice("Bạn nên giảm cân nghiêm túc, tham khảo chuyên gia.");
    }
  };

  const resetFields = () => {
    setHeight("");
    setWeight("");
    setBmi(null);
    setCategory("");
    setColor("#000");
    setIdealWeight(null);
    setAdvice("");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>BMI Calculator</Text>

      <TextInput
        style={styles.input}
        placeholder="Nhập chiều cao (m)"
        keyboardType="numeric"
        value={height}
        onChangeText={setHeight}
      />

      <TextInput
        style={styles.input}
        placeholder="Nhập cân nặng (kg)"
        keyboardType="numeric"
        value={weight}
        onChangeText={setWeight}
      />

      <TouchableOpacity style={styles.button} onPress={calculateBMI}>
        <Text style={styles.buttonText}>Calculate</Text>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.button, styles.resetButton]} onPress={resetFields}>
        <Text style={styles.buttonText}>Reset</Text>
      </TouchableOpacity>

      {bmi !== null && (
        <View style={styles.resultContainer}>
          <Text style={[styles.resultText, { color }]}>BMI: {bmi}</Text>
          <Text style={[styles.resultText, { color }]}>Category: {category}</Text>
          <Text style={styles.resultText}>
            Cân nặng lý tưởng: {idealWeight} kg
          </Text>
          <Text style={styles.resultText}>{advice}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
    backgroundColor: "#f5f5f5",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 30,
    textAlign: "center",
  },
  input: {
    height: 50,
    borderColor: "#ccc",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 15,
    marginVertical: 10,
    backgroundColor: "#fff",
  },
  button: {
    backgroundColor: "#3498db",
    padding: 15,
    borderRadius: 10,
    marginVertical: 10,
  },
  resetButton: {
    backgroundColor: "#95a5a6",
  },
  buttonText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
    fontSize: 18,
  },
  resultContainer: {
    marginTop: 30,
    alignItems: "center",
  },
  resultText: {
    fontSize: 20,
    fontWeight: "bold",
    marginVertical: 2,
    textAlign: "center",
  },
});
