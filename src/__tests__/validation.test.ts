/// <reference types="jest" />
import { validateEmail, validatePassword, validateUsername } from '@/lib/validation';
import { formatDuration } from '@/features/catalog/format';
import { sanitizeQuery } from '@/features/catalog/search';

describe('validation', () => {
  it('emails', () => {
    expect(validateEmail('a@b.co')).toBeNull();
    expect(validateEmail('nope')).not.toBeNull();
    expect(validateEmail('')).not.toBeNull();
  });
  it('passwords', () => {
    expect(validatePassword('abcd1234')).toBeNull();
    expect(validatePassword('short1')).not.toBeNull();
    expect(validatePassword('abcdefgh')).not.toBeNull();
  });
  it('usernames', () => {
    expect(validateUsername('sur.singer_9')).toBeNull();
    expect(validateUsername('ab')).not.toBeNull();
    expect(validateUsername('.lead')).not.toBeNull();
    expect(validateUsername('a..b')).not.toBeNull();
    expect(validateUsername('Has Space')).not.toBeNull();
  });
});

describe('formatting & query safety', () => {
  it('durations', () => {
    expect(formatDuration(0)).toBe('0:00');
    expect(formatDuration(245)).toBe('4:05');
    expect(formatDuration(3725)).toBe('1:02:05');
    expect(formatDuration(-3)).toBe('0:00');
  });
  it('strips PostgREST filter metacharacters', () => {
    expect(sanitizeQuery('tum%hi,(ho)')).toBe('tum hi ho');
    expect(sanitizeQuery('x'.repeat(200)).length).toBe(80);
  });
});
