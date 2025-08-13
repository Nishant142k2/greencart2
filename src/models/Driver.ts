import mongoose, { Schema, model, models } from 'mongoose';
import { Driver } from '../types';

const DriverSchema = new Schema<Driver>({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  currentShiftHours: { type: Number, required: true, default: 0 },
  past7DayWorkHours: [{ type: Number, required: true }]
}, {
  timestamps: true
});

export const DriverModel = models.Driver || model<Driver>('Driver', DriverSchema);

// models/Route.ts
import { Route } from '../types';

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
