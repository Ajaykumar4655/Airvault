import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { productService } from '../services/productService';
import { MOCK_PRODUCTS } from '../utils/mockData';

export const fetchProducts = createAsyncThunk(
  'products/fetchAll',
  async (params = {}) => {
    try {
      const data = await productService.getProducts(params);
      const list = Array.isArray(data?.products)
        ? data.products
        : Array.isArray(data)
        ? data
        : null;
      if (list && list.length > 0) {
        return { items: list, usingMock: false };
      }
      return { items: MOCK_PRODUCTS, usingMock: true };
    } catch {
      return { items: MOCK_PRODUCTS, usingMock: true };
    }
  }
);

const productSlice = createSlice({
  name: 'products',
  initialState: {
    items: MOCK_PRODUCTS,
    loading: false,
    error: null,
    usingMock: true,
    filters: {
      search: '',
      category: 'all',
      sort: 'featured',
      inStockOnly: false,
    },
  },
  reducers: {
    setFilters(state, action) {
      state.filters = { ...state.filters, ...action.payload };
    },
    resetFilters(state) {
      state.filters = {
        search: '',
        category: 'all',
        sort: 'featured',
        inStockOnly: false,
      };
    },
    addProductLocal(state, action) {
      state.items.unshift(action.payload);
    },
    updateProductLocal(state, action) {
      const idx = state.items.findIndex((p) => p._id === action.payload._id);
      if (idx !== -1) state.items[idx] = { ...state.items[idx], ...action.payload };
    },
    deleteProductLocal(state, action) {
      state.items = state.items.filter((p) => p._id !== action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.items;
        state.usingMock = action.payload.usingMock;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export const {
  setFilters,
  resetFilters,
  addProductLocal,
  updateProductLocal,
  deleteProductLocal,
} = productSlice.actions;

export default productSlice.reducer;
