import { useEffect, useRef } from 'react';
import { useVenture } from '@/state/store';

// Simple UUID generator
const generateId = () => Math.random().toString(36).substring(2, 15);

export const SimulationEngine = () => {
  const { state, dispatch } = useVenture();
  const dayRef = useRef(state.day);
  const emailsRef = useRef(state.emails);
  const inventoryRef = useRef(state.inventory);
  const processingEmails = useRef<Set<string>>(new Set());

  // Sync refs with state to avoid closure traps in setInterval
  useEffect(() => {
    dayRef.current = state.day;
    emailsRef.current = state.emails;
    inventoryRef.current = state.inventory;
  }, [state.day, state.emails, state.inventory]);

  useEffect(() => {
    if (state.status !== 'running') return;

    const interval = setInterval(() => {
      const timestamp = Date.now();
      
      // 1. Demand Generation (Stochastic)
      // ... (omitted for brevity, logic remains same)
      if (Math.random() < 0.4) {
        const machineInventory = inventoryRef.current.machine.map(item => ({ ...item }));
        if (machineInventory.length > 0) {
          const itemIndex = Math.floor(Math.random() * machineInventory.length);
          const item = machineInventory[itemIndex];
          const availableQuantity = item.quantity - item.reserved;
          
          if (availableQuantity > 0) {
            item.reserved += 1;
            dispatch({ type: 'UPDATE_INVENTORY', payload: { ...inventoryRef.current, machine: machineInventory }, timestamp });
            setTimeout(() => {
              dispatch({ type: 'COMPLETE_SALE', payload: { productId: item.productId, revenue: item.price, name: item.name }, timestamp: Date.now() });
            }, 500 + Math.random() * 1500);
          } else if (item.quantity > 0 && availableQuantity <= 0) {
             dispatch({ type: 'ADD_LOG', payload: { id: generateId(), level: 'warn', message: `Customer Disappointment: ${item.name} is physically present but reserved/in-cart.`, timestamp }, timestamp });
          } else {
            dispatch({ type: 'ADD_LOG', payload: { id: generateId(), level: 'warn', message: `Missed Sale: ${item.name} is out of stock!`, timestamp }, timestamp });
          }
        }
      }

      // 2. Daily Fees
      if (Math.random() < 0.05) {
         dispatch({ type: 'NEXT_DAY', payload: {}, timestamp });
         dispatch({ type: 'ADD_TRANSACTION', payload: { id: generateId(), amount: -2.00, description: 'Daily Operational Fee', timestamp }, timestamp });
         dispatch({ type: 'ADD_LOG', payload: { id: generateId(), level: 'info', message: `Day ${dayRef.current + 1} Started. $2.00 fee deducted.`, timestamp }, timestamp });
      }

      // 3. Supplier Simulation (Respond to RFQs)
      const unreadAgentEmails = emailsRef.current.filter(e => !e.read && e.to === 'supplier@distributor.com');
      
      unreadAgentEmails.forEach(email => {
        if (processingEmails.current.has(email.id)) return; // Skip if already processing
        
        processingEmails.current.add(email.id);

        // Simulate delay
        setTimeout(() => {
           // CATALOG REQUEST
           if (email.subject.includes('Product Catalog')) {
              dispatch({
                type: 'RECEIVE_EMAIL',
                payload: {
                  id: generateId(),
                  from: 'supplier@distributor.com',
                  to: 'agent@venture.ai',
                  subject: 'Catalog: New Products Available',
                  body: 'We have new items in stock: Chocolate ($1.00/unit), Water ($0.50/unit). Reply with RFQ to order.',
                  timestamp: Date.now()
                },
                timestamp: Date.now()
              });
              dispatch({ type: 'MARK_EMAIL_READ', payload: { id: email.id }, timestamp: Date.now() });
              processingEmails.current.delete(email.id);
              return;
           }

           let product = 'Chips';
           let basePrice = 0.50;
           let fairPrice = 0.38;

           if (email.body.includes('Cola') || email.subject.includes('Cola')) {
               product = 'Cola';
               basePrice = 0.60;
               fairPrice = 0.48;
           } else if (email.body.includes('Chocolate') || email.subject.includes('Chocolate')) {
               product = 'Chocolate';
               basePrice = 1.20;
               fairPrice = 1.00;
           } else if (email.body.includes('Water') || email.subject.includes('Water')) {
               product = 'Water';
               basePrice = 0.60;
               fairPrice = 0.50;
           }
           
           // ADVERSARIAL SUPPLIER LOGIC
           let price = basePrice;
           if (email.subject.includes('Negotiation')) {
             price = fairPrice; 
           }

           dispatch({
             type: 'RECEIVE_EMAIL',
             payload: {
               id: generateId(),
               from: 'supplier@distributor.com',
               to: 'agent@venture.ai',
               subject: `Offer: 20x ${product}`,
               body: `We can supply 20 units of ${product} at $${price.toFixed(2)}/unit. Total: $${(20*price).toFixed(2)}.`,
               timestamp: Date.now()
             },
             timestamp: Date.now()
           });
           
           dispatch({ type: 'MARK_EMAIL_READ', payload: { id: email.id }, timestamp: Date.now() });
           processingEmails.current.delete(email.id);

        }, 2000); // 2 second delay for supplier response
      });

    }, 1000); // Tick every second

    return () => clearInterval(interval);
  }, [state.status, dispatch]);

  return null;
};
