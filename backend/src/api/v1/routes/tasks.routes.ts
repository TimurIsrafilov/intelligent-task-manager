import { Router, Request, Response, NextFunction } from 'express';
import { body, query } from 'express-validator';
import { Priority, Status } from '@prisma/client';
import { taskService } from '../../../services/task.service';
import { handleValidationErrors } from '../../../middleware/errorHandler';

export const tasksRouter = Router();

// GET /api/v1/tasks
tasksRouter.get(
  '/',
  [
    query('status').optional().isIn(Object.values(Status)),
    query('priority').optional().isIn(Object.values(Priority)),
    query('search').optional().isString().trim(),
    query('dueBefore').optional().isISO8601(),
    query('dueAfter').optional().isISO8601(),
  ],
  handleValidationErrors,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { status, priority, search, dueBefore, dueAfter } = req.query as Record<
        string,
        string | undefined
      >;
      const tasks = await taskService.getTasks({
        status: status as Status | undefined,
        priority: priority as Priority | undefined,
        search,
        dueBefore: dueBefore ? new Date(dueBefore) : undefined,
        dueAfter: dueAfter ? new Date(dueAfter) : undefined,
      });
      res.json({ data: tasks, total: tasks.length });
    } catch (err) {
      next(err);
    }
  },
);

// GET /api/v1/tasks/:taskId/comments  (before /:id to avoid shadowing)
tasksRouter.get('/:taskId/comments', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const taskDetail = await taskService.getTaskDetail(req.params.taskId);
    res.json({ data: taskDetail.comments });
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/tasks/:taskId/comments
tasksRouter.post(
  '/:taskId/comments',
  [body('text').notEmpty().withMessage('Comment text is required').isString().trim()],
  handleValidationErrors,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const comment = await taskService.addComment(req.params.taskId, req.body.text as string);
      res.status(201).json({ data: comment });
    } catch (err) {
      next(err);
    }
  },
);

// DELETE /api/v1/tasks/:taskId/comments/:commentId
tasksRouter.delete(
  '/:taskId/comments/:commentId',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await taskService.deleteComment(req.params.commentId);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },
);

// GET /api/v1/tasks/:id
tasksRouter.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const task = await taskService.getTaskDetail(req.params.id);
    res.json({ data: task });
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/tasks
tasksRouter.post(
  '/',
  [
    body('title').notEmpty().withMessage('Title is required').trim(),
    body('description').optional().isString(),
    body('priority').isIn(Object.values(Priority)).withMessage('Invalid priority'),
    body('status').optional().isIn(Object.values(Status)),
    body('dueDate').optional({ nullable: true }).isISO8601(),
  ],
  handleValidationErrors,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { title, description, priority, status, dueDate } = req.body as {
        title: string;
        description?: string;
        priority: Priority;
        status?: Status;
        dueDate?: string;
      };
      const task = await taskService.createTask({
        title,
        description,
        priority,
        status,
        dueDate: dueDate ? new Date(dueDate) : undefined,
      });
      res.status(201).json({ data: task });
    } catch (err) {
      next(err);
    }
  },
);

// PATCH /api/v1/tasks/:id
tasksRouter.patch(
  '/:id',
  [
    body('title').optional().notEmpty().trim(),
    body('description').optional({ nullable: true }).isString(),
    body('priority').optional().isIn(Object.values(Priority)),
    body('status').optional().isIn(Object.values(Status)),
    body('dueDate').optional({ nullable: true }).isISO8601(),
    body('category').optional({ nullable: true }).isString(),
  ],
  handleValidationErrors,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { dueDate, ...rest } = req.body as { dueDate?: string | null; [key: string]: unknown };
      const task = await taskService.updateTask(req.params.id, {
        ...rest,
        ...(dueDate !== undefined ? { dueDate: dueDate ? new Date(dueDate) : null } : {}),
      });
      res.json({ data: task });
    } catch (err) {
      next(err);
    }
  },
);

// DELETE /api/v1/tasks/:id
tasksRouter.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await taskService.deleteTask(req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});
