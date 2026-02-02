import { Expense, User, ApiResponse } from '../types';

// Mock Data for Demo Mode
let MOCK_DATA: Expense[] = [
  { id: 1, date: new Date().toISOString().split('T')[0], time: '09:30', amount: 1500.00, description: 'Vendor Payment - Stationery', category: 'Supplies', addedBy: 'admin' },
  { id: 2, date: new Date(Date.now() - 86400000).toISOString().split('T')[0], time: '14:15', amount: 450.50, description: 'Team Lunch', category: 'Food', addedBy: 'admin' },
  { id: 3, date: new Date(Date.now() - 172800000).toISOString().split('T')[0], time: '11:00', amount: 2500.00, description: 'Cab Services - Client Visit', category: 'Travel', addedBy: 'staff1' },
  { id: 4, date: new Date(Date.now() - 259200000).toISOString().split('T')[0], time: '16:45', amount: 120.00, description: 'Pantry Supplies', category: 'Food', addedBy: 'admin' },
];

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export class ApiService {
  private useServer: boolean;
  private baseUrl: string;

  constructor(useServer: boolean, baseUrl: string) {
    this.useServer = useServer;
    this.baseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
  }

  updateConfig(useServer: boolean, baseUrl: string) {
    this.useServer = useServer;
    this.baseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
  }

  async login(username: string, password: string): Promise<ApiResponse<User>> {
    if (this.useServer) {
      try {
        const response = await fetch(`${this.baseUrl}/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password })
        });
        if (!response.ok) throw new Error('Login failed');
        const data = await response.json();
        return { success: true, data: { username, isAdmin: username === 'admin', token: data.token } };
      } catch (error) {
        return { success: false, error: 'Connection failed or invalid credentials' };
      }
    } else {
      // Demo Mode
      await delay(500);
      if (username === 'admin' && password === 'admin123') {
        return { success: true, data: { username: 'admin', isAdmin: true } };
      }
      return { success: false, error: 'Invalid credentials (Demo: admin/admin123)' };
    }
  }

  async getExpenses(): Promise<ApiResponse<Expense[]>> {
    if (this.useServer) {
      try {
        const response = await fetch(`${this.baseUrl}/expenses`);
        if (!response.ok) throw new Error('Failed to fetch');
        const data = await response.json();
        return { success: true, data: data };
      } catch (error) {
        return { success: false, error: 'Failed to connect to server' };
      }
    } else {
      await delay(500);
      return { success: true, data: [...MOCK_DATA] };
    }
  }

  async addExpense(expense: Omit<Expense, 'id'>): Promise<ApiResponse<Expense>> {
    if (this.useServer) {
      try {
        const response = await fetch(`${this.baseUrl}/expenses`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(expense)
        });
        if (!response.ok) throw new Error('Failed to save');
        const data = await response.json();
        return { success: true, data };
      } catch (error) {
        return { success: false, error: 'Could not save to server' };
      }
    } else {
      await delay(500);
      const newExpense = { ...expense, id: Date.now() };
      MOCK_DATA = [newExpense, ...MOCK_DATA];
      return { success: true, data: newExpense };
    }
  }
}