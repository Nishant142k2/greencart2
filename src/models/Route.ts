import { Route } from '../types';
import { Schema, model, models } from 'mongoose';
const RouteSchema = new Schema<Route>({
  id: { type: String, required: true, unique: true },
  distance: { type: Number, required: true, min: 0 },
  trafficLevel: { 
    type: String, 
    required: true, 
    enum: ['Low', 'Medium', 'High']
  },
  baseTime: { type: Number, required: true, min: 0 }
}, {
  timestamps: true
});

export const RouteModel = models.Route || model<Route>('Route', RouteSchema);