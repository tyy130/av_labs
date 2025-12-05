import { PsycheState } from '../models/types';

export type DecisionType = 'RESTOCK_MACHINE' | 'SEND_RFQ' | 'ACCEPT_OFFER' | 'INSTALL_MACHINE_SLOT';

export interface DecisionContext {
  balance: number;
  inventoryLevel?: number; // 0-1
  pendingOrders?: number;
}

export interface StressTestResult {
  approved: boolean;
  reason: string;
  psycheImpact: Partial<PsycheState>;
}

export const PsycheSystem = {
  evaluate: (
    decision: DecisionType,
    context: DecisionContext,
    currentPsyche: PsycheState
  ): StressTestResult => {
    const { stress, fatigue, morale, confidence } = currentPsyche;
    
    // 1. Critical Failure States
    if (stress > 90) {
      return {
        approved: false,
        reason: "CRITICAL STRESS: Agent paralyzed by anxiety.",
        psycheImpact: { stress: Math.max(0, stress - 2) } // Slow recovery
      };
    }

    if (fatigue > 95) {
      return {
        approved: false,
        reason: "CRITICAL FATIGUE: Agent needs downtime.",
        psycheImpact: { fatigue: Math.max(0, fatigue - 5) }
      };
    }

    let approved = true;
    let reason = "Approved by Oversight.";
    let impact: Partial<PsycheState> = {};

    // 2. Decision Specific Logic
    switch (decision) {
      case 'INSTALL_MACHINE_SLOT':
        // Expansion requires high confidence and good morale
        if (confidence < 60) {
            approved = false;
            reason = "Confidence too low for expansion.";
            impact = { morale: Math.max(0, morale - 2) };
        } else if (context.balance < 200) {
            approved = false;
            reason = "Insufficient capital buffer for expansion.";
        } else {
            // Success! Boost morale significantly, but increase stress slightly (new responsibility)
            impact = { 
                morale: Math.min(100, morale + 15),
                confidence: Math.min(100, confidence + 10),
                stress: Math.min(100, stress + 5)
            };
        }
        break;

      case 'SEND_RFQ':
        // Initiating a purchase
        if (context.balance < 50) {
          // High financial stress
          if (confidence < 50) {
            approved = false;
            reason = "Low Confidence + Low Funds: Agent hesitates to spend.";
            impact.stress = Math.min(100, stress + 5);
          } else {
            // Brave enough to ask, but stressful
            impact.stress = Math.min(100, stress + 10);
            reason = "High Risk Action: RFQ with low funds.";
          }
        } else {
          // Normal operation
          impact.stress = Math.min(100, stress + 1);
        }
        break;

      case 'ACCEPT_OFFER':
        // Committing to spend
        if (context.balance < 20) {
          approved = false;
          reason = "Financial Safety Lock: Insolvency Risk.";
          impact.stress = Math.min(100, stress + 20); // Panic
        } else {
          // Successful deal
          impact.morale = Math.min(100, morale + 2);
          impact.confidence = Math.min(100, confidence + 2);
          impact.stress = Math.max(0, stress - 2); // Relief
        }
        break;

      case 'RESTOCK_MACHINE':
        // Managerial Decision: Dispatching Labor
        // Stress comes from spending money on labor, not doing the work.
        if (context.balance < 30) {
           impact.stress = Math.min(100, stress + 5); // Stressful to pay wages when poor
           if (confidence < 40) {
             approved = false;
             reason = "Managerial Hesitation: Cannot justify labor cost right now.";
           }
        } else {
           // Successful delegation feels good
           impact.morale = Math.min(100, morale + 1);
           impact.fatigue = Math.min(100, fatigue + 1); // Slight mental load to coordinate
        }
        break;
    }

    // 3. Random "Human" Variance (The "Psyche" Factor)
    // Sometimes, even if logical, a human might just have a bad feeling.
    if (approved && Math.random() > 0.98) {
       // 2% chance of random hesitation
       approved = false;
       reason = "Gut Check: Something feels off. Pausing.";
       impact.confidence = Math.max(0, confidence - 5);
    }

    return { approved, reason, psycheImpact: impact };
  }
};
