import { Expense, User, ApiResponse } from '../types';
import { db, auth } from './firebase';
import { collection, addDoc, query, where, onSnapshot, orderBy, Timestamp } from 'firebase/firestore';
import { signInWithEmailAndPassword, signOut, UserCredential } from 'firebase/auth';

// Mock Data for Demo Mode
let MOCK_DATA: Expense[] = [
  { id: '1', date: new Date().toISOString().split('T')[0], time: '09:30', amount: 1500.00, description: 'Vendor Payment - Stationery', category: 'Supplies', addedBy: 'admin' },
  { id: '2', date: new Date(Date.now() - 86400000).toISOString().split('T')[0], time: '14:15', amount: 450.50, description: 'Team Lunch', category: 'Food', addedBy: 'admin' },
];

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export class ApiService {
  private useServer: boolean;
  private baseUrl: string;

  constructor(useServer: boolean, baseUrl: string) {
    this.useServer = useServer;
    this.baseUrl = baseUrl;
  }

  updateConfig(useServer: boolean, baseUrl: string) {
    this.useServer = useServer;
    this.baseUrl = baseUrl;
  }

  async login(username: string, password: string): Promise<ApiResponse<User>> {
    if (this.useServer) {
      try {
        // Assuming username is email for Firebase, or we need to map it. 
        // For simplicity, let's assume the user enters an email or we fake an email for "admin"
        const email = username.includes('@') ? username : `${username}@company.com`;

        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        return {
          success: true,
          data: {
            username: userCredential.user.email?.split('@')[0] || username,
            isAdmin: true, // simplified
            token: await userCredential.user.getIdToken()
          }
        };
      } catch (error: any) {
        console.error("Login error", error);
        return { success: false, error: error.message || 'Connection failed or invalid credentials' };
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

  async logout(): Promise<void> {
    if (this.useServer) {
      await signOut(auth);
    }
  }

  // Real-time subscription
  subscribeToExpenses(username: string, onData: (data: Expense[]) => void): () => void {
    if (this.useServer) {
      const q = query(
        collection(db, 'expenses'),
        // where('addedBy', '==', username), // Optional: Filter by user
        orderBy('date', 'desc')
      );

      return onSnapshot(q, (snapshot) => {
        const expenses = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        } as Expense));
        onData(expenses);
      });
    } else {
      // Demo Mode - just return mock data once
      setTimeout(() => onData([...MOCK_DATA]), 500);
      return () => { };
    }
  }

  // Keep for compatibility if needed, but we prefer subscribe
  async getExpenses(): Promise<ApiResponse<Expense[]>> {
    return { success: true, data: [] };
  }

  async addExpense(expense: Omit<Expense, 'id'>): Promise<ApiResponse<Expense>> {
    if (this.useServer) {
      try {
        const docRef = await addDoc(collection(db, 'expenses'), expense);
        return { success: true, data: { ...expense, id: docRef.id } };
      } catch (error: any) {
        return { success: false, error: error.message };
      }
    } else {
      await delay(500);
      const newExpense = { ...expense, id: Date.now().toString() };
      MOCK_DATA = [newExpense, ...MOCK_DATA];
      return { success: true, data: newExpense };
    }
  }
}