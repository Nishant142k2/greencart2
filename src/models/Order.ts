import { Order } from '../types';
import { Schema, model, models } from 'mongoose';
const OrderSchema = new Schema<Order>({
  id: { type: String, required: true, unique: true },
  valueRs: { type: Number, required: true, min: 0 },
  assignedRoute: { type: String, required: true },
  deliveryTimestamp: { type: Date },
  assignedDriver: { type: String },
  actualDeliveryTime: { type: Number },
  status: { 
    type: String, 
    required: true, 
    enum: ['pending', 'assigned', 'delivered', 'late'],
    default: 'pending'
  }
}, {
  timestamps: true
});

export const OrderModel = models.Order || model<Order>('Order', OrderSchema);