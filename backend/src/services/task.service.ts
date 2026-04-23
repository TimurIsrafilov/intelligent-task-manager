import { Priority, Status, Task, Comment } from '@prisma/client';
import {
  taskRepository,
  TaskFilters,
  CreateTaskDTO,
  UpdateTaskDTO,
  TaskWithRelations,
} from '../repositories/task.repository';
import { NotFoundError } from '../utils/errors';

class TaskService {
  async getTasks(filters: TaskFilters): Promise<Task[]> {
    return taskRepository.findAll(filters);
  }

  async getTaskById(id: string): Promise<Task> {
    const task = await taskRepository.findById(id);
    if (!task) throw new NotFoundError('Task');
    return task;
  }

  async getTaskDetail(id: string): Promise<TaskWithRelations> {
    const task = await taskRepository.findByIdWithRelations(id);
    if (!task) throw new NotFoundError('Task');
    return task;
  }

  async createTask(data: CreateTaskDTO): Promise<Task> {
    return taskRepository.create(data);
  }

  async updateTask(id: string, data: UpdateTaskDTO): Promise<Task> {
    await this.getTaskById(id);
    return taskRepository.update(id, data);
  }

  async deleteTask(id: string): Promise<Task> {
    await this.getTaskById(id);
    return taskRepository.delete(id);
  }

  async applyCategory(id: string, category: string): Promise<Task> {
    await this.getTaskById(id);
    return taskRepository.update(id, { category });
  }

  async applyPriority(id: string, priority: Priority): Promise<Task> {
    await this.getTaskById(id);
    return taskRepository.update(id, { priority });
  }

  async applySubtasks(parentId: string, subtitles: string[]): Promise<Task[]> {
    const parent = await this.getTaskById(parentId);
    const created = await Promise.all(
      subtitles.map((title) =>
        taskRepository.create({
          title,
          priority: parent.priority,
          status: Status.PENDING,
          parentId,
        }),
      ),
    );
    return created;
  }

  async getAllTasksForSummary(): Promise<Task[]> {
    return taskRepository.findAllForSummary();
  }

  // Comments
  async addComment(taskId: string, text: string): Promise<Comment> {
    await this.getTaskById(taskId);
    return taskRepository.createComment(taskId, text);
  }

  async deleteComment(commentId: string): Promise<void> {
    return taskRepository.deleteComment(commentId);
  }
}

export const taskService = new TaskService();
