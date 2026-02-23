import { create } from "zustand";
import axiosInstance from "../api/axiosInstance"; 
import { API_ENDPOINTS } from "../api/config";

const useStore = create((set, get) => ({

  products: [],
  categories: [],
  cart: [], 
  orders: [],
  historyOrders: [],
  isLoading: false,
  spicyList: [], 
  tableList: [], 
  takeOutList: [], 
  totalAmount: 0,
  isAuthenticated: !!localStorage.getItem("token"),
  user: null,
  userToken: localStorage.getItem("token") || null,
  members: [],
  storeSettings: {
    store_name: "姨媽臭臭鍋",
    is_manual_closed: false,
    open_time_1: "",
    close_time_1: "",
    open_time_2: "",
    close_time_2: "",
    member_discount: "",
    non_member_discount: "",
    member_cumulative_spending: "",
    non_member_cumulative_spending: "",
  },
  isReady: false,
  storeInfo: null,

  setStoreInfo: (info) => set({ storeInfo: info }),
  setIsReady: (status) => set({ isReady: status }),
  fetchHistoryOrders: async (token) => {
    try {
      const param = token ? `?session_token=${token}` : '';
      const response = await axiosInstance.get(
        API_ENDPOINTS.ORDERS_HISTORY(param)
      );
      if (response.data.status === "success") {
        set({ historyOrders: response.data.orders || [] });

        return {
          success: true,
          dining_type: response.data.dining_type,
          dining_number: response.data.dining_number,
          session_token: response.data.session_token,
          orders: response.data.orders || [],
          order_status: response.data.order_status,
        };
      }
      return { success: false };
    } catch (err) {
      console.error("無法抓取歷史訂單", err);
      return { success: false };
    }
  },

  initialize: async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {

        return;
      }
      const res = await axiosInstance.get(API_ENDPOINTS.CHECK_AUTH);
      const data = res.data;

      if (data.is_authenticated) {

        set({
          storeInfo: { id: data.store_id },
          isReady: true,
          user: data, 
        });
      } else {

        set({ isReady: false });
      }
    } catch (err) {
      set({ isReady: false });
    } finally {

      set({ isReady: true });
    }
  },

  fetchStoreSettings: async (token) => {
    try {
      const param = token ? `?session_token=${token}` : '';
      const res = await axiosInstance.get(
        API_ENDPOINTS.STORE_SETTING(param)
      );
      set({ storeSettings: res.data });
    } catch (err) {
      console.error("無法取得商店設定", err);
    }
  },

  updateStoreSettings: async (newSettings) => {

    const res = await axiosInstance.patch(
      API_ENDPOINTS.STORE_SETTING(''),
      newSettings
    );
    set((state) => ({
      storeSettings: { ...state.storeSettings, ...newSettings },
    }));
    return res;
  },

  checkAuth: () => {
    set({ isAuthenticated: !!localStorage.getItem("token") });
  },
  fetchMembers: async () => {
    set({ loading: true });
    try {
      const res = await axiosInstance.get(API_ENDPOINTS.MEMBERS);
      set({ members: res.data, loading: false });
    } catch (err) {
      console.error("獲取成員失敗", err);
      set({ loading: false });
    }
  },
  addMember: async (memberData) => {
    try {
      const res = await axiosInstance.post(API_ENDPOINTS.MEMBERS, memberData);

      const currentMembers = get().members;
      set({ members: [...currentMembers, res.data] });
      return { success: true };
    } catch (err) {

      const errorMsg = err.response?.data
        ? Object.values(err.response.data).flat()[0]
        : "新增失敗";
      return { success: false, message: errorMsg };
    }
  },

  updateMember: async (id, memberData) => {
    try {

      const url = `${API_ENDPOINTS.MEMBERS}${id}/`;
      const res = await axiosInstance.patch(url, memberData);

      const currentMembers = get().members;
      set({
        members: currentMembers.map((m) => (m.id === id ? res.data : m)),
      });
      return { success: true };
    } catch (err) {
      const errorMsg = err.response?.data
        ? Object.values(err.response.data).flat()[0]
        : "更新失敗";
      return { success: false, message: errorMsg };
    }
  },

  deleteMember: async (id) => {
    try {
      await axiosInstance.delete(API_ENDPOINTS.MEMBER_DELETE(id));

      const currentMembers = get().members;
      set({ members: currentMembers.filter((m) => m.id !== id) });
      return { success: true };
    } catch (err) {
      return { success: false };
    }
  },
  login: async (username, password) => {
    try {
      const res = await axiosInstance.post(API_ENDPOINTS.TOKEN_ACCESS, {
        username,
        password,
      });
      const { access, refresh, user } = res.data;

      localStorage.setItem("token", access);
      localStorage.setItem("refresh_token", refresh);

      set({
        isAuthenticated: true,
        user: user,
        userToken: access,
      });

      return { success: true };
    } catch (err) {
      return { success: false, message: "帳號或密碼錯誤" };
    }
  },

  logout: () => {
    localStorage.clear(); 
    set({ isAuthenticated: false, user: null });
    window.location.href = "/"; 
  },
  refreshToken: async (refreshToken) => {
    try {
      return await axiosInstance.post(API_ENDPOINTS.TOKEN_REFRESH, {
        refreshToken,
      });
    } catch (err) {
      return { success: false, message: "帳號或密碼錯誤" };
    }
  },
  registerUser: async (userData) => {
    try {
      const res = await axiosInstance.post(API_ENDPOINTS.MEMBERS, userData);
      return { success: true, data: res.data };
    } catch (err) {
      console.error("註冊失敗", err);
      return {
        success: false,
        message: err.response?.data?.message || err.message || "註冊失敗",
      };
    }
  },
  fetchUserProfile: async () => {
    try {
      const res = await axiosInstance.get(API_ENDPOINTS.USER_ME);

      set({ user: res.data });
      return { success: true, data: res.data };
    } catch (err) {
      console.error("無法取得使用者資料", err);
      return { success: false, message: "無法取得使用者資料" };
    }
  },
  fetchOrdersSummary: async (startDate, endDate) => {
    try {
      const res = await axiosInstance.get(
        API_ENDPOINTS.ORDERS_SUMMARY(`?start_date=${startDate}&end_date=${endDate}`)
      );
      return { success: true, data: res.data };
    } catch (err) {
      console.error("無法取得統計資料", err);
      return { success: false, message: err.response?.data?.message || "無法取得統計資料" };
    }
  },
  genQrCode: async () => {
    try {
      return await axiosInstance.post(API_ENDPOINTS.QRCODE_GEN, {});
    } catch (err) {
      return { success: false, message: "qrcode產生失敗" };
    }
  },
  qrCodeVaild: async (token) => {
    try {
      return await axiosInstance.post(API_ENDPOINTS.QRCODE_VALID, token);
    } catch (err) {
      return { success: false, message: "qrcode驗證失敗" };
    }
  },
  initAppData: async () => {
    try {

      const [prodRes, catRes] = await Promise.all([
        axiosInstance.get(API_ENDPOINTS.PRODUCTS_GET),
        axiosInstance.get(API_ENDPOINTS.CATEGORIES_GET),
      ]);

      const params = new URLSearchParams();
      params.append("names[]", "spicy");
      params.append("names[]", "table");
      params.append("names[]", "take_out");

      const response = await axiosInstance.post(API_ENDPOINTS.COMMONS, params);

      const { spicy, table, take_out } = response.data;
      set({
        products: prodRes.data.data,
        categories: catRes.data.data,
        spicyList: spicy.sort((a, b) => a.order - b.order),
        tableList: table.sort((a, b) => a.order - b.order),
        takeOutList: take_out.sort((a, b) => a.order - b.order),
        isAppReady: true, 
      });
    } catch (err) {
      console.error("初始化失敗", err);
    }
  },
  initCommon: async (session_token) => {

    try {

      const payload = {
        names: ["spicy", "table", "take_out"], 
        session_token: session_token,
      };

      const response = await axiosInstance.post(API_ENDPOINTS.COMMONS, payload);

      const { data } = response.data; 

      set({
        spicyList: (data.spicy || []).sort((a, b) => a.order - b.order),
        tableList: (data.table || []).sort((a, b) => a.order - b.order),
        takeOutList: (data.take_out || []).sort((a, b) => a.order - b.order),
      });
    } catch (err) {
      console.error(
        "初始化公用資料失敗:",
        err.response?.data?.message || err.message
      );
    }
  },

  fetchInitialData: async () => {

    set({ isLoading: true });
    try {
      const [prodRes, catRes] = await Promise.all([
        axiosInstance.get(API_ENDPOINTS.PRODUCTS_GET),
        axiosInstance.get(API_ENDPOINTS.CATEGORIES_GET),
      ]);
      set({
        products: prodRes.data.data,
        categories: catRes.data.data,
        isLoading: false,
      });
    } catch (err) {
      console.error("初始化資料失敗", err);
      set({ isLoading: false });
    }
  },

  fetchProducts: async (session_token) => {
    set({ isLoading: true });
    try {
      const res = await axiosInstance.get(API_ENDPOINTS.PRODUCTS_GET, {
        params: session_token ? { session_token } : {},
      });
      set({ products: res.data.data, isLoading: false });
    } catch (err) {
      set({ isLoading: false });
      console.error(err);
    }
  },
  addProduct: async (params) => {
    try {
      await axiosInstance.post(API_ENDPOINTS.PRODUCTS_ADD, params);
      await get().fetchProducts();
    } catch (err) {
      console.error("新增商品失敗", err);
      throw err; 
    }
  },
  updateProduct: async (id, params) => {
    try {
      await axiosInstance.post(API_ENDPOINTS.PRODUCTS_UPDATE(id), params);
      await get().fetchProducts();
    } catch (err) {
      console.error(err);
    }
  },
  deleteProduct: async (productId) => {
    await axiosInstance.delete(API_ENDPOINTS.PRODUCTS_DELETE(productId));
    set((state) => ({
      products: state.products.filter((p) => p.id !== productId),
    }));
  },

  syncProducts: async () => {
    set({ isLoading: true });
    const res = await axiosInstance.get(API_ENDPOINTS.PRODUCTS_SYNC);

    await get().fetchInitialData();
    set({ isLoading: false });
    return res.data.message;
  },
  fetchCategories: async (session_token) => {
    set({ isLoading: true });
    try {
      const res = await axiosInstance.get(API_ENDPOINTS.CATEGORIES_GET, {
        params: session_token ? { session_token } : {},
      });
      set({ categories: res.data.data, isLoading: false });
    } catch (err) {
      set({ isLoading: false });
      console.error(err);
    }
  },
  addCategory: async (params) => {
    try {

      await axiosInstance.post(API_ENDPOINTS.CATEGORIES_ADD, params);
      await get().fetchCategories();
    } catch (err) {
      console.error("新增分類失敗", err);
      throw err; 
    }
  },
  updateCategory: async (productId, params) => {
    try {
      await axiosInstance.post(
        API_ENDPOINTS.CATEGORIES_UPDATE(productId),
        params
      );

      const updatedFields = Object.fromEntries(params.entries());
      updatedFields.is_side_dish =
        String(updatedFields.is_side_dish).toLowerCase() === "true";

      set((state) => ({
        categories: state.categories.map((cat) =>
          cat.id === productId ? { ...cat, ...updatedFields } : cat
        ),
      }));
    } catch (err) {
      console.error(err);
    }
  },
  deleteCategory: async (categoryId) => {
    try {
      set({ isLoading: true }); 

      await axiosInstance.delete(API_ENDPOINTS.CATEGORIES_DELETE(categoryId));

      set((state) => ({
        categories: state.categories.filter((cat) => cat.id !== categoryId),
        isLoading: false,
      }));

      return { success: true };
    } catch (err) {

      set({ isLoading: false });
      console.error("刪除分類失敗", err);
      throw err; 
    }
  },

  addToCart: (orderDetail) =>
    set((state) => ({
      cart: [...state.cart, { ...orderDetail, cartId: Date.now() }],
    })),

  removeFromCart: (cartId) =>
    set((state) => ({
      cart: state.cart.filter((item) => item.cartId !== cartId),
    })),

  clearCart: () => set({ cart: [] }),

  addOrder: async (params) => {
    try {
      return await axiosInstance.post(API_ENDPOINTS.ORDERS_ADD, params);
    } catch (err) {
      console.error("新增商品失敗", err);
      throw err; 
    }
  },
  fetchOrders: async () => {
    set({ isLoading: true });
    try {
      const res = await axiosInstance.get(API_ENDPOINTS.ORDERS_GET); 
      const orderData = res.data.results || res.data;
      set({ orders: orderData, isLoading: false });
    } catch (err) {
      set({ isLoading: false });
    }
  },

  updateOrder: async ({
    session_token,
    status: newStatus,
    items = [],
    dining_type,
    dining_number,
  } = {}) => {
    try {

      const payload = { session_token };
      if (newStatus) payload.status = newStatus;
      if (items.length > 0) payload.items = items;
      if (dining_type) payload.dining_type = dining_type;
      if (dining_number) payload.dining_number = dining_number;

      const response = await axiosInstance.post(
        API_ENDPOINTS.ORDERS_UPDATE,
        payload
      );

      set((state) => ({
        orders: state.orders.map((o) => {

          if (o.session_token === session_token) {
            return {
              ...o,

              status: newStatus || o.status,
              items:
                items.length > 0 ? [...(o.items || []), ...items] : o.items,
              total_price: response.data.new_total || o.total_price,
            };
          }
          return o;
        }),
      }));

      return response;
    } catch (err) {
      console.error("更新訂單失敗:", err);
      throw err;
    }
  },

  deleteOrder: async (orderId) => {
    if (!window.confirm("確定要刪除這筆訂單嗎？")) return;
    try {
      await axiosInstance.delete(API_ENDPOINTS.ORDERS_DELETE(orderId));
      set((state) => ({
        orders: state.orders.filter((o) => o.id !== orderId),
      }));
    } catch (err) {
      alert("刪除失敗");
    }
  },
  qrCodeGen: async () => {
    try {
      return axiosInstance.post(API_ENDPOINTS.QRCODE_GEN);
    } catch (err) {
      console.error("GEN CODE fail", err);
      throw err;
    }
  },
}));

export default useStore;
