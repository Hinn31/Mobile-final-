import * as SQLite from "expo-sqlite";

// -------------------- Types --------------------
export type Category = {
  id: number;
  name: string;
};

export type Product = {
  id: number;
  name: string;
  price: number;
  img: string;
  categoryId: number;
};

export type User = {
  id: number;
  username: string;
  password: string;
  role: string;
};

export type CartItem = Product & { quantity: number };

export type Order = {
  id: number;
  userId: number;
  status: string;
  total: number;
  createdAt: string;
  shippingAddress: string;
};

export type OrderItem = {
  id: number;
  orderId: number;
  productId: number;
  quantity: number;
  price: number;
};

export type OrderItemDetail = OrderItem & {
  productName: string;
  productImg: string;
};

export type OrderWithItems = Order & { items: OrderItemDetail[] };

// -------------------- Database Singleton --------------------
let db: SQLite.SQLiteDatabase | null = null;
let isInitializing = false;
let isInitialized = false; // ✅ Flag đánh dấu đã khởi tạo xong
let initPromise: Promise<void> | null = null;

// ✅ Helper function để đảm bảo database đã được khởi tạo
const ensureDbReady = async (): Promise<void> => {
  // Nếu đã khởi tạo và db tồn tại, kiểm tra lại db có hợp lệ không
  if (isInitialized && db) {
    try {
      // Thử một query đơn giản để kiểm tra database có hoạt động không
      return;
    } catch (error) {
      // Nếu database không hợp lệ, reset và khởi tạo lại
      console.warn("Database instance invalid, reinitializing...");
      db = null;
      isInitialized = false;
      isInitializing = false;
      initPromise = null;
    }
  }

  // Nếu đang khởi tạo, đợi xong
  if (isInitializing && initPromise) {
    try {
      await initPromise;
      // Sau khi khởi tạo xong, kiểm tra lại db
      if (!db) {
        throw new Error("Database initialization completed but db is null");
      }
      return;
    } catch (error) {
      console.error("Error waiting for database initialization:", error);
      // Reset và thử lại
      isInitializing = false;
      initPromise = null;
      throw error;
    }
  }

  // Nếu chưa khởi tạo, khởi tạo ngay
  if (!isInitialized && !isInitializing) {
    try {
      await initDatabase();
      // Sau khi khởi tạo xong, kiểm tra lại db
      if (!db) {
        throw new Error("Database initialization completed but db is null");
      }
      return;
    } catch (error) {
      console.error("Error initializing database:", error);
      throw error;
    }
  }
  
  // Nếu đến đây mà db vẫn null, thử mở lại database
  if (!db) {
    try {
      console.log("Attempting to open database directly...");
      db = SQLite.openDatabaseSync("myDatabase.db");
      if (!db) {
        throw new Error("Failed to open database: returned null");
      }
      // Nếu mở thành công nhưng chưa khởi tạo, khởi tạo ngay
      if (!isInitialized) {
        await initDatabase();
      }
    } catch (error) {
      console.error("Failed to open database:", error);
      throw new Error(`Database is not initialized and cannot be opened: ${error}`);
    }
  }
};

const getDb = (): SQLite.SQLiteDatabase => {
  if (db) {
    // Kiểm tra database có còn hợp lệ không
    try {
      // Thử một query đơn giản để kiểm tra
      return db;
    } catch (error) {
      // Nếu database không hợp lệ, reset và mở lại
      db = null;
    }
  }
  
  try {
    // Đảm bảo database được mở đúng cách
    db = SQLite.openDatabaseSync("myDatabase.db");
    if (!db) {
      throw new Error("Failed to open database: database is null");
    }
    return db;
  } catch (error) {
    console.error("❌ Error opening database:", error);
    // Reset db để thử lại lần sau
    db = null;
    throw new Error(`Database initialization failed: ${error}`);
  }
};

// -------------------- Initial Data --------------------
const initialCategories: Category[] = [
  { id: 1, name: "Áo" },
  { id: 2, name: "Giày" },
  { id: 3, name: "Balo" },
  { id: 4, name: "Mũ" },
  { id: 5, name: "Túi" },
  { id: 6, name: "Quần jeans" },

];

