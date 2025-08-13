import { Driver, Route, Order, SimulationInput, SimulationResult } from '../types';

export class SimulationEngine {
  private drivers: Driver[];
  private routes: Map<string, Route>;
  private orders: Order[];

  constructor(drivers: Driver[], routes: Route[], orders: Order[]) {
    this.drivers = drivers;
    this.routes = new Map(routes.map(r => [r.id, r]));
    this.orders = orders;
  }

  public runSimulation(params: SimulationInput): SimulationResult {
    // Validation
    this.validateSimulationParams(params);

    // Select available drivers
    const selectedDrivers = this.selectDrivers(params.availableDrivers);
    
    // Allocate orders to drivers
    const allocatedOrders = this.allocateOrdersToDrivers(selectedDrivers, params);
    
    // Calculate delivery times and apply business rules
    const processedOrders = this.processDeliveries(allocatedOrders, params.routeStartTime);
    
    // Calculate KPIs
    return this.calculateKPIs(processedOrders, selectedDrivers, params);
  }

  private validateSimulationParams(params: SimulationInput): void {
    if (params.availableDrivers <= 0 || params.availableDrivers > this.drivers.length) {
      throw new Error(`Available drivers must be between 1 and ${this.drivers.length}`);
    }

    if (params.maxHoursPerDriver <= 0 || params.maxHoursPerDriver > 24) {
      throw new Error('Max hours per driver must be between 1 and 24');
    }

    // Validate time format
    const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;
    if (!timeRegex.test(params.routeStartTime)) {
      throw new Error('Route start time must be in HH:MM format');
    }
  }

  private selectDrivers(count: number): Driver[] {
    // Sort drivers by least worked hours (past 7 days average)
    const sortedDrivers = [...this.drivers].sort((a, b) => {
      const avgA = a.past7DayWorkHours.reduce((sum, h) => sum + h, 0) / 7;
      const avgB = b.past7DayWorkHours.reduce((sum, h) => sum + h, 0) / 7;
      return avgA - avgB;
    });

    return sortedDrivers.slice(0, count);
  }

  private allocateOrdersToDrivers(drivers: Driver[], params: SimulationInput): Map<string, Order[]> {
    const allocation = new Map<string, Order[]>();
    drivers.forEach(d => allocation.set(d.id, []));

    // Sort orders by value (high-value orders first)
    const sortedOrders = [...this.orders].sort((a, b) => b.valueRs - a.valueRs);

    let driverIndex = 0;
    const driverWorkHours = new Map<string, number>();
    drivers.forEach(d => driverWorkHours.set(d.id, d.currentShiftHours));

    for (const order of sortedOrders) {
      const route = this.routes.get(order.assignedRoute);
      if (!route) continue;

      // Find driver with available capacity
      let assigned = false;
      for (let i = 0; i < drivers.length; i++) {
        const currentDriverIndex = (driverIndex + i) % drivers.length;
        const driver = drivers[currentDriverIndex];
        const currentHours = driverWorkHours.get(driver.id) || 0;
        
        // Estimate time needed for this delivery (base time + buffer)
        const estimatedTime = this.calculateDeliveryTime(route, driver) / 60; // Convert to hours
        
        if (currentHours + estimatedTime <= params.maxHoursPerDriver) {
          allocation.get(driver.id)!.push({
            ...order,
            assignedDriver: driver.id
          });
          driverWorkHours.set(driver.id, currentHours + estimatedTime);
          driverIndex = (currentDriverIndex + 1) % drivers.length;
          assigned = true;
          break;
        }
      }

      if (!assigned) {
        // If no driver can take the order, assign to the one with least hours
        const leastWorkedDriver = drivers.reduce((min, curr) => 
          (driverWorkHours.get(curr.id)! < driverWorkHours.get(min.id)!) ? curr : min
        );
        allocation.get(leastWorkedDriver.id)!.push({
          ...order,
          assignedDriver: leastWorkedDriver.id
        });
      }
    }

    return allocation;
  }

