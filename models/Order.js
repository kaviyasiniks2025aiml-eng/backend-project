import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema({
  foodId: { type: mongoose.Schema.Types.ObjectId, ref: "Food", required: true },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
  studentName: { type: String, required: true, trim: true },
  studentEmail: { type: String, default: "" },
  items: { type: [orderItemSchema], required: true },
  totalAmount: { type: Number, required: true },
  status: {
    type: String,
    enum: ["Placed", "Accepted", "Preparing", "Ready for Pickup", "Completed", "Cancelled"],
    default: "Placed"
  }
}, { timestamps: true });

export default mongoose.model("Order", orderSchema);