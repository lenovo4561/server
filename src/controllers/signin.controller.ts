import { Request, Response, NextFunction } from 'express';
import signinService from '../services/signin.service';
import { successResponse, errorResponse } from '../utils/response';

class SigninController {
  /**
   * 获取签到配置(后台)
   */
  async getSigninConfigs(req: Request, res: Response, next: NextFunction) {
    try {
      const configs = await signinService.getSigninConfigs();
      return successResponse(res, configs, '获取签到配置成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取用户签到状态(客户端)
   */
  async getUserSigninStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user.id;
      const status = await signinService.getUserSigninStatus(userId);
      return successResponse(res, status, '获取签到状态成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 用户签到(客户端)
   */
  async userSignin(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user.id;
      const result = await signinService.userSignin(userId);
      return successResponse(res, result, '签到成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取用户签到历史(后台)
   */
  async getUserSigninHistory(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await signinService.getUserSigninHistory(req.query);
      return successResponse(res, result, '获取签到历史成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取当前用户签到历史(客户端)
   */
  async getMySigninHistory(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user.id;
      const result = await signinService.getUserSigninHistory({
        ...req.query,
        userId
      });
      return successResponse(res, result, '获取签到历史成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 管理员补签
   */
  async adminSupplementSignin(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId, date, rewardPoints } = req.body;
      const result = await signinService.adminSupplementSignin(userId, date, rewardPoints);
      return successResponse(res, result, '补签成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 创建签到配置
   */
  async createSigninConfig(req: Request, res: Response, next: NextFunction) {
    try {
      const config = await signinService.createSigninConfig(req.body);
      return successResponse(res, config, '创建签到配置成功', 201);
    } catch (error) {
      next(error);
    }
  }

  /**
   * 更新签到配置
   */
  async updateSigninConfig(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id);
      const config = await signinService.updateSigninConfig(id, req.body);
      return successResponse(res, config, '更新签到配置成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 删除签到配置
   */
  async deleteSigninConfig(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id);
      await signinService.deleteSigninConfig(id);
      return successResponse(res, null, '删除签到配置成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 批量设置签到配置
   */
  async batchSetSigninConfigs(req: Request, res: Response, next: NextFunction) {
    try {
      const { configs } = req.body;
      const result = await signinService.batchSetSigninConfigs(configs);
      return successResponse(res, result, '批量设置签到配置成功');
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取签到统计数据
   */
  async getSigninStatistics(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await signinService.getSigninStatistics(req.query);
      return successResponse(res, result, '获取签到统计成功');
    } catch (error) {
      next(error);
    }
  }
}

export default new SigninController();
