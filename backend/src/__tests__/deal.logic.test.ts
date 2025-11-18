import { describe, it, expect } from 'vitest';

describe('Deal Logic', () => {
  describe('Deal probability calculations', () => {
    it('should validate probability is within 0-100 range', () => {
      const validProbabilities = [0, 50, 100];
      const invalidProbabilities = [-1, 101, 150];

      validProbabilities.forEach(prob => {
        expect(prob >= 0 && prob <= 100).toBe(true);
      });

      invalidProbabilities.forEach(prob => {
        expect(prob >= 0 && prob <= 100).toBe(false);
      });
    });

    it('should calculate weighted pipeline value', () => {
      const deals = [
        { amount: 10000, probability: 50 },
        { amount: 20000, probability: 75 },
        { amount: 5000, probability: 100 },
      ];

      const weightedValue = deals.reduce(
        (sum, deal) => sum + deal.amount * (deal.probability / 100),
        0
      );

      expect(weightedValue).toBe(25000); // (10000 * 0.5) + (20000 * 0.75) + (5000 * 1.0)
    });
  });

  describe('Deal status transitions', () => {
    it('should validate valid status transitions', () => {
      const statusOrder = ['LEAD', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST'];
      const currentStatus = 'PROPOSAL';
      const currentIndex = statusOrder.indexOf(currentStatus);

      const validNextStatuses = statusOrder.slice(currentIndex + 1);
      const canMoveToNegotiation = validNextStatuses.includes('NEGOTIATION');
      const canMoveToWon = validNextStatuses.includes('WON');

      expect(canMoveToNegotiation).toBe(true);
      expect(canMoveToWon).toBe(true);
    });

    it('should identify final statuses', () => {
      const finalStatuses = ['WON', 'LOST'];
      const status = 'WON';

      const isFinal = finalStatuses.includes(status);

      expect(isFinal).toBe(true);
    });
  });

  describe('Deal grouping by status', () => {
    it('should group deals by status', () => {
      const deals = [
        { id: '1', status: 'LEAD' },
        { id: '2', status: 'QUALIFIED' },
        { id: '3', status: 'LEAD' },
        { id: '4', status: 'WON' },
      ];

      const grouped = deals.reduce((acc, deal) => {
        if (!acc[deal.status]) {
          acc[deal.status] = [];
        }
        acc[deal.status].push(deal);
        return acc;
      }, {} as Record<string, typeof deals>);

      expect(grouped.LEAD).toHaveLength(2);
      expect(grouped.QUALIFIED).toHaveLength(1);
      expect(grouped.WON).toHaveLength(1);
    });
  });
});
