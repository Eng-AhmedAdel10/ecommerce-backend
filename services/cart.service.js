import { calculateTotals } from "../utils/calculateTotalsCart.js";
import Cart from "../models/cart.js";

// ***************add or update cart item***********
export const addOrUpdateCartItem = (cart, productId, quantity, finalPrice) => {
  const existingItem = cart.items.find(
    (item) => item.product.toString() === productId.toString()
  );

  if (existingItem) {
    existingItem.quantity += +quantity;

    if (existingItem.quantity <= 0) {
      cart.items = cart.items.filter(
        (item) => item.product.toString() !== productId.toString()
      );
    } else {
      existingItem.finalPrice = finalPrice;
    }
  } else {
    if (quantity > 0) {
      cart.items.push({
        product: productId,
        quantity: +quantity,
        finalPrice: finalPrice,
      });
    }
  }

  const { totalPrice, totalQuantity } = calculateTotals(cart.items);
  cart.totalPrice = totalPrice;
  cart.totalQuantity = totalQuantity;

  return cart;
};

// *****************merge guest cart*****************
export const mergeGuestCart = async (userId, visitorId) => {
  if (!userId || !visitorId) return null;

  const visitorCart = await Cart.findOne({ visitor: visitorId });

  if (!visitorCart) return null;

  const userCart = await Cart.findOne({ user: userId });

  if (!userCart) {
    visitorCart.user = userId;
    visitorCart.visitor = null;
    visitorCart.expiresAt = null;

    await visitorCart.save();

    return visitorCart;
  }

  for (let item of visitorCart.items) {
    addOrUpdateCartItem(userCart, item.product, item.quantity, item.finalPrice);
  }

  await userCart.save();
  await visitorCart.deleteOne();

  return userCart;
};

// *****************clear cart after order*****************
export const clearCartAfterOrder = async (order) => {
  if (order.user) {
    await Cart.deleteOne({ user: order.user });
  } else if (order.visitorAccessToken) {
    await Cart.deleteOne({ visitor: req.visitorId });
  }
};
