import Order from "../models/order.js";
import Product from "../models/product.js";
import { genOrderNumber } from "../utils/genOrderNumber.js";
import crypto from "crypto";
import mongoose from "mongoose";
import Cart from "../models/cart.js";
import { getIo } from "../socket.js";

export const createOrder = async (req, res) => {
  try {
    const { orderItems: bodyItems, customer } = req.body;
    const { userId, visitorId } = req;
    if (
      (!Array.isArray(bodyItems) || bodyItems.length === 0) &&
      !userId &&
      !visitorId
    ) {
      return res.status(400).json({
        error: "No items to create order",
      });
    }

    if (!customer || typeof customer !== "object") {
      return res.status(400).json({
        error: "Customer information is required",
      });
    }

    const { firstName, lastName, phone, address, city, governorate } = customer;

    if (!firstName?.trim() || firstName.trim().length < 2) {
      return res.status(400).json({
        error: "First name must be at least 2 characters",
      });
    }

    if (!lastName?.trim() || lastName.trim().length < 2) {
      return res.status(400).json({
        error: "Last name must be at least 2 characters",
      });
    }

    const phoneRegex = /^\+?[1-9]\d{1,14}$/;
    if (!phoneRegex.test(phone)) {
      return res.status(400).json({
        error: "Invalid phone number",
      });
    }

    if (!address?.trim() || address.trim().length < 5) {
      return res.status(400).json({
        error: "Address must be at least 5 characters",
      });
    }

    if (!city?.trim()) {
      return res.status(400).json({
        error: "City is required",
      });
    }

    if (!governorate?.trim()) {
      return res.status(400).json({
        error: "governorate is required",
      });
    }

    let orderItems = [];
    let deleteCart = false;

    if (bodyItems && bodyItems.length > 0) {
      //order now
      orderItems = bodyItems;

      for (const item of orderItems) {
        if (!mongoose.Types.ObjectId.isValid(item.productId)) {
          return res.status(400).json({
            error: "Invalid product id",
          });
        }

        if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
          return res.status(400).json({
            error: "Invalid quantity",
          });
        }
      }
    } else {
      // user or visitor
      const cartFilter = userId ? { user: userId } : { visitor: visitorId };
      const cart = await Cart.findOne(cartFilter);

      if (!cart || cart.items.length === 0)
        return res.status(400).json({ error: "Cart is empty" });

      orderItems = cart.items.map((item) => ({
        productId: item.product,
        quantity: item.quantity,
      }));
      deleteCart = true;
    }

    const products = await Product.find({
      _id: { $in: orderItems.map((item) => item.productId) },
    });

    if (products.length !== orderItems.length) {
      return res.status(400).json({
        error: "One or more products not found",
      });
    }

    let totalPrice = 0;

    const formattedItems = orderItems.map((item) => {
      const product = products.find(
        (p) => p._id.toString() === item.productId.toString()
      );

      totalPrice += product.finalPrice * item.quantity;

      return {
        product: product._id,
        quantity: item.quantity,
        finalPrice: product.finalPrice,
      };
    });

    const order = new Order({
      orderNumber: genOrderNumber(),
      orderItems: formattedItems,
      totalPrice,
      customer: {
        firstName,
        lastName,
        phone,
        address,
        city,
        governorate,
      },
      trakingToken: crypto.randomBytes(32).toString("hex"),
      user: userId || null,
      visitorAccessToken: userId
        ? null
        : visitorId || crypto.randomBytes(32).toString("hex"),
    });

    await order.save();

    if (deleteCart) {
      if (userId) {
        await Cart.deleteOne({ user: userId });
      } else if (visitorId) {
        await Cart.deleteOne({ visitor: visitorId });
      }
    }

    const io = getIo();

    io.to("admins").emit("newOrder", order);

    return res.status(201).json({
      data: order,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      error: "Something went wrong, please try again later",
    });
  }
};

export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.userId }).sort("-createdAt");

    res.status(200).json({
      data: orders,
    });
  } catch (error) {
    return res.status(500).json({
      error: "Something went wrong, please try again later",
    });
  }
};

export const getOrderById = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      error: "order id not valid",
    });
  }
  try {
    const order = await Order.findById(id);

    if (!order) return res.status(404).json({ error: "Order not found" });

    if (
      req.role !== "admin" &&
      order.user?.toString() !== req.userId.toString()
    ) {
      return res.status(403).json({ error: "Access denied" });
    }

    res.status(200).json({
      data: order,
    });
  } catch (error) {
    return res.status(500).json({
      error: "Something went wrong, please try again later",
    });
  }
};

export const getAdminOrder = async (req, res) => {
  const {
    status,
    orderNumber,
    limit = 15,
    page = 1,
    sort = "-createdAt",
  } = req.query;

  let filter = {};

  if (status) filter.status = status;

  if (orderNumber) filter.orderNumber = { $regex: orderNumber, $options: "i" };

  const skip = (page - 1) * limit;

  try {
    const orders = await Order.find(filter).sort(sort).skip(skip).limit(+limit);

    const total = await Order.countDocuments(filter);

    res.status(200).json({
      data: { orders, total },
    });
  } catch (error) {
    return res.status(500).json({
      error: "Something went wrong, please try again later",
    });
  }
};

export const trackOrder = async (req, res) => {
  const orderNumber = req.query?.order || req.body?.orderNumber;

  const token = req.query?.trakingToken;

  const phone = req.body?.phone;

  if (!orderNumber) {
    return res.status(400).json({ error: "Order number required" });
  }
  try {
    const order = await Order.findOne({ orderNumber });

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    if (token) {
      if (order.trakingToken !== token) {
        return res.status(403).json({ error: "Invalid tracking link" });
      }
    } else {
      if (!phone || order.customer.phone !== phone) {
        return res.status(403).json({ error: "Invalid phone number" });
      }
    }

    return res.json({
      orderNumber: order.orderNumber,
      status: order.status,
      totalPrice: order.totalPrice,
      items: order.orderItems,
      statusHistory: order.statusHistory.map((h) => ({
        status: h.status,
        at: h.at,
      })),
    });
  } catch (error) {
    return res.status(500).json({
      error: "Something went wrong, please try again later",
    });
  }
};

export const updateOrderStatus = async (req, res) => {
  const ORDER_STATUS = {
    PENDING: "pending",
    CONFIRMED: "confirmed",
    SHIPPED: "shipped",
    DELIVERED: "delivered",
    CANCELLED: "cancelled",
  };

  const { id } = req.params;
  const { status, note } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: "Invalid order id" });
  }

  const allowedStatus = Object.values(ORDER_STATUS);

  if (!allowedStatus.includes(status)) {
    return res.status(400).json({ error: "Invalid status" });
  }

  try {
    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    if (
      [ORDER_STATUS.DELIVERED, ORDER_STATUS.CANCELLED].includes(order.status)
    ) {
      return res.status(400).json({ error: "Order is closed" });
    }

    const allowedTransition = {
      pending: ["confirmed", "cancelled"],
      confirmed: ["shipped", "cancelled"],
      shipped: ["delivered", "cancelled"],
    };

    if (!allowedTransition[order.status]?.includes(status)) {
      return res.status(400).json({ message: "Invalid status transition" });
    }

    order.status = status;

    order.statusHistory.push({
      status,
      note: note || `Status changed to ${status}`,
      changedBy: req.userId,
    });

    await order.save();

    res.status(200).json({
      data: order,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      error: "Something went wrong, please try again later",
    });
  }
};
