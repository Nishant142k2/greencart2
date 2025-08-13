import { SimulationResult } from '../types';
import { Schema, model, models } from 'mongoose';
const SimulationResultSchema = new Schema<SimulationResult>({
  totalProfit: { type: Number, required: true },
  efficiencyScore: { type: Number, required: true },
  onTimeDeliveries: { type: Number, required: true },
  lateDeliveries: { type: Number, required: true },
  fuelCostBreakdown: {
    baseCost: { type: Number, required: true },
    surcharge: { type: Number, required: true },
    total: { type: Number, required: true }
  },
  deliveryBreakdown: {
    onTime: [Schema.Types.Mixed],
    late: [Schema.Types.Mixed]
  },
  driverUtilization: [{
    driverId: String,
    hoursWorked: Number,
    ordersDelivered: Number
  }],
  timestamp: { type: Date, default: Date.now },
  simulationParams: {
    availableDrivers: Number,
    routeStartTime: String,
    maxHoursPerDriver: Number
  }
}, {
  timestamps: true
});

export const SimulationResultModel = models.SimulationResult || 
  model<SimulationResult>('SimulationResult', SimulationResultSchema);
