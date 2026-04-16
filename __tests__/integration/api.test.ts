/**
 * Integration tests for API routes.
 *
 * These tests verify the API contract, request validation, and error handling
 * by mocking the database (Prisma) and auth layers. They test the actual
 * route handler logic without requiring a running database.
 *
 * To run full end-to-end integration tests with a real database,
 * set up a test database and remove the mocks.
 */

// Mock Prisma client
jest.mock('@/lib/prisma', () => ({
  __esModule: true,
  default: {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
    project: {
      findMany: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    task: {
      findFirst: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
      delete: jest.fn(),
    },
    column: {
      findFirst: jest.fn(),
      findMany: jest.fn(),
    },
    $transaction: jest.fn(),
  },
}));

// Mock next-auth
jest.mock('next-auth', () => ({
  __esModule: true,
  default: jest.fn(),
  getServerSession: jest.fn(),
}));

jest.mock('@/lib/auth', () => ({
  authOptions: {},
}));

jest.mock('bcryptjs', () => ({
  hash: jest.fn().mockResolvedValue('hashed_password'),
  compare: jest.fn(),
}));

import prisma from '@/lib/prisma';
import { getServerSession } from 'next-auth';

const mockPrisma = prisma as jest.Mocked<typeof prisma>;
const mockGetSession = getServerSession as jest.MockedFunction<typeof getServerSession>;

// Helper to create a Request object
function createRequest(body: any, method = 'POST') {
  return new Request('http://localhost:3000/api/test', {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: method !== 'GET' ? JSON.stringify(body) : undefined,
  });
}

describe('POST /api/users (Registration)', () => {
  // Dynamically import route handler
  let POST: any;

  beforeAll(async () => {
    const mod = await import('@/app/api/users/route');
    POST = mod.POST;
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates a new user with valid data', async () => {
    (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue(null);
    (mockPrisma.user.create as jest.Mock).mockResolvedValue({
      id: 'user-1',
      name: 'Jane Doe',
      email: 'jane@example.com',
    });

    const req = createRequest({
      name: 'Jane Doe',
      email: 'jane@example.com',
      password: 'securepass',
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(201);
    expect(data.name).toBe('Jane Doe');
    expect(data.email).toBe('jane@example.com');
    expect(data).not.toHaveProperty('hashedPassword');
  });

  it('returns 409 for duplicate email', async () => {
    (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue({
      id: 'existing-user',
      email: 'jane@example.com',
    });

    const req = createRequest({
      name: 'Jane Doe',
      email: 'jane@example.com',
      password: 'securepass',
    });

    const res = await POST(req);
    expect(res.status).toBe(409);
  });

  it('returns 400 for invalid email', async () => {
    const req = createRequest({
      name: 'Jane',
      email: 'not-an-email',
      password: 'securepass',
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it('returns 400 for short password', async () => {
    const req = createRequest({
      name: 'Jane',
      email: 'jane@example.com',
      password: '123',
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
  });
});

describe('API Authentication Guard', () => {
  let GET: any;

  beforeAll(async () => {
    const mod = await import('@/app/api/projects/route');
    GET = mod.GET;
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns 401 when not authenticated', async () => {
    (mockGetSession as jest.Mock).mockResolvedValue(null);

    const res = await GET();
    expect(res.status).toBe(401);
  });

  it('returns projects when authenticated', async () => {
    (mockGetSession as jest.Mock).mockResolvedValue({
      user: { id: 'user-1', name: 'Test', email: 'test@test.com' },
    });
    (mockPrisma.project.findMany as jest.Mock).mockResolvedValue([
      {
        id: 'proj-1',
        name: 'Test Project',
        color: '#4c6ef5',
        icon: 'folder',
        owner: { id: 'user-1', name: 'Test', email: 'test@test.com', avatarUrl: null },
        members: [],
        _count: { tasks: 5 },
      },
    ]);

    const res = await GET();
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(Array.isArray(data)).toBe(true);
    expect(data[0].name).toBe('Test Project');
  });
});

describe('POST /api/projects', () => {
  let POST: any;

  beforeAll(async () => {
    const mod = await import('@/app/api/projects/route');
    POST = mod.POST;
  });

  beforeEach(() => {
    jest.clearAllMocks();
    (mockGetSession as jest.Mock).mockResolvedValue({
      user: { id: 'user-1', name: 'Test', email: 'test@test.com' },
    });
  });

  it('creates project with valid data', async () => {
    (mockPrisma.project.create as jest.Mock).mockResolvedValue({
      id: 'proj-new',
      name: 'New Project',
      description: 'Desc',
      color: '#4c6ef5',
      icon: 'folder',
      ownerId: 'user-1',
      owner: { id: 'user-1', name: 'Test', email: 'test@test.com', avatarUrl: null },
      members: [],
      columns: [],
      _count: { tasks: 0 },
    });

    const req = createRequest({
      name: 'New Project',
      description: 'Desc',
      color: '#4c6ef5',
      icon: 'folder',
    });

    const res = await POST(req);
    expect(res.status).toBe(201);

    const data = await res.json();
    expect(data.name).toBe('New Project');
  });

  it('returns 400 for missing project name', async () => {
    const req = createRequest({
      name: '',
      color: '#4c6ef5',
      icon: 'folder',
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it('returns 400 for invalid color', async () => {
    const req = createRequest({
      name: 'Test',
      color: 'not-a-color',
      icon: 'folder',
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
  });
});
