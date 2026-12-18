import Order from "../models/Order.js";
import Product from "../models/Product.js";
import mongoose from "mongoose";


export const placeOrder = async (req, res, next) => {
  const updatedProducts = [];

  try {
    const { products } = req.body;

    if (!Array.isArray(products) || products.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Products are required",
      });
    }

    const quantityMap = new Map();

   
    for (const item of products) {
      if (
        !mongoose.isValidObjectId(item.productId) ||
        !Number.isInteger(item.quantity) ||
        item.quantity <= 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid product ID or quantity",
        });
      }

      const id = item.productId.toString();

      quantityMap.set(id, (quantityMap.get(id) || 0) + item.quantity);
    }

    const orderProducts = [];
    let totalAmount = 0;

    
    for (const [productId, quantity] of quantityMap) {
      const product = await Product.findOneAndUpdate(
        {
          _id: productId,
          stock: { $gte: quantity },
        },
        {
          $inc: { stock: -quantity },
        },
        {
          new: true,
        },
      );

      if (!product) {
        throw new Error("Product not found or insufficient stock");
      }

      updatedProducts.push({
        productId: product._id,
        quantity,
      });

      const itemTotal = product.price * quantity;

      totalAmount += itemTotal;

      orderProducts.push({
        productId: product._id,
        quantity,
        price: product.price,
      });
    }


    const order = await Order.create({
      userId: req.user.id,
      products: orderProducts,
      totalAmount,
      status: "Pending",
    });

    res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order,
    });
  } catch (error) {
    
    for (const item of updatedProducts) {
      try {
        await Product.updateOne(
          { _id: item.productId },
          {
            $inc: { stock: item.quantity },
          },
        );
      } catch (restoreError) {
        console.error("Stock restore failed:", restoreError.message);
      }
    }

    if (
      error.message.includes("insufficient stock") ||
      error.message.includes("Product not found")
    ) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  }
};

export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({
      userId: req.user.id,
    })
      .populate("products.productId", "name category")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      total: orders.length,
      orders,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find()
      .populate("userId", "name email")
      .populate("products.productId", "name category")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      total: orders.length,
      orders,
    });
  } catch (error) {
    next(error);
  }
};


export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const allowedStatus = ["Pending", "Processing", "Completed", "Cancelled"];

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    if (!allowedStatus.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status",
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (order.status === "Cancelled") {
      return res.status(400).json({
        success: false,
        message: "Cancelled order cannot be updated",
      });
    }

    if (order.status === "Completed") {
      return res.status(400).json({
        success: false,
        message: "Completed order cannot be updated",
      });
    }

   
    if (status === "Cancelled") {
      for (const item of order.products) {
        await Product.updateOne(
          { _id: item.productId },
          {
            $inc: { stock: item.quantity },
          },
        );
      }
    }

    order.status = status;

    await order.save();

    res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      order,
    });
  } catch (error) {
    next(error);
  }
};