  private processDeliveries(allocation: Map<string, Order[]>, startTime: string): Order[] {
    const processedOrders: Order[] = [];
    const [startHour, startMinute] = startTime.split(':').map(Number);
    const startTimeMinutes = startHour * 60 + startMinute;

    for (const [driverId, orders] of allocation.entries()) {
      const driver = this.drivers.find(d => d.id === driverId)!;
      let currentTime = startTimeMinutes;

      for (const order of orders) {
        const route = this.routes.get(order.assignedRoute)!;
        const deliveryTime = this.calculateDeliveryTime(route, driver);
        
        currentTime += deliveryTime;
        
        // Determine if delivery is late
        const isLate = deliveryTime > (route.baseTime + 10);
        
        processedOrders.push({
          ...order,
          actualDeliveryTime: deliveryTime,
          status: isLate ? 'late' : 'delivered',
          deliveryTimestamp: new Date()
        });
      }
    }

    return processedOrders;
  }

  private calculateDeliveryTime(route: Route, driver: Driver): number {
    let baseTime = route.baseTime;
    
    // Apply driver fatigue rule
    const totalWorkHours = driver.past7DayWorkHours.reduce((sum, h) => sum + h, 0) / 7;
    if (totalWorkHours > 8) {
      baseTime *= 1.3; // 30% slower
    }

    return baseTime;
  }

  private calculateKPIs(orders: Order[], drivers: Driver[], params: SimulationInput): SimulationResult {
    const onTimeOrders = orders.filter(o => o.status === 'delivered');
    const lateOrders = orders.filter(o => o.status === 'late');
    
    let totalProfit = 0;
    let totalFuelBaseCost = 0;
    let totalFuelSurcharge = 0;

    // Calculate profits and costs
    for (const order of orders) {
      const route = this.routes.get(order.assignedRoute)!;
      
      // Base order value
      let orderProfit = order.valueRs;
      
      // Apply late delivery penalty
      if (order.status === 'late') {
        orderProfit -= 50;
      }
      
      // Apply high-value bonus
      if (order.valueRs > 1000 && order.status === 'delivered') {
        orderProfit += order.valueRs * 0.1;
      }
      
      // Calculate fuel costs
      const baseFuelCost = route.distance * 5;
      totalFuelBaseCost += baseFuelCost;
      
      const surcharge = route.trafficLevel === 'High' ? route.distance * 2 : 0;
      totalFuelSurcharge += surcharge;
      
      orderProfit -= (baseFuelCost + surcharge);
      totalProfit += orderProfit;
    }

    // Calculate efficiency score
    const efficiencyScore = orders.length > 0 ? 
      (onTimeOrders.length / orders.length) * 100 : 0;

    // Calculate driver utilization
    const driverUtilization = drivers.map(driver => {
      const driverOrders = orders.filter(o => o.assignedDriver === driver.id);
      const hoursWorked = driverOrders.reduce((total, order) => {
        const route = this.routes.get(order.assignedRoute)!;
        return total + (order.actualDeliveryTime || route.baseTime) / 60;
      }, 0);

      return {
        driverId: driver.id,
        hoursWorked: Math.round(hoursWorked * 100) / 100,
        ordersDelivered: driverOrders.length
      };
    });

    return {
      totalProfit: Math.round(totalProfit * 100) / 100,
      efficiencyScore: Math.round(efficiencyScore * 100) / 100,
      onTimeDeliveries: onTimeOrders.length,
      lateDeliveries: lateOrders.length,
      fuelCostBreakdown: {
        baseCost: Math.round(totalFuelBaseCost * 100) / 100,
        surcharge: Math.round(totalFuelSurcharge * 100) / 100,
        total: Math.round((totalFuelBaseCost + totalFuelSurcharge) * 100) / 100
      },
      deliveryBreakdown: {
        onTime: onTimeOrders,
        late: lateOrders
      },
      driverUtilization,
      timestamp: new Date(),
      simulationParams: params
    };
  }
}