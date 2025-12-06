export type AdminStackParamList = {
  AdminDashboard: undefined;
  UserManagement: undefined;
  CategoryManagement: undefined;
  ProductManagement: {
    categoryId?: number;
    categoryName?: string;
  };
  OrderManagement: undefined;
};

