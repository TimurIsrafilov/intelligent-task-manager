import { Router, Request, Response, NextFunction } from 'express';
import { body } from 'express-validator';
import { Priority } from '@prisma/client';
import { taskService } from '../../../services/task.service';
import * as llmService from '../../../llm/llm.service';
import { handleValidationErrors } from '../../../middleware/errorHandler';

export const llmRouter = Router();

// POST /api/v1/llm/categorize/:taskId
llmRouter.post(
  '/categorize/:taskId',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const task = await taskService.getTaskById(req.params.taskId);
      const result = await llmService.suggestCategory(task);
      res.json({ data: result });
    } catch (err) {
      next(err);
    }
  },
);

// POST /api/v1/llm/categorize/:taskId/apply
llmRouter.post(
  '/categorize/:taskId/apply',
  [body('category').notEmpty().isString()],
  handleValidationErrors,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const task = await taskService.applyCategory(req.params.taskId, req.body.category as string);
      res.json({ data: task });
    } catch (err) {
      next(err);
    }
  },
);

// POST /api/v1/llm/decompose/:taskId
llmRouter.post(
  '/decompose/:taskId',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const task = await taskService.getTaskById(req.params.taskId);
      const result = await llmService.decomposeTask(task);
      res.json({ data: result });
    } catch (err) {
      next(err);
    }
  },
);

// POST /api/v1/llm/decompose/:taskId/apply
llmRouter.post(
  '/decompose/:taskId/apply',
  [body('subtasks').isArray({ min: 1 }), body('subtasks.*').isString().notEmpty()],
  handleValidationErrors,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const tasks = await taskService.applySubtasks(
        req.params.taskId,
        req.body.subtasks as string[],
      );
      res.status(201).json({ data: tasks });
    } catch (err) {
      next(err);
    }
  },
);

// POST /api/v1/llm/priority/:taskId
llmRouter.post(
  '/priority/:taskId',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const task = await taskService.getTaskById(req.params.taskId);
      const result = await llmService.suggestPriority(task);
      res.json({ data: result });
    } catch (err) {
      next(err);
    }
  },
);

// POST /api/v1/llm/priority/:taskId/apply
llmRouter.post(
  '/priority/:taskId/apply',
  [body('priority').isIn(Object.values(Priority))],
  handleValidationErrors,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const task = await taskService.applyPriority(req.params.taskId, req.body.priority as Priority);
      res.json({ data: task });
    } catch (err) {
      next(err);
    }
  },
);

// GET /api/v1/llm/workload-summary
llmRouter.get('/workload-summary', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const lang = typeof req.query.lang === 'string' ? req.query.lang : 'en';
    const tasks = await taskService.getAllTasksForSummary();
    const result = await llmService.generateWorkloadSummary(tasks, lang);
    res.json({ data: result });
  } catch (err) {
    next(err);
  }
});
