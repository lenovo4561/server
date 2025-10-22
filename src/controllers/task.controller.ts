import { Request, Response, NextFunction } from 'express';
import taskService from '../services/task.service';
import { successResponse, errorResponse } from '../utils/response';

class TaskController {
  /**
   * 获取任务列表(后台管理)
   */
  async getTasks(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await taskService.getTasks(req.query);
      return successResponse(res, result, '获取任务列表成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取任务详情
   */
  async getTaskById(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id);
      const task = await taskService.getTaskById(id);
      return successResponse(res, task, '获取任务详情成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 创建任务
   */
  async createTask(req: Request, res: Response, next: NextFunction) {
    try {
      const task = await taskService.createTask(req.body);
      return successResponse(res, task, '创建任务成功', 200);
    } catch (error) {
      next(error);
    }
  }

  /**
   * 更新任务
   */
  async updateTask(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id);
      const task = await taskService.updateTask(id, req.body);
      return successResponse(res, task, '更新任务成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 删除任务
   */
  async deleteTask(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id);
      await taskService.deleteTask(id);
      return successResponse(res, null, '删除任务成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 批量更新任务状态
   */
  async updateTaskStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { ids, status } = req.body;
      await taskService.updateTaskStatus(ids, status);
      return successResponse(res, null, '更新任务状态成功');
    } catch (error) {
      next(error);
    }
  }

  // ========== 客户端任务接口 ==========

  /**
   * 获取用户任务列表(客户端)
   */
  async getUserTasks(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user.id; // 从认证中间件获取用户ID
      const tasks = await taskService.getUserTasks(userId);
      return successResponse(res, tasks, '获取任务列表成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 开始任务
   */
  async startTask(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user.id;
      const taskId = parseInt(req.params.id);
      const record = await taskService.startTask(userId, taskId);
      return successResponse(res, record, '开始任务成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 更新任务进度
   */
  async updateTaskProgress(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user.id;
      const taskId = parseInt(req.params.id);
      const { progress } = req.body;
      const result = await taskService.updateTaskProgress(userId, taskId, progress);
      return successResponse(res, result, '更新任务进度成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 完成任务
   */
  async completeTask(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user.id;
      const taskId = parseInt(req.params.id);
      const result = await taskService.completeTask(userId, taskId);
      return successResponse(res, result, '完成任务成功');
    } catch (error) {
      next(error);
    }
  }

  // ========== 任务类型管理 ==========

  /**
   * 获取任务类型列表
   */
  async getTaskTypes(req: Request, res: Response, next: NextFunction) {
    try {
      const types = await taskService.getTaskTypes();
      return successResponse(res, types, '获取任务类型成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 创建任务类型
   */
  async createTaskType(req: Request, res: Response, next: NextFunction) {
    try {
      const type = await taskService.createTaskType(req.body);
      return successResponse(res, type, '创建任务类型成功', 200);
    } catch (error) {
      next(error);
    }
  }

  /**
   * 更新任务类型
   */
  async updateTaskType(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id);
      const type = await taskService.updateTaskType(id, req.body);
      return successResponse(res, type, '更新任务类型成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 删除任务类型
   */
  async deleteTaskType(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id);
      await taskService.deleteTaskType(id);
      return successResponse(res, null, '删除任务类型成功');
    } catch (error) {
      next(error);
    }
  }
}

export default new TaskController();
