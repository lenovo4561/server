import { Op } from 'sequelize';
import crypto from 'crypto';
import App from '../models/app.model';
import { User } from '../models';

/**
 * App应用管理服务
 */
class AppService {
  /**
   * 生成App密钥
   */
  private generateAppKey(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  /**
   * 生成App秘钥
   */
  private generateAppSecret(): string {
    return crypto.randomBytes(64).toString('hex');
  }

  /**
   * 创建应用
   */
  async createApp(data: {
    name: string;
    package_name: string;
    platform: 'android' | 'ios' | 'web';
    icon_url?: string;
    client_id: number;
    status?: number;
    enable_whitelist?: number;
    ip_whitelist?: string;
    enable_statistics?: number;
    default_language?: string;
    default_region?: string;
    extra_config?: any;
    remark?: string;
  }) {
    // 生成app_key和app_secret
    const app_key = this.generateAppKey();
    const app_secret = this.generateAppSecret();

    const app = await App.create({
      ...data,
      app_key,
      app_secret
    });

    return app;
  }

  /**
   * 更新应用
   */
  async updateApp(id: number, data: Partial<{
    name: string;
    package_name: string;
    platform: 'android' | 'ios' | 'web';
    icon_url: string;
    status: number;
    enable_whitelist: number;
    ip_whitelist: string;
    enable_statistics: number;
    default_language: string;
    default_region: string;
    extra_config: any;
    remark: string;
  }>) {
    const app = await App.findByPk(id);
    if (!app) {
      throw new Error('应用不存在');
    }

    await app.update(data);
    return app;
  }

  /**
   * 删除应用
   */
  async deleteApp(id: number) {
    const app = await App.findByPk(id);
    if (!app) {
      throw new Error('应用不存在');
    }

    await app.destroy();
    return true;
  }

  /**
   * 获取应用详情
   */
  async getAppById(id: number) {
    const app = await App.findByPk(id, {
      include: [
        {
          model: User,
          as: 'client',
          attributes: ['id', 'username', 'email']
        }
      ]
    });

    if (!app) {
      throw new Error('应用不存在');
    }

    return app;
  }

  /**
   * 通过app_key获取应用
   */
  async getAppByKey(app_key: string) {
    const app = await App.findOne({
      where: { app_key }
    });

    if (!app) {
      throw new Error('应用不存在');
    }

    return app;
  }

  /**
   * 获取应用列表
   */
  async getAppList(params: {
    page?: number;
    pageSize?: number;
    client_id?: number;
    platform?: string;
    status?: number;
    keyword?: string;
  }) {
    // 确保数字类型参数正确转换
    const page = parseInt(params.page as any) || 1;
    const pageSize = parseInt(params.pageSize as any) || 10;
    const client_id = params.client_id ? parseInt(params.client_id as any) : undefined;
    const status = params.status !== undefined ? parseInt(params.status as any) : undefined;
    const { platform, keyword } = params;

    const where: any = {};

    // 按客户筛选
    if (client_id) {
      where.client_id = client_id;
    }

    // 按平台筛选
    if (platform) {
      where.platform = platform;
    }

    // 按状态筛选
    if (status !== undefined) {
      where.status = status;
    }

    // 关键词搜索
    if (keyword) {
      where[Op.or] = [
        { name: { [Op.like]: `%${keyword}%` } },
        { package_name: { [Op.like]: `%${keyword}%` } }
      ];
    }

    const { count, rows } = await App.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: 'client',
          attributes: ['id', 'username', 'email']
        }
      ],
      order: [['created_at', 'DESC']],
      limit: pageSize,
      offset: (page - 1) * pageSize
    });

    return {
      total: count,
      page,
      pageSize,
      totalPages: Math.ceil(count / pageSize),
      list: rows
    };
  }

  /**
   * 获取客户的所有应用
   */
  async getAppsByClientId(client_id: number) {
    const apps = await App.findAll({
      where: { client_id },
      order: [['created_at', 'DESC']]
    });

    return apps;
  }

  /**
   * 重置App密钥
   */
  async resetAppKey(id: number) {
    const app = await App.findByPk(id);
    if (!app) {
      throw new Error('应用不存在');
    }

    const app_key = this.generateAppKey();
    const app_secret = this.generateAppSecret();

    await app.update({
      app_key,
      app_secret
    });

    return app;
  }

  /**
   * 更新应用状态
   */
  async updateAppStatus(id: number, status: number) {
    const app = await App.findByPk(id);
    if (!app) {
      throw new Error('应用不存在');
    }

    await app.update({ status });
    return app;
  }

  /**
   * 验证App密钥
   */
  async verifyAppKey(app_key: string, app_secret: string): Promise<App | null> {
    const app = await App.findOne({
      where: {
        app_key,
        app_secret,
        status: 1
      }
    });

    return app;
  }

  /**
   * 验证IP白名单
   */
  validateIpWhitelist(app: App, clientIp: string): boolean {
    // 如果未启用白名单,直接通过
    if (!app.enable_whitelist) {
      return true;
    }

    // 如果没有配置白名单,拒绝访问
    if (!app.ip_whitelist) {
      return false;
    }

    // 解析白名单
    const whitelist = app.ip_whitelist.split(',').map(ip => ip.trim());

    // 检查IP是否在白名单中
    return whitelist.includes(clientIp);
  }

  /**
   * 更新积分墙配置
   */
  async updatePointsWallConfig(id: number, config: {
    enable_whitelist?: number;
    ip_whitelist?: string;
    enable_statistics?: number;
    default_language?: string;
    default_region?: string;
    extra_config?: any;
  }) {
    const app = await App.findByPk(id);
    if (!app) {
      throw new Error('应用不存在');
    }

    await app.update(config);
    return app;
  }

  /**
   * 获取应用统计
   */
  async getAppStatistics(id: number) {
    const app = await App.findByPk(id);
    if (!app) {
      throw new Error('应用不存在');
    }

    // TODO: 这里可以添加更多统计逻辑
    // 例如: 任务数量、用户数量、积分发放量等

    return {
      app_id: app.id,
      app_name: app.name,
      platform: app.platform,
      status: app.status,
      created_at: app.created_at
    };
  }
}

export default new AppService();
