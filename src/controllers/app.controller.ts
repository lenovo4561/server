import { Request, Response } from 'express';
import appService from '../services/app.service';

/**
 * App应用管理控制器
 */
class AppController {
  /**
   * 创建应用
   */
  async createApp(req: Request, res: Response) {
    try {
      console.log('=== 创建应用请求 ===');
      console.log('请求体:', req.body);
      console.log('请求头:', req.headers);
      
      const {
        name,
        package_name,
        platform,
        icon_url,
        client_id,
        status,
        enable_whitelist,
        ip_whitelist,
        enable_statistics,
        default_language,
        default_region,
        extra_config,
        remark
      } = req.body;

      // 参数验证
      if (!name || !package_name || !platform || !client_id) {
        console.log('参数验证失败:', { name, package_name, platform, client_id });
        res.status(400).json({
          code: 400,
          message: '缺少必填参数',
          data: null
        });
        return;
      }

      console.log('开始创建应用...');
      const app = await appService.createApp({
        name,
        package_name,
        platform,
        icon_url,
        client_id,
        status,
        enable_whitelist,
        ip_whitelist,
        enable_statistics,
        default_language,
        default_region,
        extra_config,
        remark
      });

      console.log('应用创建成功:', app.toJSON());
      res.json({
        code: 200,
        message: '创建成功',
        data: app
      });
    } catch (error: any) {
      console.error('创建应用失败:', error);
      res.status(500).json({
        code: 500,
        message: error.message || '创建失败',
        data: null
      });
    }
  }

  /**
   * 更新应用
   */
  async updateApp(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const app = await appService.updateApp(Number(id), updateData);

      res.json({
        code: 200,
        message: '更新成功',
        data: app
      });
    } catch (error: any) {
      res.status(500).json({
        code: 500,
        message: error.message || '更新失败',
        data: null
      });
    }
  }

  /**
   * 删除应用
   */
  async deleteApp(req: Request, res: Response) {
    try {
      const { id } = req.params;

      await appService.deleteApp(Number(id));

      res.json({
        code: 200,
        message: '删除成功',
        data: null
      });
    } catch (error: any) {
      res.status(500).json({
        code: 500,
        message: error.message || '删除失败',
        data: null
      });
    }
  }

  /**
   * 获取应用详情
   */
  async getAppById(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const app = await appService.getAppById(Number(id));

      res.json({
        code: 200,
        message: '获取成功',
        data: app
      });
    } catch (error: any) {
      res.status(500).json({
        code: 500,
        message: error.message || '获取失败',
        data: null
      });
    }
  }

  /**
   * 获取应用列表
   */
  async getAppList(req: Request, res: Response) {
    try {
      const {
        page,
        pageSize,
        client_id,
        platform,
        status,
        keyword
      } = req.query;

      const result = await appService.getAppList({
        page: page ? Number(page) : undefined,
        pageSize: pageSize ? Number(pageSize) : undefined,
        client_id: client_id ? Number(client_id) : undefined,
        platform: platform as string,
        status: status !== undefined ? Number(status) : undefined,
        keyword: keyword as string
      });

      res.json({
        code: 200,
        message: '获取成功',
        data: result
      });
    } catch (error: any) {
      res.status(500).json({
        code: 500,
        message: error.message || '获取失败',
        data: null
      });
    }
  }

  /**
   * 获取客户的所有应用
   */
  async getAppsByClientId(req: Request, res: Response) {
    try {
      const { client_id } = req.params;

      const apps = await appService.getAppsByClientId(Number(client_id));

      res.json({
        code: 200,
        message: '获取成功',
        data: apps
      });
    } catch (error: any) {
      res.status(500).json({
        code: 500,
        message: error.message || '获取失败',
        data: null
      });
    }
  }

  /**
   * 重置App密钥
   */
  async resetAppKey(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const app = await appService.resetAppKey(Number(id));

      res.json({
        code: 200,
        message: '重置成功',
        data: app
      });
    } catch (error: any) {
      res.status(500).json({
        code: 500,
        message: error.message || '重置失败',
        data: null
      });
    }
  }

  /**
   * 更新应用状态
   */
  async updateAppStatus(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (status === undefined) {
        res.status(400).json({
          code: 400,
          message: '缺少status参数',
          data: null
        });
        return;
      }

      const app = await appService.updateAppStatus(Number(id), status);

      res.json({
        code: 200,
        message: '更新成功',
        data: app
      });
    } catch (error: any) {
      res.status(500).json({
        code: 500,
        message: error.message || '更新失败',
        data: null
      });
    }
  }

  /**
   * 更新积分墙配置
   */
  async updatePointsWallConfig(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const config = req.body;

      const app = await appService.updatePointsWallConfig(Number(id), config);

      res.json({
        code: 200,
        message: '更新成功',
        data: app
      });
    } catch (error: any) {
      res.status(500).json({
        code: 500,
        message: error.message || '更新失败',
        data: null
      });
    }
  }

  /**
   * 获取应用统计
   */
  async getAppStatistics(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const statistics = await appService.getAppStatistics(Number(id));

      res.json({
        code: 200,
        message: '获取成功',
        data: statistics
      });
    } catch (error: any) {
      res.status(500).json({
        code: 500,
        message: error.message || '获取失败',
        data: null
      });
    }
  }
}

export default new AppController();
