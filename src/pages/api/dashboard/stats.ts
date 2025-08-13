import { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from '../../../lib/database';
import { DriverModel } from '../../../models/Driver';
import { RouteModel } from '../../../models/Route';
import { OrderModel } from '../../../models/Order';
import { SimulationResultModel } from '../../../models/SimulationResult';
import { authenticate, AuthenticatedRequest, handleErrors } from '../../../lib/middleware';
import { ApiResponse } from '../../../types';

async function handler(req: AuthenticatedRequest, res: NextApiResponse<ApiResponse>) {
  if (req.method !== 'GET') {
    return res.status(405).json({
      success: false,
      error: 'Method not allowed'
    });
  }

  await dbConnect();

  // Get the latest simulation result for current stats
  const latestSimulation = await SimulationResultModel
    .findOne({})
    .sort({ timestamp: -1 });

  // Get basic counts
  const [driverCount, routeCount, orderCount] = await Promise.all([
    DriverModel.countDocuments({}),
    RouteModel.countDocuments({}),
    OrderModel.countDocuments({})
  ]);

  // Get order status breakdown
  const orderStatusCounts = await OrderModel.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);

  const statusBreakdown = {
    pending: 0,
    assigned: 0,
    delivered: 0,
    late: 0
  };

orderStatusCounts.forEach((item: { _id: keyof typeof statusBreakdown; count: number }) => {
    statusBreakdown[item._id] = item.count;
});

// Get route traffic breakdown
const routeTrafficCounts = await RouteModel.aggregate([
    {
        $group: {
            _id: '$trafficLevel',
            count: { $sum: 1 }
        }
    }
]);

const trafficBreakdown = {
    Low: 0,
    Medium: 0,
    High: 0
};

routeTrafficCounts.forEach((item: { _id: keyof typeof trafficBreakdown; count: number }) => {
    trafficBreakdown[item._id] = item.count;
});

  return res.status(200).json({
    success: true,
    data: {
      counts: {
        drivers: driverCount,
        routes: routeCount,
        orders: orderCount
      },
      orderStatusBreakdown: statusBreakdown,
      routeTrafficBreakdown: trafficBreakdown,
      latestSimulation: latestSimulation ? {
        totalProfit: latestSimulation.totalProfit,
        efficiencyScore: latestSimulation.efficiencyScore,
        onTimeDeliveries: latestSimulation.onTimeDeliveries,
        lateDeliveries: latestSimulation.lateDeliveries,
        timestamp: latestSimulation.timestamp
      } : null
    }
  });
}

export default handleErrors(authenticate(handler));