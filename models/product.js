import mongoose from "mongoose";

const productSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name Is Required"],
    },
    description: {
      type: String,
      required: [true, "description Is Required"],
    },
    price: {
      type: Number,
      required: [true, "price Is Required"],
    },
    discount: {
      type: Number,
      default: 0,
    },
    finalPrice: {
      type: Number,
    },
    isOnSale: {
      type: Boolean,
      default: false,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    images: [
      {
        url: { type: String, required: true },
        filename: { type: String, required: true },
      },
    ],
    quantity: {
      type: Number,
      default: null,
    },
    inStock: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    soldCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

productSchema.pre("save", function () {
  if (this.discount != null && Number(this.discount) > 0) {
    this.isOnSale = true;
    this.finalPrice = this.price - (this.price * this.discount) / 100;
  } else {
    this.isOnSale = false;
    this.finalPrice = this.price;
  }
});

productSchema.pre("save", function () {
  if (this.quantity !== null) {
    this.inStock = this.quantity > 0;
  }
});

const Product = mongoose.model("Product", productSchema);

export default Product;
