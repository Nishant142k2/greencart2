import fs from 'fs' 
import path from 'path';
import { parse } from 'csv-parse';
import { Driver, Route, Order } from '../types';

export interface CSVData {
  drivers: Driver[];
  routes: Route[];
  orders: Order[];
}

export async function loadCSVData(csvFilePath: string): Promise<CSVData> {
  return new Promise((resolve, reject) => {
    const fullPath = path.join(process.cwd(), csvFilePath);
    
    if (!fs.existsSync(fullPath)) {
      reject(new Error(`CSV file not found: ${fullPath}`));
      return;
    }

    const results: any[] = [];
    
    fs.createReadStream(fullPath)
        .pipe(parse({ 
            columns: true, // Changed from headers to columns
            skip_empty_lines: true,
            cast: true
        }))
        .on('data', (data) => results.push(data))
        .on('end', () => {
        try {
          // Parse the CSV data based on expected structure
          const drivers: Driver[] = [];
          const routes: Route[] = [];
          const orders: Order[] = [];

          results.forEach((row) => {
            // Determine data type based on available fields
            if (row.name && row.currentShiftHours !== undefined) {
              // Driver data
              drivers.push({
                id: row.id || `DRV${String(drivers.length + 1).padStart(3, '0')}`,
                name: row.name,
                currentShiftHours: Number(row.currentShiftHours),
                past7DayWorkHours: row.past7DayWorkHours 
                  ? row.past7DayWorkHours.split(',').map(Number)
                  : Array(7).fill(0).map(() => Math.floor(Math.random() * 9) + 1)
              });
            } else if (row.distance && row.trafficLevel) {
              // Route data
              routes.push({
                id: row.id || `RT${String(routes.length + 1).padStart(3, '0')}`,
                distance: Number(row.distance),
                trafficLevel: row.trafficLevel,
                baseTime: Number(row.baseTime)
              });
            } else if (row.valueRs && row.assignedRoute) {
              // Order data
              orders.push({
                id: row.id || `ORD${String(orders.length + 1).padStart(3, '0')}`,
                valueRs: Number(row.valueRs),
                assignedRoute: row.assignedRoute,
                status: row.status || 'pending'
              });
            }
          });

          resolve({ drivers, routes, orders });
        } catch (error) {
          reject(error);
        }
      })
      .on('error', reject);
  });
}
