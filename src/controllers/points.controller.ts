import { Request, Response, NextFunction } from 'express';
import pointsService from '../services/points.service';
import { successResponse, errorResponse } from '../utils/response';

class PointsController {
  /**
   * 获取用户积分信息
   */
  async getUserPoints(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = parseInt(req.params.userId) || (req as any).user?.id;
      const points = await pointsService.getUserPoints(userId);
      return successResponse(res, points, '获取用户积分成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取当前用户积分(客户端)
   */
  async getMyPoints(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user.id;
      const points = await pointsService.getUserPoints(userId);
      return successResponse(res, points, '获取积分成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 增加用户积分(管理员)
   */
  async addPoints(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId, points, sourceType, sourceId, remark } = req.body;
      const result = await pointsService.addPoints(userId, points, sourceType, sourceId, remark);
      return successResponse(res, result, '增加积分成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 扣减用户积分(管理员)
   */
  async deductPoints(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId, points, sourceType, sourceId, remark } = req.body;
      const result = await pointsService.deductPoints(userId, points, sourceType, sourceId, remark);
      return successResponse(res, result, '扣减积分成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 冻结积分(管理员)
   */
  async freezePoints(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId, points, sourceType, sourceId, remark } = req.body;
      const result = await pointsService.freezePoints(userId, points, sourceType, sourceId, remark);
      return successResponse(res, result, '冻结积分成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 解冻积分(管理员)
   */
  async unfreezePoints(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId, points, sourceType, sourceId, remark } = req.body;
      const result = await pointsService.unfreezePoints(userId, points, sourceType, sourceId, remark);
      return successResponse(res, result, '解冻积分成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 管理员调整积分
   */
  async adminAdjustPoints(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId, points, remark } = req.body;
      const result = await pointsService.adminAdjustPoints(userId, points, remark);
      return successResponse(res, result, '调整积分成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取积分变动记录
   */
  async getPointsLogs(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await pointsService.getPointsLogs(req.query);
      return successResponse(res, result, '获取积分记录成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取当前用户积分记录(客户端)
   */
  async getMyPointsLogs(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user.id;
      const result = await pointsService.getPointsLogs({
        ...req.query,
        userId
      });
      return successResponse(res, result, '获取积分记录成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取积分统计数据
   */
  async getPointsStatistics(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await pointsService.getPointsStatistics(req.query);
      return successResponse(res, result, '获取积分统计成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取积分排行榜
   */
  async getPointsRanking(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await pointsService.getPointsRanking(req.query);
      return successResponse(res, result, '获取排行榜成功');
    } catch (error) {
      next(error);
    }
  }
}

export default new PointsController();
