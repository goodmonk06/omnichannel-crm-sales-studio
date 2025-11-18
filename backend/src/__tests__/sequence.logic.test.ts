import { describe, it, expect } from 'vitest';

describe('Sequence Logic', () => {
  describe('Template variable replacement', () => {
    it('should replace single variable in template', () => {
      const template = 'Hi {{firstName}}, welcome!';
      const variables = { firstName: 'John' };

      const result = template.replace(/\{\{firstName\}\}/g, variables.firstName);

      expect(result).toBe('Hi John, welcome!');
    });

    it('should replace multiple variables in template', () => {
      const template = 'Hi {{firstName}} {{lastName}}, welcome to {{company}}!';
      const variables = {
        firstName: 'John',
        lastName: 'Doe',
        company: 'Acme Corp',
      };

      let result = template;
      Object.entries(variables).forEach(([key, value]) => {
        result = result.replace(new RegExp(`\\{\\{${key}\\}\\}`, 'g'), value);
      });

      expect(result).toBe('Hi John Doe, welcome to Acme Corp!');
    });

    it('should handle missing variables gracefully', () => {
      const template = 'Hi {{firstName}}, your company is {{company}}';
      const variables = { firstName: 'John' };

      let result = template;
      Object.entries(variables).forEach(([key, value]) => {
        result = result.replace(new RegExp(`\\{\\{${key}\\}\\}`, 'g'), value);
      });

      expect(result).toBe('Hi John, your company is {{company}}');
    });
  });

  describe('Delay calculation', () => {
    it('should calculate next action time based on delay', () => {
      const now = new Date('2024-01-01T10:00:00Z');
      const delayDays = 3;
      const delayHours = 2;

      const nextActionAt = new Date(now);
      nextActionAt.setDate(nextActionAt.getDate() + delayDays);
      nextActionAt.setHours(nextActionAt.getHours() + delayHours);

      expect(nextActionAt.toISOString()).toBe('2024-01-04T12:00:00.000Z');
    });

    it('should handle zero delay', () => {
      const now = new Date('2024-01-01T10:00:00Z');
      const delayDays = 0;
      const delayHours = 0;

      const nextActionAt = new Date(now);
      nextActionAt.setDate(nextActionAt.getDate() + delayDays);
      nextActionAt.setHours(nextActionAt.getHours() + delayHours);

      expect(nextActionAt.toISOString()).toBe(now.toISOString());
    });

    it('should check if action is due', () => {
      const now = new Date();
      const pastDate = new Date(now.getTime() - 1000 * 60 * 60); // 1 hour ago
      const futureDate = new Date(now.getTime() + 1000 * 60 * 60); // 1 hour from now

      const isPastDue = pastDate <= now;
      const isFutureDue = futureDate <= now;

      expect(isPastDue).toBe(true);
      expect(isFutureDue).toBe(false);
    });
  });

  describe('Sequence step progression', () => {
    it('should determine next step number', () => {
      const currentStepNumber = 1;
      const totalSteps = 3;

      const nextStepNumber = currentStepNumber + 1;
      const hasMoreSteps = nextStepNumber <= totalSteps;

      expect(nextStepNumber).toBe(2);
      expect(hasMoreSteps).toBe(true);
    });

    it('should detect sequence completion', () => {
      const currentStepNumber = 3;
      const totalSteps = 3;

      const nextStepNumber = currentStepNumber + 1;
      const isComplete = nextStepNumber > totalSteps;

      expect(isComplete).toBe(true);
    });
  });
});
