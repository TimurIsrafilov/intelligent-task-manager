/**
 * Integration tests: CRUD for /api/v1/tasks
 *
 * Requirements:
 *  - Docker Postgres running (docker compose up postgres -d)
 *  - DATABASE_URL set in backend/.env
 *
 * Run:  npm test
 */

import 'dotenv/config';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from '../app';
import prisma from '../utils/prismaClient';

// ─── Helpers ───────────────────────────────────────────────────────────────────

/** IDs of tasks we create during the test run — cleaned up in afterAll */
const createdIds: string[] = [];

async function cleanup() {
  if (createdIds.length === 0) return;
  await prisma.comment.deleteMany({ where: { taskId: { in: createdIds } } });
  await prisma.task.deleteMany({ where: { id: { in: createdIds } } });
  createdIds.length = 0;
}

// ─── Setup / Teardown ──────────────────────────────────────────────────────────

beforeAll(async () => {
  // Verify the DB is reachable before running any tests
  await prisma.$connect();
});

afterAll(async () => {
  await cleanup();
  await prisma.$disconnect();
});

// ─── POST /api/v1/tasks ────────────────────────────────────────────────────────

describe('POST /api/v1/tasks', () => {
  it('creates a task with required fields', async () => {
    const res = await request(app)
      .post('/api/v1/tasks')
      .send({ title: 'Test task minimal', priority: 'LOW' })
      .expect(201);

    expect(res.body.data).toMatchObject({
      title: 'Test task minimal',
      priority: 'LOW',
      status: 'PENDING',
    });
    expect(res.body.data.id).toBeTruthy();
    createdIds.push(res.body.data.id);
  });

  it('creates a task with all fields including dueDate', async () => {
    const due = '2030-12-31T00:00:00.000Z';
    const res = await request(app)
      .post('/api/v1/tasks')
      .send({
        title: 'Test task full',
        description: 'Integration test description',
        priority: 'HIGH',
        status: 'IN_PROGRESS',
        dueDate: due,
      })
      .expect(201);

    expect(res.body.data).toMatchObject({
      title: 'Test task full',
      priority: 'HIGH',
      status: 'IN_PROGRESS',
    });
    expect(new Date(res.body.data.dueDate).toISOString()).toBe(due);
    createdIds.push(res.body.data.id);
  });

  it('rejects missing title', async () => {
    await request(app)
      .post('/api/v1/tasks')
      .send({ priority: 'MEDIUM' })
      .expect(422);
  });

  it('rejects invalid priority', async () => {
    await request(app)
      .post('/api/v1/tasks')
      .send({ title: 'Bad prio', priority: 'ULTRA' })
      .expect(422);
  });

  it('rejects invalid status', async () => {
    await request(app)
      .post('/api/v1/tasks')
      .send({ title: 'Bad status', priority: 'LOW', status: 'NOPE' })
      .expect(422);
  });
});

// ─── GET /api/v1/tasks ─────────────────────────────────────────────────────────

