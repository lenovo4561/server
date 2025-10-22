import { Request, Response, NextFunction } from 'express';
import taskService from '../services/task.service';
import { successResponse, errorResponse } from '../utils/response';

class ClientTaskController {
  /**
   * 获取客户端可用任务列表（积分墙）
   * 需要签名验证
   */
  async getClientTasks(req: Request, res: Response, next: NextFunction) {
    try {
      // 从签名中间件获取客户端信息
      const clientInfo = (req as any).clientInfo;
      const { channel, userId } = clientInfo;
      
      console.log('客户端请求任务列表:', { channel, userId });
      
      // 获取查询参数
      const { sceneId, taskTypeId } = req.query;
      
      // 调用服务获取任务列表
      const tasks = await taskService.getClientAvailableTasks({
        sceneId: sceneId ? parseInt(sceneId as string) : undefined,
        taskTypeId: taskTypeId ? parseInt(taskTypeId as string) : undefined,
        userId: userId as string,
        channel: channel as string
      });
      
      return successResponse(res, tasks, '获取任务列表成功');
    } catch (error) {
      next(error);
    }
  }
  
  /**
   * 获取任务详情
   */
  async getClientTaskDetail(req: Request, res: Response, next: NextFunction) {
    try {
      const clientInfo = (req as any).clientInfo;
      const { userId } = clientInfo;
      const taskId = parseInt(req.params.id);
      
      const task = await taskService.getClientTaskDetail(taskId, userId as string);
      
      return successResponse(res, task, '获取任务详情成功');
    } catch (error) {
      next(error);
    }
  }
  
  /**
   * 开始任务
   */
  async startClientTask(req: Request, res: Response, next: NextFunction) {
    try {
      const clientInfo = (req as any).clientInfo;
      const { userId, channel } = clientInfo;
      const taskId = parseInt(req.params.id);
      
      const record = await taskService.startClientTask(taskId, userId as string, channel as string);
      
      return successResponse(res, record, '开始任务成功');
    } catch (error) {
      next(error);
    }
  }
  
  /**
   * 完成任务
   */
  async completeClientTask(req: Request, res: Response, next: NextFunction) {
    try {
      const clientInfo = (req as any).clientInfo;
      const { userId } = clientInfo;
      const taskId = parseInt(req.params.id);
      
      const result = await taskService.completeClientTask(taskId, userId as string);
      
      return successResponse(res, result, '完成任务成功');
    } catch (error) {
      next(error);
    }
  }
  
  /**
   * 获取用户任务记录
   */
  async getClientTaskRecords(req: Request, res: Response, next: NextFunction) {
    try {
      const clientInfo = (req as any).clientInfo;
      const { userId } = clientInfo;
      
      const { status, page = 1, limit = 20 } = req.query;
      
      const records = await taskService.getClientTaskRecords(userId as string, {
        status: status as string,
        page: parseInt(page as string),
        limit: parseInt(limit as string)
      });
      
      return successResponse(res, records, '获取任务记录成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取积分墙模版数据
   * 包含场景配置、任务类型等信息
   */
  async getOfferwallTemplate(req: Request, res: Response, next: NextFunction) {
    try {
      const clientInfo = (req as any).clientInfo;
      if (!clientInfo) {
        return res.status(500).json({
          code: 500,
          message: 'clientInfo 未定义'
        });
      }
      
      const { channel, userId } = clientInfo;
      
      console.log('获取积分墙模版数据:', { channel, userId });
      
      // 调用服务获取模版数据
      const template = await taskService.getOfferwallTemplate(channel as string);
      
      console.log('=== 模版数据获取成功 ===', template);
      
      // 设置响应
      res.status(200).json({
        code: 200,
        message: '获取模版数据成功',
        data: template
      });
      
      console.log('=== getOfferwallTemplate 结束 ===');
      
      return;
    } catch (error) {
      console.error('getOfferwallTemplate 错误:', error);
      next(error);
    }
  }

  /**
   * 获取福利中心任务列表
   * 包含所有可用的福利任务
   */
  async getWelfareTasks(req: Request, res: Response, next: NextFunction) {
    try {
      const clientInfo = (req as any).clientInfo;
      
      console.log('=== getWelfareTasks 开始 ===');
      console.log('clientInfo:', clientInfo);
      
      if (!clientInfo) {
        console.error('clientInfo 为空！');
        return res.status(500).json({
          code: 500,
          message: 'clientInfo 未定义'
        });
      }
      
      const { channel, userId } = clientInfo;
      
      console.log('获取福利中心任务列表:', { channel, userId });
      
      // 从body或query中获取参数（支持POST和GET）
      const { page = 1, limit = 20 } = { ...req.query, ...req.body };
      
      console.log('查询参数:', { page, limit });
      
      // 调用服务获取福利任务列表
      console.log('准备调用 taskService.getWelfareTasks...');
      const tasks = await taskService.getWelfareTasks({
        userId: userId as string,
        channel: channel as string,
        page: parseInt(page as string),
        limit: parseInt(limit as string)
      });
      console.log('taskService.getWelfareTasks 返回成功');
      
      return successResponse(res, tasks, '获取福利任务列表成功');
    } catch (error) {
      console.error('getWelfareTasks 错误:', error);
      next(error);
    }
  }

  /**
   * 获取积分墙配置信息
   * 返回文字、背景色等UI配置
   */
  async getOfferwallConfig(req: Request, res: Response, next: NextFunction) {
    try {
      const clientInfo = (req as any).clientInfo;
      
      console.log('=== getOfferwallConfig 开始 ===');
      console.log('clientInfo:', clientInfo);
      
      if (!clientInfo) {
        console.error('clientInfo 为空！');
        return res.status(500).json({
          code: 500,
          message: 'clientInfo 未定义'
        });
      }
      
      const { channel } = clientInfo;
      console.log('获取积分墙配置信息, channel:', channel);
      
      // 调用服务获取配置数据
      const config = await taskService.getOfferwallConfig(channel as string);
      console.log('配置数据获取成功:', config);
      
      return successResponse(res, config, '获取配置信息成功');
    } catch (error) {
      console.error('getOfferwallConfig 错误:', error);
      next(error);
    }
  }
}

export default new ClientTaskController();
