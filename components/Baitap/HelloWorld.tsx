import React from "react";
import { Text, View, StyleSheet } from "react-native";

const HelloWorld = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Hello world🚀</Text>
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
    color: "#e00f0fff",
  },
});

export default HelloWorld;
// viết chuong trinh nhập hello tên tuooir của mình hển thị chính giữa màn hình và 1 nut nhấn sẽ hiện thị alert Hello tên mình (name là props) 