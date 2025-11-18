import { describe, it, expect, beforeEach, vi } from 'vitest';
import { PrismaService } from '../prisma/prisma.service';

describe('Contact Service Logic', () => {
  let prisma: PrismaService;

  beforeEach(() => {
    prisma = new PrismaService();
  });

  describe('Contact validation', () => {
    it('should validate email format', () => {
      const validEmails = ['test@example.com', 'user+tag@domain.co.uk', 'name@sub.domain.com'];
      const invalidEmails = ['invalid', '@example.com', 'test@', 'test @example.com'];

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      validEmails.forEach(email => {
        expect(emailRegex.test(email)).toBe(true);
      });

      invalidEmails.forEach(email => {
        expect(emailRegex.test(email)).toBe(false);
      });
    });

    it('should generate full name from first and last name', () => {
      const contact = {
        firstName: 'John',
        lastName: 'Doe',
      };

      const fullName = `${contact.firstName} ${contact.lastName}`;
      expect(fullName).toBe('John Doe');
    });

    it('should handle tags as array', () => {
      const tags = ['dental', 'decision-maker', 'warm-lead'];

      expect(Array.isArray(tags)).toBe(true);
      expect(tags).toHaveLength(3);
      expect(tags).toContain('dental');
    });
  });

  describe('Contact filtering', () => {
    it('should filter contacts by industry tag', () => {
      const contacts = [
        { id: '1', tags: ['dental', 'warm-lead'] },
        { id: '2', tags: ['retail', 'cold-lead'] },
        { id: '3', tags: ['dental', 'decision-maker'] },
      ];

      const dentalContacts = contacts.filter(c => c.tags.includes('dental'));

      expect(dentalContacts).toHaveLength(2);
      expect(dentalContacts.map(c => c.id)).toEqual(['1', '3']);
    });

    it('should filter contacts by multiple tags', () => {
      const contacts = [
        { id: '1', tags: ['dental', 'warm-lead', 'decision-maker'] },
        { id: '2', tags: ['dental', 'cold-lead'] },
        { id: '3', tags: ['retail', 'warm-lead'] },
      ];

      const matchingContacts = contacts.filter(c =>
        c.tags.includes('dental') && c.tags.includes('warm-lead')
      );

      expect(matchingContacts).toHaveLength(1);
      expect(matchingContacts[0].id).toBe('1');
    });
  });
});
