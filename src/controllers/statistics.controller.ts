import { Request, Response, NextFunction } from 'express';
import statisticsService from '../services/statistics.service';
import { successResponse, errorResponse } from '../utils/response';

class StatisticsController {
  /**
   * 获取积分墙总览数据
   */
  async getOverview(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await statisticsService.getOverview(req.query);
      return successResponse(res, result, '获取总览数据成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取任务统计数据
   */
  async getTaskStatistics(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await statisticsService.getTaskStatistics(req.query);
      return successResponse(res, result, '获取任务统计成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取任务趋势数据
   */
  async getTaskTrend(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await statisticsService.getTaskTrend(req.query);
      return successResponse(res, result, '获取任务趋势成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取积分趋势数据
   */
  async getPointsTrend(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await statisticsService.getPointsTrend(req.query);
      return successResponse(res, result, '获取积分趋势成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取积分来源分布
   */
  async getPointsSourceDistribution(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await statisticsService.getPointsSourceDistribution(req.query);
      return successResponse(res, result, '获取积分来源分布成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取用户行为分析
   */
  async getUserBehaviorAnalysis(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await statisticsService.getUserBehaviorAnalysis(req.query);
      return successResponse(res, result, '获取用户行为分析成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取热门任务排行
   */
  async getPopularTasks(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await statisticsService.getPopularTasks(req.query);
      return successResponse(res, result, '获取热门任务排行成功');
    } catch (error) {
      next(error);
    }
  }
}

export default new StatisticsController();
