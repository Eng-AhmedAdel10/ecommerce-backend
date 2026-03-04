import Product from "../models/product.js";

export const fetchProduct = async ({
  search,
  category,
  minPrice,
  maxPrice,
  page = 1,
  limit = 15,
  sort = "-createdAt",
  populateFields = null,
}) => {
  const filter = {};
  if (category) filter.category = category;

  if (search) filter.name = { $regex: search, $options: "i" };

  if (minPrice || maxPrice) {
    filter.finalPrice = {};
    if (minPrice) filter.finalPrice.$gte = +minPrice;
    if (maxPrice) filter.finalPrice.$lte = +maxPrice;
  }

  const skip = (+page - 1) * +limit;

  const products = await Product.find(filter)
    .populate("category", populateFields)
    .skip(skip)
    .limit(+limit)
    .sort(sort);

  const total = await Product.countDocuments(filter);

  return { products, total };
};
