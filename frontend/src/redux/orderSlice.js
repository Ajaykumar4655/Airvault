import { createSlice } from '@reduxjs/toolkit';
import { MOCK_ORDERS } from '../utils/mockData';

const orderSlice = createSlice({
  name: 'orders',
  initialState: {
    items: MOCK_ORDERS,
    loading: false,
    error: null,
  },
  reducers: {
    addOrderLocal(state, action) {
      state.items.unshift(action.payload);
    },
    updateOrderStatusLocal(state, action) {
      const { id, status, trackingNumber, carrier } = action.payload;
      const order = state.items.find((o) => o._id === id);
      if (order) {
        if (status) order.status = status;
        if (trackingNumber !== undefined) order.trackingNumber = trackingNumber;
        if (carrier) order.carrier = carrier;
      }
    },
    setOrders(state, action) {
      state.items = action.payload;
    },
  },
});

export const { addOrderLocal, updateOrderStatusLocal, setOrders } = orderSlice.actions;
export default orderSlice.reducer;
