import { useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  addToCart,
  updateQty,
  removeFromCart,
  clearCart,
  setShippingMethod,
  toggleCartDrawer,
} from '../redux/cartSlice';
import { SHIPPING_METHODS } from '../utils/constants';
import { calcGST, getEffectivePrice } from '../utils/formatters';
import { useAuth } from './useAuth';

export const useCart = () => {
  const dispatch = useDispatch();
  const { items, shippingMethodId, isDrawerOpen } = useSelector((state) => state.cart);
  const { user, isTrade } = useAuth();

  const summary = useMemo(() => {
    const itemCount = items.reduce((acc, item) => acc + item.qty, 0);
    const subtotal = items.reduce(
      (acc, item) =>
        acc +
        getEffectivePrice(item, isTrade ? { ...user, isTradeApproved: true } : user) *
          item.qty,
      0
    );
    const totalWeight = items.reduce(
      (acc, item) => acc + (Number(item.weightKg) || 1) * item.qty,
      0
    );
    const hasBulky = items.some((i) => i.isBulky);
    const selectedMethod =
      SHIPPING_METHODS.find((m) => m.id === shippingMethodId) || SHIPPING_METHODS[0];
    const shippingCost =
      items.length === 0
        ? 0
        : selectedMethod.freeOver > 0 && subtotal >= selectedMethod.freeOver
        ? 0
        : selectedMethod.baseRate;
    const gst = calcGST(subtotal + shippingCost);
    const total = Number((subtotal + shippingCost + gst).toFixed(2));

    return {
      itemCount,
      subtotal: Number(subtotal.toFixed(2)),
      gst,
      shippingCost,
      total,
      totalWeight: Number(totalWeight.toFixed(1)),
      hasBulky,
      selectedMethod,
    };
  }, [items, shippingMethodId, user, isTrade]);

  return {
    items,
    shippingMethodId,
    isDrawerOpen,
    ...summary,
    addItem: (product, qty = 1) => dispatch(addToCart({ product, qty })),
    changeQty: (id, qty) => dispatch(updateQty({ id, qty })),
    removeItem: (id) => dispatch(removeFromCart(id)),
    emptyCart: () => dispatch(clearCart()),
    selectShipping: (id) => dispatch(setShippingMethod(id)),
    openDrawer: () => dispatch(toggleCartDrawer(true)),
    closeDrawer: () => dispatch(toggleCartDrawer(false)),
  };
};
