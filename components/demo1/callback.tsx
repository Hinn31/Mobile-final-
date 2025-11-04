import React, { useState } from "react";
import { View, Text, TextInput, StyleSheet } from "react-native";

const Callback = () => {
  const [ten, setTen] = useState("");
  const [tuoi, setTuoi] = useState("");

  const nhanTuCon = (field: string, value: string) => {
    if (field === "ten") setTen(value);
    if (field === "tuoi") setTuoi(value);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>👨 Component Cha</Text>

      <View style={styles.box}>
        <TextInput
          style={styles.input}
          placeholder="Nhập tên (Cha)..."
          value={ten}
          onChangeText={(value) => setTen(value)}
        />

        <TextInput
          style={styles.input}
          placeholder="Nhập tuổi (Cha)..."
          keyboardType="numeric"
          value={tuoi}
          onChangeText={(value) => setTuoi(value)}
        />
      </View>

      <Con tenCha={ten} tuoiCha={tuoi} guiLenCha={nhanTuCon} />

      <View style={styles.resultBox}>
        <Text style={styles.resultText}>📋 Kết quả:</Text>
        <Text style={styles.text}>Tên: {ten || "—"}</Text>
        <Text style={styles.text}>Tuổi: {tuoi || "—"}</Text>
      </View>
    </View>
  );
};

interface ConProps {
  tenCha: string;
  tuoiCha: string;
  guiLenCha: (field: string, value: string) => void;
}

const Con: React.FC<ConProps> = ({ tenCha, tuoiCha, guiLenCha }) => {
  const [ten, setTen] = useState(tenCha);
  const [tuoi, setTuoi] = useState(tuoiCha);

  React.useEffect(() => {
    setTen(tenCha);
    setTuoi(tuoiCha);
  }, [tenCha, tuoiCha]);

  const handleChangeTen = (value: string) => {
    setTen(value);
    guiLenCha("ten", value);
  };

  const handleChangeTuoi = (value: string) => {
    setTuoi(value);
    guiLenCha("tuoi", value);
  };

  return (
    <View style={styles.childBox}>
      <Text style={styles.subtitle}>👶 Component Con</Text>

      <TextInput
        style={styles.input}
        placeholder="Nhập tên (Con)..."
        value={ten}
        onChangeText={handleChangeTen}
      />

      <TextInput
        style={styles.input}
        placeholder="Nhập tuổi (Con)..."
        keyboardType="numeric"
        value={tuoi}
        onChangeText={handleChangeTuoi}
      />
    </View>
  );
};

export default Callback;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#e0f7fa", // xanh nhạt dịu mắt
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#00796b",
  },
  box: {
    width: "90%",
    backgroundColor: "#ffffff",
    borderRadius: 15,
    padding: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
    marginBottom: 15,
  },
  childBox: {
    width: "90%",
    backgroundColor: "#f1f8e9",
    borderRadius: 15,
    padding: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
    marginBottom: 15,
  },
  subtitle: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 10,
    color: "#33691e",
    textAlign: "center",
  },
  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#b0bec5",
    borderRadius: 10,
    padding: 10,
    backgroundColor: "#fff",
    marginVertical: 8,
    fontSize: 16,
  },
  resultBox: {
    backgroundColor: "#b2dfdb",
    width: "90%",
    borderRadius: 15,
    padding: 15,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  resultText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#004d40",
    marginBottom: 6,
  },
  text: {
    fontSize: 16,
    color: "#004d40",
  },
});