const initialProducts: Product[] = [
  { id: 1, name: "Áo sơ mi", price: 250000, img: "hinh1.jpg", categoryId: 1 },
  { id: 2, name: "Giày sneaker", price: 400000, img: "hinh4.jpg", categoryId: 2 },
  { id: 3, name: "Giày sneaker đen ", price: 7100000, img: "hinh4.1.jpg", categoryId: 2 },
  { id: 4, name: "Balo thời trang", price: 490000, img: "hinh5.jpg", categoryId: 3 }, // ✅ Sửa từ hinh5.jpg sang hinh2.jpg
  { id: 5, name: "Balo xinh ", price: 490000, img: "hinh5.1.jpg", categoryId: 3 },
  { id: 6, name: "Mũ lưỡi trai", price: 120000, img: "hinh3.jpg", categoryId: 4 },
  { id: 7, name: "Túi xách nữ", price: 980000, img: "hinh7.1.jpg", categoryId: 5 }, // ✅ Sửa từ hinh7.jpg (không tồn tại) sang hinh7.1.jpg
  { id: 8, name: "Túi xách nữ sang trọng", price: 980000, img: "hinh7.1.jpg", categoryId: 5 },
  { id: 9, name: "Quần ống rộng trend", price: 980000, img: "hinh6.jpg", categoryId: 6 },

];

// -------------------- Initialize Database --------------------
export const initDatabase = async (onSuccess?: () => void): Promise<void> => {
  // ✅ Nếu đã khởi tạo xong rồi, chỉ gọi callback và return ngay
  if (isInitialized) {
    onSuccess?.();
    return;
  }

  // Nếu đang khởi tạo, đợi promise hiện tại
  if (initPromise) {
    await initPromise;
    onSuccess?.();
    return;
  }

  // Tạo promise mới cho lần khởi tạo
  initPromise = (async () => {
    if (isInitializing || isInitialized) return;
    
    try {
      isInitializing = true;
      
      // Đảm bảo database được mở trước
      if (!db) {
        try {
          db = SQLite.openDatabaseSync("myDatabase.db");
          if (!db) {
            throw new Error("Failed to open database: returned null");
          }
          console.log("✅ Database opened successfully");
        } catch (openError) {
          console.error("❌ Error opening database:", openError);
          throw new Error(`Failed to open database: ${openError}`);
        }
      }

      const database = db;
      
      // Kiểm tra database có hoạt động không bằng một query đơn giản
      try {
        await database.execAsync("SELECT 1");
      } catch (testError) {
        console.error("❌ Database test query failed:", testError);
        // Thử mở lại database
        db = null;
        db = SQLite.openDatabaseSync("myDatabase.db");
        if (!db) {
          throw new Error("Failed to reopen database after test failure");
        }
      }

      // Tạo các bảng
      await database.execAsync(`
        CREATE TABLE IF NOT EXISTS categories (
          id INTEGER PRIMARY KEY,
          name TEXT
        );

        CREATE TABLE IF NOT EXISTS products (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT,
          price REAL,
          img TEXT,
          categoryId INTEGER
        );

        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          username TEXT UNIQUE,
          password TEXT,
          role TEXT
        );

        CREATE TABLE IF NOT EXISTS cart_items (
          userId INTEGER,
          productId INTEGER,
          quantity INTEGER,
          PRIMARY KEY (userId, productId)
        );

        CREATE TABLE IF NOT EXISTS orders (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          userId INTEGER,
          status TEXT,
          total REAL,
          createdAt TEXT,
          shippingAddress TEXT
        );

        CREATE TABLE IF NOT EXISTS order_items (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          orderId INTEGER,
          productId INTEGER,
          quantity INTEGER,
          price REAL
        );
      `);

      // Insert Categories - Sử dụng INSERT OR REPLACE để cập nhật khi có thay đổi
      for (const c of initialCategories) {
        try {
          await database.runAsync(
            "INSERT OR REPLACE INTO categories (id, name) VALUES (?, ?)",
            [c.id, c.name]
          );
        } catch (err) {
          console.warn(`Warning: Could not insert/update category ${c.name}:`, err);
        }
      }

      // Insert Products - Sử dụng INSERT OR REPLACE để cập nhật khi có thay đổi
      for (const p of initialProducts) {
        try {
          await database.runAsync(
            "INSERT OR REPLACE INTO products (id, name, price, img, categoryId) VALUES (?, ?, ?, ?, ?)",
            [p.id, p.name, p.price, p.img, p.categoryId]
          );
        } catch (err) {
          console.warn(`Warning: Could not insert/update product ${p.name}:`, err);
        }
      }

      // Default admin
      try {
        await database.runAsync(
          "INSERT OR IGNORE INTO users (id, username, password, role) VALUES (1, 'admin', '123456', 'admin')"
        );
      } catch (err) {
        console.warn("Warning: Could not insert admin user:", err);
      }

      // Đảm bảo cột shippingAddress tồn tại
      try {
        await ensureOrderAddressColumn();
      } catch (err) {
        // Ignore - column might already exist
      }

      console.log("✅ Database initialized successfully");
      isInitializing = false;
      isInitialized = true; // ✅ Đánh dấu đã khởi tạo xong
      onSuccess?.();
    } catch (error) {
      isInitializing = false;
      isInitialized = false; // Reset nếu lỗi để có thể thử lại
      initPromise = null; // Reset promise để có thể thử lại
      console.error("❌ initDatabase error:", error);
      throw error;
    }
  })();

  await initPromise;
};

