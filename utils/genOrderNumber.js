export const genOrderNumber = () => {
  return "ORD-" + Date.now().toString().slice(-8);
};
