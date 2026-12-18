import Product from "../models/Product.js";
import mongoose from "mongoose";


export const getProducts = async (req, res, next) => {
  try {
    const products = await Product.find().sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      total: products.length,
      products,
    });
  } catch (error) {
    next(error);
  }
};


export const addProduct = async (req, res, next) => {
  try {
    const { name, price, stock, category } = req.body;

    if (!name || price === undefined || stock === undefined || !category) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (
      typeof name !== "string" ||
      typeof category !== "string" ||
      !name.trim() ||
      !category.trim() ||
      typeof price !== "number" ||
      !Number.isFinite(price) ||
      price <= 0 ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid product details",
      });
    }

    const product = await Product.create({
      name: name.trim(),
      price,
      stock,
      category: category.trim(),
    });

    res.status(201).json({
      success: true,
      message: "Product added successfully",
      product,
    });
  } catch (error) {
    next(error);
  }
};


export const updateProduct = async (req, res, next) => {
  try {
    const { name, price, stock, category } = req.body;

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    if (
      Object.keys(req.body).length === 0 ||
      (name !== undefined && (typeof name !== "string" || !name.trim())) ||
      (category !== undefined &&
        (typeof category !== "string" || !category.trim())) ||
      (price !== undefined &&
        (typeof price !== "number" || !Number.isFinite(price) || price <= 0)) ||
      (stock !== undefined && (!Number.isInteger(stock) || stock < 0))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid product details",
      });
    }

    const updateData = {};

    if (name !== undefined) updateData.name = name.trim();
    if (price !== undefined) updateData.price = price;
    if (stock !== undefined) updateData.stock = stock;
    if (category !== undefined) updateData.category = category.trim();

    const product = await Product.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    next(error);
  }
};


export const deleteProduct = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