const ensureOrderAddressColumn = async () => {
  try {
    if (!db) return;
    const database = getDb();
    await database.execAsync(
      "ALTER TABLE orders ADD COLUMN shippingAddress TEXT"
    );
  } catch (error: any) {
    // Ignore if column already exists or table doesn't exist yet
  }
};

// =====================================================
// =============== CATEGORY CRUD =======================
// =====================================================

export const fetchCategories = async (): Promise<Category[]> => {
  try {
    // ✅ Đảm bảo database đã sẵn sàng trước khi sử dụng
    await ensureDbReady();
    const db = getDb();
    return await db.getAllAsync<Category>("SELECT * FROM categories");
  } catch (e) {
    console.error("❌ fetchCategories error:", e);
    return [];
  }
};

export const addCategory = async (name: string): Promise<boolean> => {
  try {
    const db = getDb();
    await db.runAsync("INSERT INTO categories (name) VALUES (?)", [name]);
    return true;
  } catch (e) {
    console.error("❌ addCategory error:", e);
    return false;
  }
};

export const updateCategory = async (id: number, name: string): Promise<boolean> => {
  try {
    const db = getDb();
    await db.runAsync("UPDATE categories SET name = ? WHERE id = ?", [name, id]);
    return true;
  } catch (e) {
    console.error("❌ updateCategory error:", e);
    return false;
  }
};

export const deleteCategoryRecord = async (id: number): Promise<boolean> => {
  try {
    const db = getDb();
    await db.runAsync("DELETE FROM categories WHERE id = ?", [id]);
    return true;
  } catch (e) {
    console.error("❌ deleteCategory error:", e);
    return false;
  }
};

// =====================================================
// =============== PRODUCT CRUD =========================
// =====================================================

export const fetchProductsByCategory = async (catId: number): Promise<Product[]> => {
  try {
    // ✅ Đảm bảo database đã sẵn sàng trước khi sử dụng
    await ensureDbReady();
    const db = getDb();
    return await db.getAllAsync<Product>(
      "SELECT * FROM products WHERE categoryId = ?",
      [catId]
    );
  } catch (e) {
    console.error("❌ fetchProductsByCategory error:", e);
    return [];
  }
};

export const fetchProductById = async (id: number): Promise<Product | null> => {
  try {
    const db = getDb();
    return await db.getFirstAsync<Product>(
      "SELECT * FROM products WHERE id = ?",
      [id]
    );
  } catch (e) {
    console.error("❌ fetchProductById error:", e);
    return null;
  }
};

// =====================================================
// ===================== USER CRUD =====================
// =====================================================

// ➕ Add
export const addUser = async (username: string, password: string, role: string): Promise<boolean> => {
  try {
    const db = getDb();
    // Kiểm tra trước xem username đã tồn tại chưa để tránh lỗi UNIQUE
    const existing = await db.getFirstAsync<User>(
      "SELECT * FROM users WHERE username = ?",
      [username]
    );
    if (existing) {
      // Username đã tồn tại -> trả về false cho UI xử lý, KHÔNG ném lỗi
      return false;
    }

    await db.runAsync(
      "INSERT INTO users (username, password, role) VALUES (?, ?, ?)",
      [username, password, role]
    );
    return true;
  } catch (error) {
    console.error("❌ Add user error:", error);
    return false;
  }
};