describe('GET /api/v1/tasks', () => {
  let taskId: string;

  beforeAll(async () => {
    const res = await request(app)
      .post('/api/v1/tasks')
      .send({ title: 'Filterable task', priority: 'MEDIUM', status: 'PENDING' });
    taskId = res.body.data.id;
    createdIds.push(taskId);
  });

  it('returns list with data and total', async () => {
    const res = await request(app).get('/api/v1/tasks').expect(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(typeof res.body.total).toBe('number');
  });

  it('filters by status', async () => {
    const res = await request(app).get('/api/v1/tasks?status=PENDING').expect(200);
    for (const task of res.body.data) {
      expect(task.status).toBe('PENDING');
    }
  });

  it('filters by priority', async () => {
    const res = await request(app).get('/api/v1/tasks?priority=MEDIUM').expect(200);
    for (const task of res.body.data) {
      expect(task.priority).toBe('MEDIUM');
    }
  });

  it('filters by search term (title match)', async () => {
    const res = await request(app).get('/api/v1/tasks?search=Filterable').expect(200);
    const ids = res.body.data.map((t: { id: string }) => t.id);
    expect(ids).toContain(taskId);
  });

  it('rejects invalid status filter', async () => {
    await request(app).get('/api/v1/tasks?status=INVALID').expect(422);
  });
});

// ─── GET /api/v1/tasks/:id ─────────────────────────────────────────────────────

describe('GET /api/v1/tasks/:id', () => {
  let taskId: string;

  beforeAll(async () => {
    const res = await request(app)
      .post('/api/v1/tasks')
      .send({ title: 'Detail task', priority: 'LOW' });
    taskId = res.body.data.id;
    createdIds.push(taskId);
  });

  it('returns task detail with subtasks and comments', async () => {
    const res = await request(app).get(`/api/v1/tasks/${taskId}`).expect(200);
    expect(res.body.data.id).toBe(taskId);
    expect(Array.isArray(res.body.data.subtasks)).toBe(true);
    expect(Array.isArray(res.body.data.comments)).toBe(true);
  });

  it('returns 404 for unknown id', async () => {
    await request(app)
      .get('/api/v1/tasks/00000000-0000-0000-0000-000000000000')
      .expect(404);
  });
});

// ─── PATCH /api/v1/tasks/:id ───────────────────────────────────────────────────

describe('PATCH /api/v1/tasks/:id', () => {
  let taskId: string;

  beforeAll(async () => {
    const res = await request(app)
      .post('/api/v1/tasks')
      .send({ title: 'Patch me', priority: 'LOW', status: 'PENDING' });
    taskId = res.body.data.id;
    createdIds.push(taskId);
  });

  it('updates title', async () => {
    const res = await request(app)
      .patch(`/api/v1/tasks/${taskId}`)
      .send({ title: 'Patched title' })
      .expect(200);
    expect(res.body.data.title).toBe('Patched title');
  });

  it('updates status', async () => {
    const res = await request(app)
      .patch(`/api/v1/tasks/${taskId}`)
      .send({ status: 'IN_PROGRESS' })
      .expect(200);
    expect(res.body.data.status).toBe('IN_PROGRESS');
  });

  it('updates priority', async () => {
    const res = await request(app)
      .patch(`/api/v1/tasks/${taskId}`)
      .send({ priority: 'HIGH' })
      .expect(200);
    expect(res.body.data.priority).toBe('HIGH');
  });

  it('updates dueDate (date-only string → DateTime)', async () => {
    const res = await request(app)
      .patch(`/api/v1/tasks/${taskId}`)
      .send({ dueDate: '2030-06-15' })
      .expect(200);
    expect(res.body.data.dueDate).toBeTruthy();
    expect(new Date(res.body.data.dueDate).getUTCFullYear()).toBe(2030);
    expect(new Date(res.body.data.dueDate).getUTCMonth() + 1).toBe(6);
  });

  it('clears dueDate when sent as null', async () => {
    const res = await request(app)
      .patch(`/api/v1/tasks/${taskId}`)
      .send({ dueDate: null })
      .expect(200);
    expect(res.body.data.dueDate).toBeNull();
  });

  it('returns 404 for unknown id', async () => {
    await request(app)
      .patch('/api/v1/tasks/00000000-0000-0000-0000-000000000000')
      .send({ title: 'Ghost' })
      .expect(404);
  });

  it('rejects invalid priority value', async () => {
    await request(app)
      .patch(`/api/v1/tasks/${taskId}`)
      .send({ priority: 'EXTREME' })
      .expect(422);
  });
});

// ─── Comments ─────────────────────────────────────────────────────────────────

describe('Comments: POST & GET /api/v1/tasks/:id/comments', () => {
  let taskId: string;
  let commentId: string;

  beforeAll(async () => {
    const res = await request(app)
      .post('/api/v1/tasks')
      .send({ title: 'Comment task', priority: 'LOW' });
    taskId = res.body.data.id;
    createdIds.push(taskId);
  });

  it('adds a comment', async () => {
    const res = await request(app)
      .post(`/api/v1/tasks/${taskId}/comments`)
      .send({ text: 'First comment' })
      .expect(201);
    expect(res.body.data.text).toBe('First comment');
    commentId = res.body.data.id;
  });

  it('lists comments', async () => {
    const res = await request(app).get(`/api/v1/tasks/${taskId}/comments`).expect(200);
    const ids = res.body.data.map((c: { id: string }) => c.id);
    expect(ids).toContain(commentId);
  });

  it('rejects empty comment text', async () => {
    await request(app)
      .post(`/api/v1/tasks/${taskId}/comments`)
      .send({ text: '' })
      .expect(422);
  });
});

// ─── DELETE /api/v1/tasks/:id ─────────────────────────────────────────────────

describe('DELETE /api/v1/tasks/:id', () => {
  it('deletes a task and returns 204', async () => {
    const createRes = await request(app)
      .post('/api/v1/tasks')
      .send({ title: 'Delete me', priority: 'LOW' });
    const id = createRes.body.data.id;

    await request(app).delete(`/api/v1/tasks/${id}`).expect(204);

    // Verify it's gone
    await request(app).get(`/api/v1/tasks/${id}`).expect(404);
  });

  it('returns 404 for already deleted / unknown id', async () => {
    await request(app)
      .delete('/api/v1/tasks/00000000-0000-0000-0000-000000000000')
      .expect(404);
  });
});

// ─── Health ───────────────────────────────────────────────────────────────────

describe('GET /health', () => {
  it('returns ok', async () => {
    const res = await request(app).get('/health').expect(200);
    expect(res.body.status).toBe('ok');
  });
});
