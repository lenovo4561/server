import { Request, Response, NextFunction } from 'express';
import adService from '../services/ad.service';
import { successResponse, errorResponse } from '../utils/response';

class AdController {
  /**
   * 获取广告配置列表(后台)
   */
  async getAdConfigs(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await adService.getAdConfigs(req.query);
      return successResponse(res, result, '获取广告配置列表成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取广告配置详情
   */
  async getAdConfigById(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id);
      const adConfig = await adService.getAdConfigById(id);
      return successResponse(res, adConfig, '获取广告配置详情成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 创建广告配置
   */
  async createAdConfig(req: Request, res: Response, next: NextFunction) {
    try {
      const adConfig = await adService.createAdConfig(req.body);
      return successResponse(res, adConfig, '创建广告配置成功', 201);
    } catch (error) {
      next(error);
    }
  }

  /**
   * 更新广告配置
   */
  async updateAdConfig(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id);
      const adConfig = await adService.updateAdConfig(id, req.body);
      return successResponse(res, adConfig, '更新广告配置成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 删除广告配置
   */
  async deleteAdConfig(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id);
      await adService.deleteAdConfig(id);
      return successResponse(res, null, '删除广告配置成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取可用广告(客户端)
   */
  async getAvailableAds(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user.id;
      const { adType } = req.query;
      const ads = await adService.getAvailableAds(userId, adType as string);
      return successResponse(res, ads, '获取可用广告成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 记录广告观看(客户端)
   */
  async recordAdWatch(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user.id;
      const adConfigId = parseInt(req.params.id);
      const { watchDuration, taskId } = req.body;
      const result = await adService.recordAdWatch(userId, adConfigId, watchDuration, taskId);
      return successResponse(res, result, '记录广告观看成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取用户广告观看记录
   */
  async getUserAdRecords(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await adService.getUserAdRecords(req.query);
      return successResponse(res, result, '获取广告观看记录成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取当前用户广告观看记录(客户端)
   */
  async getMyAdRecords(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user.id;
      const result = await adService.getUserAdRecords({
        ...req.query,
        userId
      });
      return successResponse(res, result, '获取广告观看记录成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取广告统计数据
   */
  async getAdStatistics(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await adService.getAdStatistics(req.query);
      return successResponse(res, result, '获取广告统计成功');
    } catch (error) {
      next(error);
    }
  }
}

export default new AdController();
