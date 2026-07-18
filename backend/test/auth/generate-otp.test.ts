import { describe, it, expect } from 'vitest';
import { generateOtp } from '../../src/modules/auth/utils/generate_otp.js';

describe('generateOtp', () => {
  const VALID_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

  it('should return a string of the default length (6)', () => {
    const otp = generateOtp();
    expect(otp).toHaveLength(6);
  });

  it('should respect a custom length', () => {
    expect(generateOtp(8)).toHaveLength(8);
    expect(generateOtp(4)).toHaveLength(4);
    expect(generateOtp(12)).toHaveLength(12);
  });

  it('should only contain characters from the allowed set', () => {
    // Run multiple times to raise confidence
    for (let i = 0; i < 50; i++) {
      const otp = generateOtp(10);
      for (const char of otp) {
        expect(VALID_CHARS).toContain(char);
      }
    }
  });

  it('should NOT contain commonly-confused characters (0, O, 1, I)', () => {
    for (let i = 0; i < 100; i++) {
      const otp = generateOtp(10);
      expect(otp).not.toMatch(/[0OI1]/);
    }
  });

  it('should produce unique values across calls', () => {
    const set = new Set(Array.from({ length: 50 }, () => generateOtp()));
    // With 31^6 ≈ 887M possibilities, collisions are astronomically unlikely
    expect(set.size).toBe(50);
  });

  it('should return an empty string when length is 0', () => {
    expect(generateOtp(0)).toBe('');
  });
});
