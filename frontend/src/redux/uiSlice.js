import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    mobileMenuOpen: false,
    quickSearchOpen: false,
    showTradePricePreview: false,
  },
  reducers: {
    setMobileMenuOpen(state, action) {
      state.mobileMenuOpen = action.payload;
    },
    toggleQuickSearch(state, action) {
      state.quickSearchOpen =
        typeof action.payload === 'boolean' ? action.payload : !state.quickSearchOpen;
    },
    toggleTradePricePreview(state) {
      state.showTradePricePreview = !state.showTradePricePreview;
    },
  },
});

export const { setMobileMenuOpen, toggleQuickSearch, toggleTradePricePreview } = uiSlice.actions;
export default uiSlice.reducer;
