import React from "react";
import { Text, View, StyleSheet, Button, Alert } from "react-native";

// Định nghĩa kiểu cho props
type Props = {
  name: string;
  age: number;
};

const HelloWorldname = ({ name, age }: Props) => {
  const showAlert = () => {
    Alert.alert(`Hello ${name} - ${age} tuổi 🚀`);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.text}>
        Xin chào {name} 🚀
      </Text>
      <Button title="Hiển thị Hello" onPress={showAlert} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
  },
  text: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#e00f0f",
    marginBottom: 20,
  },
});

export default HelloWorldname;
