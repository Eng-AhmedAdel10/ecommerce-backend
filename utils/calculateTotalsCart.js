export const calculateTotals = (items) => {
  let totalPrice = 0;
  let totalQuantity = 0;
  items.forEach((item) => {
    totalPrice += +item.finalPrice * +item.quantity;
    totalQuantity += +item.quantity;
  });
  return { totalPrice, totalQuantity };
};
