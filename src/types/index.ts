export interface Driver {
    _id?: string;
    id: string;
    name: string;
    currentShiftHours: number;
    past7DayWorkHours: number[];
    createdAt?: Date;
    updatedAt?: Date;
  }
  
  export interface Route {
    _id?: string;
    id: string;
    distance: number;
    trafficLevel: 'Low' | 'Medium' | 'High';
    baseTime: number; // in minutes
    createdAt?: Date;
    updatedAt?: Date;
  }
  
  export interface Order {
    _id?: string;
    id: string;
    valueRs: number;
    assignedRoute: string;
    deliveryTimestamp?: Date;
    assignedDriver?: string;
    actualDeliveryTime?: number;
    status: 'pending' | 'assigned' | 'delivered' | 'late';
    createdAt?: Date;
    updatedAt?: Date;
  }
  
  export interface SimulationInput {
    availableDrivers: number;
    routeStartTime: string; // HH:MM format
    maxHoursPerDriver: number;
  }
  
  export interface SimulationResult {
    _id?: string;
    totalProfit: number;
    efficiencyScore: number;
    onTimeDeliveries: number;
    lateDeliveries: number;
    fuelCostBreakdown: {
      baseCost: number;
      surcharge: number;
      total: number;
    };
    deliveryBreakdown: {
      onTime: Order[];
      late: Order[];
    };
    driverUtilization: {
      driverId: string;
      hoursWorked: number;
      ordersDelivered: number;
    }[];
    timestamp: Date;
    simulationParams: SimulationInput;
  }
  
  export interface User {
    _id?: string;
    email: string;
    password: string;
    role: 'manager';
    createdAt?: Date;
    updatedAt?: Date;
  }
  
  export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    message?: string;
    error?: string;
  }
  
  export interface JwtPayload {
    userId: string;
    email: string;
    role: string;
  }