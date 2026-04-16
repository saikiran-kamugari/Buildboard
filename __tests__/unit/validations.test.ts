import { loginSchema, registerSchema, projectSchema, taskSchema, taskMoveSchema } from '@/lib/validations';

describe('loginSchema', () => {
  it('accepts valid login data', () => {
    const result = loginSchema.safeParse({
      email: 'test@example.com',
      password: 'password123',
    });
    expect(result.success).toBe(true);
  });

  it('rejects invalid email', () => {
    const result = loginSchema.safeParse({
      email: 'not-an-email',
      password: 'password123',
    });
    expect(result.success).toBe(false);
  });

  it('rejects short password', () => {
    const result = loginSchema.safeParse({
      email: 'test@example.com',
      password: '12345',
    });
    expect(result.success).toBe(false);
  });

  it('rejects missing fields', () => {
    expect(loginSchema.safeParse({}).success).toBe(false);
    expect(loginSchema.safeParse({ email: 'test@example.com' }).success).toBe(false);
  });
});

describe('registerSchema', () => {
  it('accepts valid registration data', () => {
    const result = registerSchema.safeParse({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'securepass',
    });
    expect(result.success).toBe(true);
  });

  it('rejects name shorter than 2 chars', () => {
    const result = registerSchema.safeParse({
      name: 'J',
      email: 'john@example.com',
      password: 'securepass',
    });
    expect(result.success).toBe(false);
  });

  it('rejects name longer than 50 chars', () => {
    const result = registerSchema.safeParse({
      name: 'A'.repeat(51),
      email: 'john@example.com',
      password: 'securepass',
    });
    expect(result.success).toBe(false);
  });
});

describe('projectSchema', () => {
  it('accepts valid project data', () => {
    const result = projectSchema.safeParse({
      name: 'My Project',
      description: 'A cool project',
      color: '#4c6ef5',
      icon: 'folder',
    });
    expect(result.success).toBe(true);
  });

  it('rejects empty project name', () => {
    const result = projectSchema.safeParse({
      name: '',
      color: '#4c6ef5',
      icon: 'folder',
    });
    expect(result.success).toBe(false);
  });

  it('rejects invalid color format', () => {
    const result = projectSchema.safeParse({
      name: 'Test',
      color: 'red',
      icon: 'folder',
    });
    expect(result.success).toBe(false);
  });

  it('allows optional description', () => {
    const result = projectSchema.safeParse({
      name: 'Test',
      color: '#ffffff',
      icon: 'star',
    });
    expect(result.success).toBe(true);
  });
});

describe('taskSchema', () => {
  const validCuid = 'clxxxxxxxxxxxxxxxxxxxxxxxxx';

  it('accepts valid task data', () => {
    const result = taskSchema.safeParse({
      title: 'Fix login bug',
      priority: 'HIGH',
      columnId: validCuid,
    });
    expect(result.success).toBe(true);
  });

  it('rejects empty title', () => {
    const result = taskSchema.safeParse({
      title: '',
      priority: 'MEDIUM',
      columnId: validCuid,
    });
    expect(result.success).toBe(false);
  });

  it('rejects invalid priority', () => {
    const result = taskSchema.safeParse({
      title: 'Task',
      priority: 'CRITICAL',
      columnId: validCuid,
    });
    expect(result.success).toBe(false);
  });

  it('accepts all valid priority values', () => {
    for (const priority of ['URGENT', 'HIGH', 'MEDIUM', 'LOW']) {
      const result = taskSchema.safeParse({
        title: 'Task',
        priority,
        columnId: validCuid,
      });
      expect(result.success).toBe(true);
    }
  });

  it('rejects title over 200 chars', () => {
    const result = taskSchema.safeParse({
      title: 'A'.repeat(201),
      priority: 'MEDIUM',
      columnId: validCuid,
    });
    expect(result.success).toBe(false);
  });
});

describe('taskMoveSchema', () => {
  const validCuid = 'clxxxxxxxxxxxxxxxxxxxxxxxxx';

  it('accepts valid move data', () => {
    const result = taskMoveSchema.safeParse({
      taskId: validCuid,
      targetColumnId: validCuid,
      newOrder: 0,
    });
    expect(result.success).toBe(true);
  });

  it('rejects negative order', () => {
    const result = taskMoveSchema.safeParse({
      taskId: validCuid,
      targetColumnId: validCuid,
      newOrder: -1,
    });
    expect(result.success).toBe(false);
  });
});
