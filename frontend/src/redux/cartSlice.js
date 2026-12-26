import { createSlice } from '@reduxjs/toolkit';

const loadCart = () => {
  try {
    const raw = localStorage.getItem('airvault_cart');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const persist = (items) => {
  try {
    localStorage.setItem('airvault_cart', JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
};

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: loadCart(),
    shippingMethodId: 'auspost_standard',
    isDrawerOpen: false,
  },
  reducers: {
    addToCart(state, action) {
      const { product, qty = 1 } = action.payload;
      const existing = state.items.find((i) => i._id === product._id);
      if (existing) {
        existing.qty = Math.min(existing.qty + qty, product.stock || 999);
      } else {
        state.items.push({
          _id: product._id,
          sku: product.sku,
          name: product.name,
          category: product.category,
          brand: product.brand,
          retailPrice: product.retailPrice,
          tradePrice: product.tradePrice,
          stock: product.stock || 50,
          weightKg: product.weightKg || 1,
          isBulky: Boolean(product.isBulky),
          image: product.image || '',
          qty: Math.max(1, qty),
        });
      }
      persist(state.items);
    },
    updateQty(state, action) {
      const { id, qty } = action.payload;
      const item = state.items.find((i) => i._id === id);
      if (!item) return;
      if (qty <= 0) {
        state.items = state.items.filter((i) => i._id !== id);
      } else {
        item.qty = Math.min(qty, item.stock || 999);
      }
      persist(state.items);
    },
    removeFromCart(state, action) {
      state.items = state.items.filter((i) => i._id !== action.payload);
      persist(state.items);
    },
    clearCart(state) {
      state.items = [];
      persist([]);
    },
    setShippingMethod(state, action) {
      state.shippingMethodId = action.payload;
    },
    toggleCartDrawer(state, action) {
      state.isDrawerOpen =
        typeof action.payload === 'boolean' ? action.payload : !state.isDrawerOpen;
    },
  },
});

export const {
  addToCart,
  updateQty,
  removeFromCart,
  clearCart,
  setShippingMethod,
  toggleCartDrawer,
} = cartSlice.actions;

export default cartSlice.reducer;
