import Cart from "../models/cart.js";
import Product from "../models/product.js";
import { addOrUpdateCartItem } from "../services/cart.service.js";

// ****************add to cart*******************
export const addToCart = async (req, res) => {
  const { userId, visitorId } = req;
  const { productId, quantity } = req.body;

  if (!productId || !quantity || quantity === 0) {
    return res.status(400).json({
      error: "Invalid product or quantity",
    });
  }

  try {
    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        data: "product not found",
      });
    }

    let cart = null;

    if (userId) {
      cart = await Cart.findOne({ user: userId });

      if (!cart) cart = new Cart({ user: userId, items: [] });
    } else {
      cart = await Cart.findOne({ visitor: visitorId });

      if (!cart)
        cart = new Cart({
          visitor: visitorId,
          items: [],
          expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
        });
    }

    addOrUpdateCartItem(cart, productId, quantity, product.finalPrice);

    if (cart.items.length === 0) {
      await cart.deleteOne();
      return res.status(200).json({
        data: null,
      });
    }

    await cart.save();

    return res.status(200).json({
      data: cart,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      error: "Something went wrong, please try again later",
    });
  }
};

// ****************get cart*******************
export const getCart = async (req, res) => {
  const { userId, visitorId } = req;

  let cart = null;
  try {
    if (userId) cart = await Cart.findOne({ user: userId });
    if (!cart && visitorId) cart = await Cart.findOne({ visitor: visitorId });
    if (!cart) {
      return res.status(200).json({
        data: null,
      });
    }

    res.status(200).json({
      data: cart,
    });
  } catch (error) {
    res.status(500).json({
      error: "Something went wrong, please try again later",
    });
  }
};
