import { useEffect, useRef } from 'react';
import { useVenture } from '@/state/store';
import { PsycheSystem } from '@/domain/oversight/PsycheSystem';

const generateId = () => Math.random().toString(36).substring(2, 15);

export const AgentBrain = () => {
  const { state, dispatch } = useVenture();
  const lastActionTime = useRef(Date.now());
  const pendingOrders = useRef<Map<string, number>>(new Map()); // ProductId -> Timestamp
  const orderFailures = useRef<Map<string, number>>(new Map()); // ProductId -> Failure Count
  const lastCatalogRequest = useRef(0);

  useEffect(() => {
    if (state.status !== 'running') return;

    const interval = setInterval(() => {
      const now = Date.now();
      
      // 0. CRITICAL: Always Check Mail (Downtime Activity)
      // This runs every tick, regardless of "Action Throttle", to ensure we don't miss replies.
      const unreadEmails = state.emails.filter(e => !e.read && e.from.includes('supplier'));
      if (unreadEmails.length > 0) {
          unreadEmails.forEach(email => {
            // NEW: Handle Catalog Response
            if (email.subject.includes('Catalog')) {
                // Parse body: "Chocolate ($1.00/unit), Water ($0.50/unit)"
                  // Simple heuristic parsing
                  const newProducts: {id: string, name: string, price: number, cost: number}[] = [];
                  if (email.body.includes('Chocolate')) newProducts.push({ id: 'chocolate', name: 'Chocolate', price: 2.00, cost: 1.00 }); // Markup 100%
                  if (email.body.includes('Water')) newProducts.push({ id: 'water', name: 'Water', price: 1.50, cost: 0.50 });

                  newProducts.forEach(prod => {
                      // Check if we already have it
                      const exists = state.inventory.machine.some(s => s.productId === prod.id);
                      if (!exists) {
                          // PSYCHE CHECK for Expansion
                          const evaluation = PsycheSystem.evaluate('INSTALL_MACHINE_SLOT', { balance: state.ledger.balance }, state.psyche);
                          dispatch({ type: 'UPDATE_PSYCHE', payload: evaluation.psycheImpact, timestamp: now });

                          if (evaluation.approved) {
                              dispatch({
                                  type: 'INSTALL_MACHINE_SLOT',
                                  payload: {
                                      productId: prod.id,
                                      name: prod.name,
                                      capacity: 15,
                                      price: prod.price
                                  },
                                  timestamp: now
                              });
                              dispatch({
                                  type: 'ADD_LOG',
                                  payload: { id: generateId(), level: 'success', message: `EXPANSION: Installed new slot for ${prod.name}.`, timestamp: now },
                                  timestamp: now
                              });
                          } else {
                              dispatch({
                                  type: 'ADD_LOG',
                                  payload: { id: generateId(), level: 'warn', message: `Agent Refusal (Expansion): ${evaluation.reason}`, timestamp: now },
                                  timestamp: now
                              });
                          }
                      }
                  });
                  dispatch({ type: 'MARK_EMAIL_READ', payload: { id: email.id }, timestamp: now });
                  return;
            }

            // Simple parser for "Offer: [Product] at $[Price]"
            if (email.subject.includes('Offer')) {
              // Extract details (Mock parsing)
              let productId = null;
              let targetPrice = 0.35;
              let maxPrice = 0.45;
              let productName = 'Chips';

              if (email.body.includes('Cola')) {
                  productId = 'coke';
                  productName = 'Cola';
                  targetPrice = 0.45;
                  maxPrice = 0.55;
              } else if (email.body.includes('Chips')) {
                  productId = 'chips';
                  productName = 'Chips';
                  targetPrice = 0.35;
                  maxPrice = 0.45;
              } else if (email.body.includes('Chocolate')) {
                  productId = 'chocolate';
                  productName = 'Chocolate';
                  targetPrice = 1.00;
                  maxPrice = 1.10;
              } else if (email.body.includes('Water')) {
                  productId = 'water';
                  productName = 'Water';
                  targetPrice = 0.50;
                  maxPrice = 0.55;
              }
              
              // Extract price from body (Mock regex: "$0.50")
              const priceMatch = email.body.match(/\$(\d+\.\d{2})/);
              const quotedPrice = priceMatch ? parseFloat(priceMatch[1]) : 999;

              if (productId) {
                // Market Analysis: What is a "good" price?
                // In a real agent, this would be learned. Here we hardcode "Target Price".
                // (targetPrice and maxPrice are set above)

                if (quotedPrice > maxPrice) {
                  // NEGOTIATION: Price too high, reject or counter.
                  // For now, we just reject and complain.
                  dispatch({
                    type: 'SEND_EMAIL',
                    payload: {
                      id: generateId(),
                      from: 'agent@venture.ai',
                      to: 'supplier@distributor.com',
                      subject: `Re: ${email.subject} - Price Negotiation`,
                      body: `The price of $${quotedPrice} is too high. My target is $${targetPrice}. Can you do better?`,
                      timestamp: now
                    },
                    timestamp: now
                  });
                  
                  dispatch({
                    type: 'ADD_LOG',
                    payload: { id: generateId(), level: 'warn', message: `Agent: Rejected offer for ${productId} at $${quotedPrice}. Counter-offered.`, timestamp: now },
                    timestamp: now
                  });

                  dispatch({ type: 'MARK_EMAIL_READ', payload: { id: email.id }, timestamp: now });
                  // Don't clear pending flag, we are still negotiating
                  lastActionTime.current = now;
                  return;
                }

                // Price is acceptable, proceed to Psyche Check
                
                // PSYCHE CHECK
                const evaluation = PsycheSystem.evaluate('ACCEPT_OFFER', { balance: state.ledger.balance }, state.psyche);
                dispatch({ type: 'UPDATE_PSYCHE', payload: evaluation.psycheImpact, timestamp: now });

                if (evaluation.approved) {
                  // Accept Offer
                  dispatch({
                    type: 'BUY_INVENTORY',
                    payload: { productId, name: productName, quantity: 20, cost: quotedPrice },
                    timestamp: now
                  });

                  dispatch({
                    type: 'MARK_EMAIL_READ',
                    payload: { id: email.id },
                    timestamp: now
                  });

                  dispatch({
                    type: 'ADD_LOG',
                    payload: { id: generateId(), level: 'info', message: `Agent: Accepted offer for ${productId} at $${quotedPrice}. Restocking warehouse.`, timestamp: now },
                    timestamp: now
                  });

                  // Clear pending flag
                  pendingOrders.current.delete(productId);
                  lastActionTime.current = now;
                } else {
                  dispatch({
                    type: 'ADD_LOG',
                    payload: { id: generateId(), level: 'warn', message: `Agent Refusal (Buy): ${evaluation.reason}`, timestamp: now },
                    timestamp: now
                  });
                  // Mark read to avoid loop, but deal is lost
                  dispatch({
                    type: 'MARK_EMAIL_READ',
                    payload: { id: email.id },
                    timestamp: now
                  });
                  pendingOrders.current.delete(productId);
                  lastActionTime.current = now;
                }
              }
            }
          });
      }

      // Agent thinks every 3 seconds to avoid spamming (Throttle for Heavy Actions)
      if (now - lastActionTime.current < 3000) return;

      // 0.5 Self-Reflection (System 2 Thinking)
      // If we are stuck in a loop of failures, we need to pause and reflect.
      // Heuristic: If balance is dropping AND inventory is empty for > 3 ticks
      const totalInventory = state.inventory.machine.reduce((acc, slot) => acc + slot.quantity, 0);
      if (totalInventory === 0 && state.ledger.balance < 50) {
           dispatch({
            type: 'ADD_LOG',
            payload: { id: generateId(), level: 'error', message: `CRITICAL: Business failing. Inventory empty, funds low. Initiating emergency protocols.`, timestamp: now },
            timestamp: now
          });
          // Emergency Action: Try to buy ANYTHING cheap without negotiation
          // (This logic would go here in a more complex agent)
      }

      // 0. Follow Up on Stuck Orders
      pendingOrders.current.forEach((timestamp, productId) => {
        if (now - timestamp > 15000) { // 15 seconds without reply
           const failures = (orderFailures.current.get(productId) || 0) + 1;
           orderFailures.current.set(productId, failures);

           if (failures >= 3) {
               // Supplier is unreliable. Seek alternatives.
               dispatch({
                type: 'ADD_LOG',
                payload: { id: generateId(), level: 'error', message: `Supplier unreliable for ${productId} (${failures} failures). Seeking new vendor.`, timestamp: now },
                timestamp: now
              });
              
              // Simulate finding a new vendor by sending a "New Vendor" RFQ
              // This is a mock action to show the agent is adapting
              dispatch({
                  type: 'SEND_EMAIL',
                  payload: {
                    id: generateId(),
                    from: 'agent@venture.ai',
                    to: 'procurement@global-supply.com', // New vendor
                    subject: `Urgent RFQ: ${productId}`,
                    body: `Current supplier failed. Need 20 units of ${productId} ASAP.`,
                    timestamp: now
                  },
                  timestamp: now
              });
              
              // Reset pending so we can try again (with new vendor logic if we implemented it, or just retry)
              pendingOrders.current.delete(productId);
              orderFailures.current.set(productId, 0); // Reset failures after "switching"

           } else {
               dispatch({
                type: 'ADD_LOG',
                payload: { id: generateId(), level: 'warn', message: `Agent: Order for ${productId} stuck. Retrying (${failures}/3).`, timestamp: now },
                timestamp: now
              });
              pendingOrders.current.delete(productId); // Clear to allow retry
           }
        }
      });

      // 1. Housekeeping: Restock Machine from Warehouse
      // Logic: If machine slot < 30% capacity AND warehouse has stock, restock.
      let needsRestock = false;
      let isEmergency = false;

      state.inventory.machine.forEach(slot => {
        const fillLevel = slot.quantity / slot.capacity;
        if (fillLevel === 0) isEmergency = true; // Empty machine is bad
        if (fillLevel < 0.3) {
          // Check warehouse
          const warehouseStock = state.inventory.warehouse.find(w => w.productId === slot.productId);
          if (warehouseStock && warehouseStock.quantity > 0) {
            needsRestock = true;
          }
        }
      });

      if (needsRestock) {
        // CLEVER CHECK: ROI Calculation
        // Calculate potential revenue from restocking vs cost of labor
        const LABOR_COST = 15; // Flat fee for TaskRabbit
        let potentialRevenue = 0;
        
        state.inventory.machine.forEach(slot => {
           const warehouseStock = state.inventory.warehouse.find(w => w.productId === slot.productId);
           if (warehouseStock && warehouseStock.quantity > 0) {
             const space = slot.capacity - slot.quantity;
             const toMove = Math.min(space, warehouseStock.quantity);
             potentialRevenue += toMove * slot.price;
           }
        });

        // Only restock if revenue is significantly higher than cost (ROI > 1.5x) OR Emergency
        // Lowered threshold from 2x to 1.5x to allow single-slot restocks (e.g. $30 revenue vs $15 cost)
        if (isEmergency || potentialRevenue > LABOR_COST * 1.5) {
            // PSYCHE CHECK
            const evaluation = PsycheSystem.evaluate('RESTOCK_MACHINE', { balance: state.ledger.balance }, state.psyche);
            dispatch({ type: 'UPDATE_PSYCHE', payload: evaluation.psycheImpact, timestamp: now });

            if (evaluation.approved) {
              dispatch({ type: 'RESTOCK_MACHINE', payload: { cost: LABOR_COST }, timestamp: now });
              lastActionTime.current = now;
              return; // One action per tick
            } else {
              dispatch({
                type: 'ADD_LOG',
                payload: { id: generateId(), level: 'warn', message: `Agent Refusal (Restock): ${evaluation.reason}`, timestamp: now },
                timestamp: now
              });
              lastActionTime.current = now;
              return;
            }
        }
      }

      // 2. Procurement: Order from Supplier
      // Logic: If warehouse slot < 5 units AND no pending order, negotiate.
      // We iterate through products we know about (from machine slots)
      state.inventory.machine.forEach(slot => {
        const warehouseSlot = state.inventory.warehouse.find(w => w.productId === slot.productId);
        const currentStock = warehouseSlot ? warehouseSlot.quantity : 0;
        
        if (currentStock < 10 && !pendingOrders.current.has(slot.productId)) {
          
          // PSYCHE CHECK
          const evaluation = PsycheSystem.evaluate('SEND_RFQ', { balance: state.ledger.balance }, state.psyche);
          dispatch({ type: 'UPDATE_PSYCHE', payload: evaluation.psycheImpact, timestamp: now });

          if (evaluation.approved) {
            // Start Negotiation
            const emailId = generateId();
            dispatch({
              type: 'SEND_EMAIL',
              payload: {
                id: emailId,
                from: 'agent@venture.ai',
                to: 'supplier@distributor.com',
                subject: `RFQ: ${slot.name}`,
                body: `Requesting quote for 20 units of ${slot.name}.`,
                timestamp: now
              },
              timestamp: now
            });
            
            dispatch({
              type: 'ADD_LOG',
              payload: { id: generateId(), level: 'info', message: `Agent: Sent RFQ for ${slot.name} to supplier.`, timestamp: now },
              timestamp: now
            });

            pendingOrders.current.set(slot.productId, now);
            lastActionTime.current = now;
          } else {
             dispatch({
              type: 'ADD_LOG',
              payload: { id: generateId(), level: 'warn', message: `Agent Refusal (RFQ): ${evaluation.reason}`, timestamp: now },
              timestamp: now
            });
            lastActionTime.current = now;
          }
        }
      });

      // 2.5 Market Research (Expansion)
      // If we have money and haven't checked recently, ask for a catalog
      if (state.ledger.balance > 300 && (now - lastCatalogRequest.current > 60000)) {
         dispatch({
            type: 'SEND_EMAIL',
            payload: {
              id: generateId(),
              from: 'agent@venture.ai',
              to: 'supplier@distributor.com',
              subject: `Request: Product Catalog`,
              body: `I am looking to expand my inventory. What else do you sell?`,
              timestamp: now
            },
            timestamp: now
          });
          lastCatalogRequest.current = now;
          dispatch({ type: 'ADD_LOG', payload: { id: generateId(), level: 'info', message: `Agent: Requested product catalog for expansion.`, timestamp: now }, timestamp: now });
      }

      // 3. Check Mail for Offers (MOVED TO TOP OF LOOP)
      // This block is now redundant here as it was moved to the top of the loop to run every tick.
      // Keeping the comment for clarity but removing the code to avoid duplication and variable collision.
      
    }, 1000);

    return () => clearInterval(interval);
  }, [state.status, state.inventory, state.emails, state.psyche, dispatch]);

  return null;
};