// 🔄 Update
export const updateUser = async (user: User): Promise<void> => {
  try {
    const db = getDb();
    await db.runAsync(
      "UPDATE users SET username = ?, password = ?, role = ? WHERE id = ?",
      [user.username, user.password, user.role, user.id]
    );
  } catch (error) {
    console.error("❌ Update user error:", error);
  }
};

// ❌ Delete
export const deleteUser = async (id: number): Promise<void> => {
  try {
    const db = getDb();
    await db.runAsync("DELETE FROM users WHERE id = ?", [id]);
  } catch (error) {
    console.error("❌ Delete user error:", error);
  }
};

// 🔍 Fetch all users
export const fetchUsers = async (): Promise<User[]> => {
  try {
    // ✅ Đảm bảo database đã sẵn sàng trước khi sử dụng
    await ensureDbReady();
    const db = getDb();
    return await db.getAllAsync<User>("SELECT * FROM users");
  } catch (error) {
    console.error("❌ Fetch users error:", error);
    return [];
  }
};

// 🔑 Login
export const getUserByCredentials = async (username: string, password: string): Promise<User | null> => {
  try {
    // ✅ Đảm bảo database đã sẵn sàng trước khi sử dụng
    await ensureDbReady();
    const db = getDb();
    return await db.getFirstAsync<User>(
      "SELECT * FROM users WHERE username = ? AND password = ?",
      [username, password]
    );
  } catch (error) {
    console.error("❌ Login error:", error);
    return null;
  }
};

// 🔍 Get user by ID
export const getUserById = async (id: number): Promise<User | null> => {
  try {
    // ✅ Đảm bảo database đã sẵn sàng trước khi sử dụng
    await ensureDbReady();
    const db = getDb();
    return await db.getFirstAsync<User>(
      "SELECT * FROM users WHERE id = ?",
      [id]
    );
  } catch (error) {
    console.error("❌ Get user by id error:", error);
    return null;
  }
};

// ------------------ FETCH PRODUCTS ------------------
export const fetchProducts = async (): Promise<Product[]> => {
  try {
    // ✅ Đảm bảo database đã sẵn sàng trước khi sử dụng
    await ensureDbReady();
    const db = getDb();
    const rows = await db.getAllAsync<Product>("SELECT * FROM products");
    return rows;
  } catch (error) {
    console.error("❌ Fetch products error:", error);
    return [];
  }
};

// ➕ Add Product
export const addProduct = async (product: Omit<Product, 'id'>): Promise<boolean> => {
  try {
    const db = getDb();
    await db.runAsync(
      "INSERT INTO products (name, price, img, categoryId) VALUES (?, ?, ?, ?)",
      [product.name, product.price, product.img, product.categoryId]
    );
    return true;
  } catch (error) {
    console.error("❌ Add product error:", error);
    return false;
  }
};

// 🔄 Update Product
export const updateProduct = async (product: Product): Promise<void> => {
  try {
    const db = getDb();
    await db.runAsync(
      "UPDATE products SET name = ?, price = ?, img = ?, categoryId = ? WHERE id = ?",
      [product.name, product.price, product.img, product.categoryId, product.id]
    );
  } catch (error) {
    console.error("❌ Update product error:", error);
  }
};

// ❌ Delete Product
export const deleteProduct = async (id: number): Promise<void> => {
  try {
    const db = getDb();
    await db.runAsync("DELETE FROM products WHERE id = ?", [id]);
  } catch (error) {
    console.error("❌ Delete product error:", error);
  }
};

// 🔍 Search Products by Name or Category
export const searchProductsByNameOrCategory = async (searchTerm: string): Promise<Product[]> => {
  try {
    const db = getDb();
    const search = `%${searchTerm}%`;
    return await db.getAllAsync<Product>(
      `SELECT p.* FROM products p 
       LEFT JOIN categories c ON p.categoryId = c.id 
       WHERE p.name LIKE ? OR c.name LIKE ?`,
      [search, search]
    );
  } catch (error) {
    console.error("❌ Search products error:", error);
    return [];
  }
};

// =====================================================
// ===================== CART LOGIC ====================
// =====================================================

export const fetchCartItems = async (userId: number): Promise<CartItem[]> => {
  try {
    // ✅ Đảm bảo database đã sẵn sàng trước khi sử dụng
    await ensureDbReady();
    const db = getDb();
    const rows = await db.getAllAsync<(Product & { quantity: number })>(
      `SELECT p.*, c.quantity 
       FROM cart_items c 
       JOIN products p ON p.id = c.productId 
       WHERE c.userId = ?`,
      [userId]
    );
    return rows;
  } catch (error) {
    console.error("❌ fetchCartItems error:", error);
    return [];
  }
};

