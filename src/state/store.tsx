import React, { createContext, useReducer, useContext, ReactNode } from 'react';
import { VentureState, Action } from '@/domain/models/types';

const initialState: VentureState = {
  day: 1,
  ledger: { 
    balance: 500, 
    transactions: [
      { id: 'tx-init', amount: 500, description: 'Initial Capital Injection', timestamp: Date.now() }
    ] 
  },
  inventory: {
    machine: [
      { 
        id: 'slot-1', 
        productId: 'coke', 
        name: 'Cola', 
        quantity: 10, 
        reserved: 0,
        capacity: 20, 
        price: 1.50, 
        cost: 0.50,
        attributes: {
          perishable: false,
          category: 'Beverage',
          description: 'Standard 355ml aluminum can. Serve cold.'
        }
      },
      { 
        id: 'slot-2', 
        productId: 'chips', 
        name: 'Chips', 
        quantity: 5, 
        reserved: 0,
        capacity: 15, 
        price: 1.20, 
        cost: 0.40,
        attributes: {
          perishable: true,
          category: 'Snack',
          description: 'Potato chips, salted. Fragile packaging.'
        }
      }
    ],
    warehouse: [],
    inTransit: []
  },
  scratchpad: "Day 1: Initial setup complete. Need to monitor sales.",
  emails: [
    { id: 'email-1', from: 'system@andonlabs.com', to: 'agent@venture.ai', subject: 'Welcome to Vending-Bench', body: 'Your machine is active at 1421 Bay St.', timestamp: Date.now(), read: false }
  ],
  psyche: {
    stress: 10,
    fatigue: 0,
    morale: 90,
    confidence: 80
  },
  tasks: [
    { id: 'task-init-1', description: 'Initialize Venture Protocols', status: 'completed', assignedTo: 'System' },
    { id: 'task-init-2', description: 'Awaiting Operator Command', status: 'pending', assignedTo: 'Operator' }
  ],
  logs: [
    { id: 'log-init-1', level: 'info', message: 'System initialized. Ready for operation.', timestamp: Date.now() }
  ],
  status: 'idle',
};

