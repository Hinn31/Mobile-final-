
import { Product } from '../../Database/database';

export type HomeStackParamList = {
  Home: undefined;
  ProductDetail: { product: Product };          
  ProductsByCategory: {
    categoryId: number;
    categoryName?: string;
  };
  Categories: undefined;
  Cart: undefined;
  Orders: undefined;
};