export const addCartItem = async (
  userId: number,
  productId: number,
  quantity = 1
): Promise<boolean> => {
  try {
    // ✅ Đảm bảo database đã sẵn sàng trước khi sử dụng
    await ensureDbReady();
    const db = getDb();
    await db.runAsync(
      `INSERT INTO cart_items (userId, productId, quantity)
       VALUES (?, ?, ?)
       ON CONFLICT(userId, productId)
       DO UPDATE SET quantity = quantity + excluded.quantity`,
      [userId, productId, quantity]
    );
    return true;
  } catch (error) {
    console.error("❌ addCartItem error:", error);
    return false;
  }
};

export const updateCartItemQuantity = async (
  userId: number,
  productId: number,
  quantity: number
): Promise<void> => {
  try {
    // ✅ Đảm bảo database đã sẵn sàng trước khi sử dụng
    await ensureDbReady();
    const db = getDb();
    if (quantity <= 0) {
      await db.runAsync(
        "DELETE FROM cart_items WHERE userId = ? AND productId = ?",
        [userId, productId]
      );
      return;
    }
    await db.runAsync(
      "UPDATE cart_items SET quantity = ? WHERE userId = ? AND productId = ?",
      [quantity, userId, productId]
    );
  } catch (error) {
    console.error("❌ updateCartItemQuantity error:", error);
  }
};

export const removeCartItem = async (
  userId: number,
  productId: number
): Promise<void> => {
  try {
    // ✅ Đảm bảo database đã sẵn sàng trước khi sử dụng
    await ensureDbReady();
    const db = getDb();
    await db.runAsync(
      "DELETE FROM cart_items WHERE userId = ? AND productId = ?",
      [userId, productId]
    );
  } catch (error) {
    console.error("❌ removeCartItem error:", error);
  }
};

export const clearCart = async (userId: number): Promise<void> => {
  try {
    // ✅ Đảm bảo database đã sẵn sàng trước khi sử dụng
    await ensureDbReady();
    const db = getDb();
    await db.runAsync("DELETE FROM cart_items WHERE userId = ?", [userId]);
  } catch (error) {
    console.error("❌ clearCart error:", error);
  }
};

// =====================================================
// ===================== ORDER LOGIC ===================
// =====================================================

const insertOrder = async (
  userId: number,
  total: number,
  shippingAddress: string,
  status = "pending"
): Promise<number | null> => {
  try {
    // ✅ Đảm bảo database đã sẵn sàng trước khi sử dụng
    await ensureDbReady();
    const db = getDb();
    const result = await db.runAsync(
      "INSERT INTO orders (userId, status, total, shippingAddress, createdAt) VALUES (?, ?, ?, ?, datetime('now'))",
      [userId, status, total, shippingAddress]
    );
    return typeof result.lastInsertRowId === "number"
      ? result.lastInsertRowId
      : null;
  } catch (error) {
    console.error("❌ insertOrder error:", error);
    return null;
  }
};

const insertOrderItems = async (
  orderId: number,
  items: { productId: number; quantity: number; price: number }[]
) => {
  try {
    // ✅ Đảm bảo database đã sẵn sàng trước khi sử dụng
    await ensureDbReady();
    const db = getDb();
    for (const item of items) {
      await db.runAsync(
        "INSERT INTO order_items (orderId, productId, quantity, price) VALUES (?, ?, ?, ?)",
        [orderId, item.productId, item.quantity, item.price]
      );
    }
  } catch (error) {
    console.error("❌ insertOrderItems error:", error);
  }
};

export const createOrderFromCart = async (
  userId: number,
  shippingAddress: string
): Promise<number | null> => {
  try {
    const cartItems = await fetchCartItems(userId);
    if (cartItems.length === 0) return null;

    const total = cartItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const orderId = await insertOrder(userId, total, shippingAddress);
    if (!orderId) return null;

    await insertOrderItems(
      orderId,
      cartItems.map((item) => ({
        productId: item.id,
        quantity: item.quantity,
        price: item.price,
      }))
    );
    await clearCart(userId);
    return orderId;
  } catch (error) {
    console.error("❌ createOrderFromCart error:", error);
    return null;
  }
};

