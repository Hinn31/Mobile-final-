import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

export default function FlexboxGrid() {
  const colors = [
    '#F87171', // đỏ
    '#FACC15', // vàng
    '#4ADE80', // xanh lá
    '#60A5FA', // xanh dương
    '#818CF8', // chàm
    '#F472B6', // hồng
    '#FBBF24', // cam
    '#34D399', // xanh ngọc
    '#A78BFA', // tím
  ];

  return (
    <View style={styles.container}>
      {colors.map((color, index) => (
        <TouchableOpacity
          key={index}
          style={[styles.cell, { backgroundColor: color }]}
          onPress={() => console.log(`Bạn nhấn ô ${index + 1}`)}
        >
          <Text style={styles.text}>{index + 1}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',      
    flexWrap: 'wrap',          
    justifyContent: 'center', 
    alignItems: 'center',      
    padding: 10,
  },
  cell: {
    width: '30%',              
    aspectRatio: 1,            
    margin: 5,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,              
  },
  text: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 18,
  },
});
