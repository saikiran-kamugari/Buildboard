import { cn, getInitials, getPriorityConfig, formatDate, PROJECT_COLORS, PROJECT_ICONS } from '@/lib/utils';

describe('cn (classnames merge)', () => {
  it('merges class names correctly', () => {
    expect(cn('foo', 'bar')).toBe('foo bar');
  });

  it('handles conditional classes', () => {
    expect(cn('base', false && 'hidden', 'visible')).toBe('base visible');
  });

  it('merges conflicting tailwind classes', () => {
    expect(cn('px-4', 'px-6')).toBe('px-6');
  });

  it('handles undefined and null', () => {
    expect(cn('base', undefined, null, 'end')).toBe('base end');
  });
});

describe('getInitials', () => {
  it('returns first letters of each word', () => {
    expect(getInitials('John Doe')).toBe('JD');
  });

  it('handles single name', () => {
    expect(getInitials('Alice')).toBe('A');
  });

  it('limits to 2 characters', () => {
    expect(getInitials('John Michael Doe')).toBe('JM');
  });

  it('handles uppercase input', () => {
    expect(getInitials('JANE DOE')).toBe('JD');
  });
});

describe('getPriorityConfig', () => {
  it('returns correct config for URGENT', () => {
    const config = getPriorityConfig('URGENT');
    expect(config.label).toBe('Urgent');
    expect(config.color).toBe('#fa5252');
    expect(config.icon).toBe('🔴');
  });

  it('returns correct config for HIGH', () => {
    const config = getPriorityConfig('HIGH');
    expect(config.label).toBe('High');
  });

  it('returns correct config for MEDIUM', () => {
    const config = getPriorityConfig('MEDIUM');
    expect(config.label).toBe('Medium');
  });

  it('returns correct config for LOW', () => {
    const config = getPriorityConfig('LOW');
    expect(config.label).toBe('Low');
    expect(config.color).toBe('#868e96');
  });
});

describe('formatDate', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2024-06-15T12:00:00Z'));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('returns "Today" for current date', () => {
    const today = new Date('2024-06-15T18:00:00Z');
    expect(formatDate(today)).toBe('Today');
  });

  it('returns "Tomorrow" for next day', () => {
    const tomorrow = new Date('2024-06-16T12:00:00Z');
    expect(formatDate(tomorrow)).toBe('Tomorrow');
  });

  it('returns "Yesterday" for previous day', () => {
    const yesterday = new Date('2024-06-14T12:00:00Z');
    expect(formatDate(yesterday)).toBe('Yesterday');
  });

  it('returns relative format for near future', () => {
    const inFiveDays = new Date('2024-06-20T12:00:00Z');
    expect(formatDate(inFiveDays)).toBe('In 5 days');
  });

  it('returns relative format for near past', () => {
    const fiveDaysAgo = new Date('2024-06-10T12:00:00Z');
    expect(formatDate(fiveDaysAgo)).toBe('5 days ago');
  });

  it('returns formatted date for distant dates', () => {
    const distant = new Date('2024-12-25T12:00:00Z');
    const result = formatDate(distant);
    expect(result).toContain('Dec');
    expect(result).toContain('25');
  });
});

describe('Constants', () => {
  it('has 12 project colors, all valid hex', () => {
    expect(PROJECT_COLORS).toHaveLength(12);
    PROJECT_COLORS.forEach((c) => {
      expect(c).toMatch(/^#[0-9a-fA-F]{6}$/);
    });
  });

  it('has 12 project icons', () => {
    expect(PROJECT_ICONS).toHaveLength(12);
    PROJECT_ICONS.forEach((icon) => {
      expect(typeof icon).toBe('string');
      expect(icon.length).toBeGreaterThan(0);
    });
  });
});
