import { Priority, Status, Task, Comment, Prisma } from '@prisma/client';
import prisma from '../utils/prismaClient';

export type TaskWithRelations = Prisma.TaskGetPayload<{
  include: { subtasks: true; comments: { orderBy: { createdAt: 'asc' } } };
}>;

export interface TaskFilters {
  status?: Status;
  priority?: Priority;
  search?: string;
  dueBefore?: Date;
  dueAfter?: Date;
}

export interface CreateTaskDTO {
  title: string;
  description?: string;
  priority: Priority;
  status?: Status;
  dueDate?: Date;
  parentId?: string;
}

export interface UpdateTaskDTO {
  title?: string;
  description?: string;
  priority?: Priority;
  status?: Status;
  dueDate?: Date | null;
  category?: string | null;
}

export class TaskRepository {
  async findAll(filters: TaskFilters): Promise<Task[]> {
    const where: Record<string, unknown> = {};

    if (filters.status) where['status'] = filters.status;
    if (filters.priority) where['priority'] = filters.priority;

    if (filters.search) {
      where['OR'] = [
        { title: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    if (filters.dueBefore || filters.dueAfter) {
      const dueDateFilter: Record<string, Date> = {};
      if (filters.dueBefore) dueDateFilter['lte'] = filters.dueBefore;
      if (filters.dueAfter) dueDateFilter['gte'] = filters.dueAfter;
      where['dueDate'] = dueDateFilter;
    }

    return prisma.task.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string): Promise<Task | null> {
    return prisma.task.findUnique({ where: { id } });
  }

  async findByIdWithRelations(id: string): Promise<TaskWithRelations | null> {
    return prisma.task.findUnique({
      where: { id },
      include: {
        subtasks: { orderBy: { createdAt: 'asc' } },
        comments: { orderBy: { createdAt: 'asc' } },
      },
    });
  }

  async create(data: CreateTaskDTO): Promise<Task> {
    return prisma.task.create({ data });
  }

  async update(id: string, data: UpdateTaskDTO): Promise<Task> {
    return prisma.task.update({ where: { id }, data });
  }

  async delete(id: string): Promise<Task> {
    return prisma.task.delete({ where: { id } });
  }

  async findAllForSummary(): Promise<Task[]> {
    return prisma.task.findMany({
      orderBy: { dueDate: 'asc' },
    });
  }

  // Comments
  async createComment(taskId: string, text: string): Promise<Comment> {
    return prisma.comment.create({ data: { taskId, text } });
  }

  async deleteComment(id: string): Promise<void> {
    await prisma.comment.delete({ where: { id } });
  }
}

export const taskRepository = new TaskRepository();
