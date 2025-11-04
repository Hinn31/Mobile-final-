import React from 'react';
import { StyleSheet, Text, View, Image, ImageSourcePropType, TouchableOpacity } from 'react-native';

// ✅ Định nghĩa kiểu dữ liệu sản phẩm
type Product = {
  name: string;
  price: number;
  image: ImageSourcePropType;
};

// ✅ Component con hiển thị 1 sản phẩm (dùng props)
const Card = ({ name, price, image }: Product) => {
  return (
    <View style={styles.card}>
      <Image source={image} style={styles.image} />
      <Text style={styles.name}>{name}</Text>
      <Text style={styles.price}>{price}đ</Text>
      <TouchableOpacity style={styles.button}>
        <Text style={styles.buttonText}>Mua Ngay</Text>
      </TouchableOpacity>
    </View>
  );
};

// ✅ Component chính hiển thị danh sách sản phẩm
const Sanpham23pnv2b = () => {
  return (
    <View style={styles.productList}>
      <Card name="Áo Doraemon" price={120000} image={require('../assets/images/Domon/Doraemon1.png')} />
      <Card name="Giày Doraemon" price={250000} image={require('../assets/images/Domon/Doraemon1.png')} />
      <Card name="Quần Doraemon" price={150000} image={require('../assets/images/Domon/Doraemon1.png')} />
      <Card name="Mũ Doraemon" price={80000} image={require('../assets/images/Domon/Doraemon1.png')} />
      <Card name="Túi Doraemon" price={200000} image={require('../assets/images/Domon/Doraemon1.png')} />
      <Card name="Balo Doraemon" price={180000} image={require('../assets/images/Domon/Doraemon1.png')} />
      <Card name="Váy Doraemon" price={300000} image={require('../assets/images/Domon/Doraemon1.png')} />
      <Card name="Dép Doraemon" price={90000} image={require('../assets/images/Domon/Doraemon1.png')} />
      <Card name="Áo khoác Doraemon" price={280000} image={require('../assets/images/Domon/Doraemon1.png')} />
      <Card name="Váy Doraemon" price={300000} image={require('../assets/images/Domon/Doraemon1.png')} />
      <Card name="Dép Doraemon" price={90000} image={require('../assets/images/Domon/Doraemon1.png')} />
      <Card name="Áo khoác Doraemon" price={280000} image={require('../assets/images/Domon/Doraemon1.png')} />
    </View>
  );
};

export default Sanpham23pnv2b;

// ✅ Style
const styles = StyleSheet.create({
  productList: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'center',
    paddingVertical: 20,
    backgroundColor: '#FDF6EC',
  },
  card: {
    width: '30%',
    height: 240,
    alignItems: 'center',
    backgroundColor: '#FFF8F0',
    borderWidth: 1,
    borderColor: '#E0CFE3',
    borderRadius: 15,
    paddingVertical: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  image: {
    width: 90,
    height: 100,
    resizeMode: 'contain',
    marginBottom: 8,
  },
  name: {
    color: '#FF8F8F',
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 3,
  },
  price: {
    color: '#CD2C58',
    fontSize: 14,
    marginBottom: 6,
  },
  button: {
    backgroundColor: '#B7A3E3',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 18,
  },
  buttonText: {
    color: '#FFF1CB',
    fontSize: 14,
    fontWeight: '600',
  },
});