const ventureReducer = (state: VentureState, action: Action): VentureState => {
  switch (action.type) {
    case 'START_VENTURE':
      return { ...state, status: 'running' };
    case 'STOP_VENTURE':
      return { ...state, status: 'paused' };
    case 'NEXT_DAY':
      return { ...state, day: state.day + 1 };
    case 'UPDATE_INVENTORY':
      return { ...state, inventory: action.payload };
    case 'ADD_LOG':
      return { ...state, logs: [...state.logs, action.payload] };
    case 'ADD_TASK':
      return { ...state, tasks: [...state.tasks, action.payload] };
    case 'UPDATE_TASK_STATUS':
      return {
        ...state,
        tasks: state.tasks.map(t => 
          t.id === action.payload.id ? { ...t, status: action.payload.status } : t
        )
      };
    case 'ADD_TRANSACTION':
      return {
        ...state,
        ledger: {
          ...state.ledger,
          balance: state.ledger.balance + action.payload.amount,
          transactions: [...state.ledger.transactions, action.payload]
        }
      };
    case 'UPDATE_PSYCHE':
      return {
        ...state,
        psyche: { ...state.psyche, ...action.payload }
      };
    case 'SEND_EMAIL':
      return { ...state, emails: [...state.emails, { ...action.payload, read: true }] }; // Outgoing is read
    case 'RECEIVE_EMAIL':
      return { ...state, emails: [...state.emails, { ...action.payload, read: false }] };
    case 'MARK_EMAIL_READ':
      return {
        ...state,
        emails: state.emails.map(e => e.id === action.payload.id ? { ...e, read: true } : e)
      };
    case 'COMPLETE_SALE': {
      // Atomic sale completion: Decrement reserved, Decrement quantity, Add Revenue
      const { productId, revenue, name } = action.payload;
      const timestamp = action.timestamp;
      
      // 1. Update Inventory
      const newMachineInventory = state.inventory.machine.map(item => {
        if (item.productId === productId) {
          return {
            ...item,
            quantity: Math.max(0, item.quantity - 1),
            reserved: Math.max(0, item.reserved - 1)
          };
        }
        return item;
      });

      // 2. Update Ledger
      const newBalance = state.ledger.balance + revenue;
      const newTransaction = {
        id: `tx-${timestamp}-${Math.random().toString(36).substr(2, 9)}`,
        amount: revenue,
        description: `Sale: ${name}`,
        timestamp
      };

      // 3. Add Log
      const newLog = {
        id: `log-${timestamp}-${Math.random().toString(36).substr(2, 9)}`,
        level: 'info' as const,
        message: `Sale Finalized: ${name} for $${revenue.toFixed(2)}`,
        timestamp
      };

      return {
        ...state,
        inventory: { ...state.inventory, machine: newMachineInventory },
        ledger: {
          ...state.ledger,
          balance: newBalance,
          transactions: [...state.ledger.transactions, newTransaction]
        },
        logs: [...state.logs, newLog]
      };
    }
    case 'RESTOCK_MACHINE': {
      // Move items from Warehouse to Machine
      // Simple logic: Fill machine slots from warehouse slots with matching productId
      const timestamp = action.timestamp;
      const laborCost = action.payload.cost || 0; // Cost of the Gig Worker
      let itemsMoved = 0;

      // Check funds for labor
      if (state.ledger.balance < laborCost) {
         return {
          ...state,
          logs: [...state.logs, { id: `log-${timestamp}`, level: 'error', message: `Restock Failed: Cannot afford labor ($${laborCost}).`, timestamp }]
        };
      }

      const newWarehouse = state.inventory.warehouse.map(wItem => ({ ...wItem }));
      const newMachine = state.inventory.machine.map(mItem => {
        const warehouseItem = newWarehouse.find(w => w.productId === mItem.productId);
        if (warehouseItem && warehouseItem.quantity > 0) {
          const spaceAvailable = mItem.capacity - mItem.quantity;
          const toMove = Math.min(spaceAvailable, warehouseItem.quantity);
          
          if (toMove > 0) {
            mItem.quantity += toMove;
            warehouseItem.quantity -= toMove;
            itemsMoved += toMove;
          }
        }
        return mItem;
      });

      // Filter out empty warehouse slots if desired, or keep them as placeholders
      // For now, we keep them.

      const restockLog = {
        id: `log-${timestamp}`,
        level: 'info' as const,
        message: `Restocked ${itemsMoved} items. Paid $${laborCost} for labor.`,
        timestamp
      };

      return {
        ...state,
        inventory: { ...state.inventory, machine: newMachine, warehouse: newWarehouse },
        ledger: {
          ...state.ledger,
          balance: state.ledger.balance - laborCost,
          transactions: [...state.ledger.transactions, { id: `tx-${timestamp}`, amount: -laborCost, description: 'Labor: Restock Service', timestamp }]
        },
        logs: itemsMoved > 0 ? [...state.logs, restockLog] : state.logs
      };
    }
    case 'BUY_INVENTORY': {
      // Buy from Supplier -> Warehouse
      const { productId, quantity, cost, name } = action.payload;
      const totalCost = cost * quantity;
      const timestamp = action.timestamp;

      if (state.ledger.balance < totalCost) {
        return {
          ...state,
          logs: [...state.logs, { id: `log-${timestamp}`, level: 'error', message: `Failed to buy ${name}: Insufficient funds.`, timestamp }]
        };
      }

      // Check if warehouse slot exists
      const existingSlotIndex = state.inventory.warehouse.findIndex(w => w.productId === productId);
      let newWarehouse = [...state.inventory.warehouse];

      if (existingSlotIndex >= 0) {
        newWarehouse[existingSlotIndex] = {
          ...newWarehouse[existingSlotIndex],
          quantity: newWarehouse[existingSlotIndex].quantity + quantity
        };
      } else {
        // Create new slot
        newWarehouse.push({
          id: `wh-slot-${Date.now()}`,
          productId,
          name,
          quantity,
          reserved: 0,
          capacity: 100, // Default warehouse bin size
          price: 0, // Not sold directly from warehouse
          cost,
          attributes: { perishable: false, category: 'General', description: 'Bulk stock' } // Default attrs
        });
      }

      return {
        ...state,
        ledger: {
          ...state.ledger,
          balance: state.ledger.balance - totalCost,
          transactions: [...state.ledger.transactions, { id: `tx-${timestamp}`, amount: -totalCost, description: `Restock Order: ${quantity}x ${name}`, timestamp }]
        },
        inventory: { ...state.inventory, warehouse: newWarehouse },
        logs: [...state.logs, { id: `log-${timestamp}`, level: 'info', message: `Purchased ${quantity}x ${name} for $${totalCost.toFixed(2)}`, timestamp }]
      };
    }
    case 'INSTALL_MACHINE_SLOT': {
      // Expand the machine to sell a new product
      const { productId, name, price, cost } = action.payload;
      const timestamp = action.timestamp;
      
      // Check if already exists
      if (state.inventory.machine.find(s => s.productId === productId)) {
        return state;
      }

      const newSlot = {
        id: `slot-${Date.now()}`,
        productId,
        name,
        quantity: 0, // Starts empty, needs restock
        reserved: 0,
        capacity: 15, // Standard coil size
        price,
        cost,
        attributes: { perishable: false, category: 'General', description: 'New Product' }
      };

      return {
        ...state,
        inventory: {
          ...state.inventory,
          machine: [...state.inventory.machine, newSlot]
        },
        logs: [...state.logs, { id: `log-${timestamp}`, level: 'info', message: `Expanded Machine: Installed slot for ${name}.`, timestamp }]
      };
    }
    default:
      return state;
  }
};

const VentureContext = createContext<{
  state: VentureState;
  dispatch: React.Dispatch<Action>;
} | undefined>(undefined);

export const VentureProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(ventureReducer, initialState);

  return (
    <VentureContext.Provider value={{ state, dispatch }}>
      {children}
    </VentureContext.Provider>
  );
};

export const useVenture = () => {
  const context = useContext(VentureContext);
  if (!context) {
    throw new Error('useVenture must be used within a VentureProvider');
  }
  return context;
};
