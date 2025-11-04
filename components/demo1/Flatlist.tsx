import React from 'react';
import { StyleSheet, View, Text, Image, TouchableOpacity, FlatList, ImageSourcePropType } from 'react-native';
type Product = {
  id: string;
  name: string;
  price: number;
  image: ImageSourcePropType;
};
const ProductCard = ({ name, price, image }: Omit<Product, 'id'>) => {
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


const products: Product[] = [
  { id: '1', name: 'Áo', price: 120000, image: require("../assets/images/Domon/Doraemon1.png") },
  { id: '2', name: 'Giày', price: 250000, image: require("../assets/images/Domon/Doraemon1.png") },
  { id: '3', name: 'Quần', price: 150000, image: require("../assets/images/Domon/Doraemon1.png") },
  { id: '4', name: 'Mũ', price: 80000, image: require("../assets/images/Domon/Doraemon1.png") },
  { id: '5', name: 'Túi', price: 200000, image: require("../assets/images/Domon/Doraemon1.png") },
  { id: '6', name: 'Váy', price: 180000, image: require("../assets/images/Domon/Doraemon1.png") },
  { id: '7', name: 'Khăn', price: 50000, image: require("../assets/images/Domon/Doraemon1.png") },
  { id: '8', name: 'Áo khoác', price: 300000, image: require("../assets/images/Domon/Doraemon1.png") },
  { id: '9', name: 'Dé', price: 90000, image: require("../assets/images/Domon/Doraemon1.png") },
];


const Sanpham23pnv1b = () => {
  return (
    <FlatList
      data={products}
      renderItem={({ item }) => <ProductCard {...item} />}
      keyExtractor={(item) => item.id}
      numColumns={3}
      columnWrapperStyle={styles.row}
      contentContainerStyle={styles.container}
    />
  );
};


export default Sanpham23pnv1b;


const styles = StyleSheet.create({
  container: {
    padding: 30,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  card: {
    height: 300,
    flexBasis: '30%',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    borderWidth: 1,
    borderRadius: 15,
    paddingVertical: 10,
    marginBottom: 10,
    backgroundColor: '#FFF8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  image: {
    width: 110,
    height: 110,
    resizeMode: 'contain', 
    marginBottom: 10,
  },
  name: {
    color: '#FF8F8F',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 5,
  },
  price: {
    color: '#CD2C58',
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 8,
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
    textAlign: 'center',
    fontWeight: '600',
  },
});