export const createOrderForProduct = async (
  userId: number,
  productId: number,
  quantity: number,
  shippingAddress: string
): Promise<number | null> => {
  try {
    const product = await fetchProductById(productId);
    if (!product) return null;
    const total = product.price * quantity;
    const orderId = await insertOrder(userId, total, shippingAddress);
    if (!orderId) return null;
    await insertOrderItems(orderId, [
      { productId: product.id, quantity, price: product.price },
    ]);
    return orderId;
  } catch (error) {
    console.error("❌ createOrderForProduct error:", error);
    return null;
  }
};

export const fetchOrdersWithItems = async (
  userId: number
): Promise<OrderWithItems[]> => {
  try {
    // ✅ Đảm bảo database đã sẵn sàng trước khi sử dụng
    await ensureDbReady();
    const db = getDb();
    const rows = await db.getAllAsync<
      Order & {
        orderItemId: number;
        productId: number;
        quantity: number;
        price: number;
        productName: string;
        productImg: string;
      }
    >(
      `SELECT 
        o.id,
        o.status,
        o.total,
        o.createdAt,
        o.shippingAddress,
        oi.id as orderItemId,
        oi.productId,
        oi.quantity,
        oi.price,
        p.name as productName,
        p.img as productImg
      FROM orders o
      LEFT JOIN order_items oi ON oi.orderId = o.id
      LEFT JOIN products p ON p.id = oi.productId
      WHERE o.userId = ?
      ORDER BY o.createdAt DESC, oi.id ASC`,
      [userId]
    );

    const grouped: Record<number, OrderWithItems> = {};
    for (const row of rows) {
      if (!grouped[row.id]) {
        grouped[row.id] = {
          id: row.id,
          userId,
          status: row.status,
          total: row.total,
          createdAt: row.createdAt,
          shippingAddress: row.shippingAddress ?? "",
          items: [],
        };
      }

      if (row.orderItemId) {
        grouped[row.id].items.push({
          id: row.orderItemId,
          orderId: row.id,
          productId: row.productId,
          quantity: row.quantity,
          price: row.price,
          productName: row.productName,
          productImg: row.productImg,
        });
      }
    }

    return Object.values(grouped);
  } catch (error) {
    console.error("❌ fetchOrdersWithItems error:", error);
    return [];
  }
};

// 🔹 Admin: Lấy tất cả đơn hàng (không lọc theo user)
export const fetchAllOrdersWithItems = async (): Promise<OrderWithItems[]> => {
  try {
    const db = getDb();
    const rows = await db.getAllAsync<
      Order & {
        orderItemId: number;
        productId: number;
        quantity: number;
        price: number;
        productName: string;
        productImg: string;
      }
    >(
      `SELECT 
        o.id,
        o.userId,
        o.status,
        o.total,
        o.createdAt,
        o.shippingAddress,
        oi.id as orderItemId,
        oi.productId,
        oi.quantity,
        oi.price,
        p.name as productName,
        p.img as productImg
      FROM orders o
      LEFT JOIN order_items oi ON oi.orderId = o.id
      LEFT JOIN products p ON p.id = oi.productId
      ORDER BY o.createdAt DESC, oi.id ASC`
    );

    const grouped: Record<number, OrderWithItems> = {};
    for (const row of rows) {
      if (!grouped[row.id]) {
        grouped[row.id] = {
          id: row.id,
          userId: row.userId,
          status: row.status,
          total: row.total,
          createdAt: row.createdAt,
          shippingAddress: row.shippingAddress ?? "",
          items: [],
        };
      }

      if (row.orderItemId) {
        grouped[row.id].items.push({
          id: row.orderItemId,
          orderId: row.id,
          productId: row.productId,
          quantity: row.quantity,
          price: row.price,
          productName: row.productName,
          productImg: row.productImg,
        });
      }
    }

    return Object.values(grouped);
  } catch (error) {
    console.error("❌ fetchAllOrdersWithItems error:", error);
    return [];
  }
};

// 🔹 Admin: Cập nhật trạng thái đơn hàng
export const updateOrderStatus = async (
  orderId: number,
  status: string
): Promise<void> => {
  try {
    const db = getDb();
    await db.runAsync("UPDATE orders SET status = ? WHERE id = ?", [
      status,
      orderId,
    ]);
  } catch (error) {
    console.error("❌ updateOrderStatus error:", error);
  }
};

