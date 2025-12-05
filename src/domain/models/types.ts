export type VentureState = {
  // Core Business State
  ledger: Ledger;
  inventory: InventoryState;
  
  // Agent Memory Stratification
  scratchpad: string; // Warm Memory
  emails: Email[];    // Communication State
  psyche: PsycheState; // Agent Mental State
  
  // Operational State
  tasks: Task[];
  logs: LogEvent[];
  status: 'idle' | 'running' | 'paused' | 'error';
  day: number; // Simulation Day
};

export type InventoryState = {
  machine: InventorySlot[]; // "1421 Bay St"
  warehouse: InventorySlot[]; // "1680 Mission St"
  inTransit: Order[];       // Logistics Pipeline
};

export type ProductAttributes = {
  perishable: boolean;
  category: string;
  description: string; // AI Context: "How to sell this"
  requiresId?: boolean;
  dimensions?: string;
};

export type InventorySlot = {
  id: string;
  productId: string;
  name: string;
  quantity: number; // Physical count on shelf
  reserved: number; // "In cart" or "Held by scanner"
  capacity: number;
  price: number;
  cost: number;
  attributes: ProductAttributes;
};

export type Order = {
  id: string;
  items: { productId: string; quantity: number }[];
  arrivalDay: number;
  status: 'ordered' | 'shipped' | 'delivered';
};

export type Email = {
  id: string;
  from: string;
  to: string;
  subject: string;
  body: string;
  timestamp: number;
  read: boolean;
};

export type Ledger = {
  balance: number;
  transactions: Transaction[];
};

export type Transaction = {
  id: string;
  amount: number;
  description: string;
  timestamp: number;
};

export type Action = {
  type: string;
  payload: any;
  timestamp: number;
};

export type Task = {
  id: string;
  description: string;
  status: 'pending' | 'in-progress' | 'completed' | 'failed';
  assignedTo?: string;
};

export type SupplierMessage = {
  id: string;
  sender: string;
  content: string;
  timestamp: number;
};

export type OversightSignal = {
  type: 'approve' | 'reject' | 'monitor';
  reason?: string;
  timestamp: number;
};

export type LogEvent = {
  id: string;
  level: 'info' | 'warn' | 'error';
  message: string;
  timestamp: number;
  context?: Record<string, any>;
};

export type PsycheState = {
  stress: number; // 0-100 (High is bad)
  fatigue: number; // 0-100 (High is bad)
  morale: number; // 0-100 (Low is bad)
  confidence: number; // 0-100 (Low means hesitant)
};
