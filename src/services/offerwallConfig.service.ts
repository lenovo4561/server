import OfferwallConfig, {
  OfferwallConfigAttributes
} from '../models/offerwallConfig.model';
import App from '../models/app.model';
import { Op } from 'sequelize';

/**
 * 积分墙配置服务类
 */
class OfferwallConfigService {
  /**
   * 创建积分墙配置
   */
  async createConfig(
    configData: Partial<OfferwallConfigAttributes>
  ): Promise<OfferwallConfig> {
    try {
      const config = await OfferwallConfig.create(configData as any);
      return config;
    } catch (error) {
      console.error('创建积分墙配置失败:', error);
      throw new Error('创建积分墙配置失败');
    }
  }

  /**
   * 获取配置列表（分页）
   */
  async getConfigList(params: {
    page?: number;
    pageSize?: number;
    app_id?: number;
    type?: string;
    platform?: string;
    status?: number;
    keyword?: string;
  }): Promise<{
    list: OfferwallConfig[];
    total: number;
    page: number;
    pageSize: number;
  }> {
    try {
      const {
        page = 1,
        pageSize = 10,
        app_id,
        type,
        platform,
        status,
        keyword
      } = params;

      const offset = (page - 1) * pageSize;

      // 构建查询条件
      const whereCondition: any = {};

      if (app_id) {
        whereCondition.app_id = app_id;
      }

      if (type) {
        whereCondition.type = type;
      }

      if (platform) {
        whereCondition.platform = platform;
      }

      if (status !== undefined) {
        whereCondition.status = status;
      }

      if (keyword) {
        whereCondition.name = {
          [Op.like]: `%${keyword}%`
        };
      }

      const { count, rows } = await OfferwallConfig.findAndCountAll({
        where: whereCondition,
        limit: pageSize,
        offset,
        order: [['created_at', 'DESC']],
        include: [
          {
            model: App,
            as: 'app',
            attributes: ['id', 'name', 'platform', 'icon_url']
          }
        ]
      });

      return {
        list: rows,
        total: count,
        page,
        pageSize
      };
    } catch (error) {
      console.error('获取配置列表失败:', error);
      throw new Error('获取配置列表失败');
    }
  }

  /**
   * 根据ID获取配置详情
   */
  async getConfigById(id: number): Promise<OfferwallConfig | null> {
    try {
      const config = await OfferwallConfig.findByPk(id, {
        include: [
          {
            model: App,
            as: 'app',
            attributes: ['id', 'name', 'platform', 'icon_url']
          }
        ]
      });
      return config;
    } catch (error) {
      console.error('获取配置详情失败:', error);
      throw new Error('获取配置详情失败');
    }
  }

  /**
   * 更新配置
   */
  async updateConfig(
    id: number,
    updateData: Partial<OfferwallConfigAttributes>
  ): Promise<OfferwallConfig | null> {
    try {
      const config = await OfferwallConfig.findByPk(id);

      if (!config) {
        throw new Error('配置不存在');
      }

      await config.update(updateData);
      return config;
    } catch (error) {
      console.error('更新配置失败:', error);
      throw error;
    }
  }

  /**
   * 删除配置
   */
  async deleteConfig(id: number): Promise<boolean> {
    try {
      const config = await OfferwallConfig.findByPk(id);

      if (!config) {
        throw new Error('配置不存在');
      }

      await config.destroy();
      return true;
    } catch (error) {
      console.error('删除配置失败:', error);
      throw error;
    }
  }

  /**
   * 批量删除配置
   */
  async batchDeleteConfigs(ids: number[]): Promise<number> {
    try {
      const deletedCount = await OfferwallConfig.destroy({
        where: {
          id: {
            [Op.in]: ids
          }
        }
      });
      return deletedCount;
    } catch (error) {
      console.error('批量删除配置失败:', error);
      throw new Error('批量删除配置失败');
    }
  }

  /**
   * 锁定/解锁配置
   */
  async toggleConfigLock(id: number, lock: boolean): Promise<OfferwallConfig | null> {
    try {
      const config = await OfferwallConfig.findByPk(id);

      if (!config) {
        throw new Error('配置不存在');
      }

      // 锁定: status = 2, 解锁: status = 1
      await config.update({ status: lock ? 2 : 1 });
      return config;
    } catch (error) {
      console.error('锁定/解锁配置失败:', error);
      throw error;
    }
  }

  /**
   * 获取客户端配置（用于客户端渲染任务中心）
   */
  async getClientConfig(params: {
    app_id: number;
    type?: string;
    platform?: string;
  }): Promise<OfferwallConfig[]> {
    try {
      const { app_id, type = 'offerwall_plus', platform } = params;

      const whereCondition: any = {
        app_id,
        type,
        status: 2 // 只返回已锁定（已发布）的配置
      };

      if (platform) {
        whereCondition.platform = platform;
      }

      const configs = await OfferwallConfig.findAll({
        where: whereCondition,
        order: [['created_at', 'DESC']]
      });

      return configs;
    } catch (error) {
      console.error('获取客户端配置失败:', error);
      throw new Error('获取客户端配置失败');
    }
  }

  /**
   * 复制配置
   */
  async duplicateConfig(id: number): Promise<OfferwallConfig | null> {
    try {
      const originalConfig = await OfferwallConfig.findByPk(id);

      if (!originalConfig) {
        throw new Error('原配置不存在');
      }

      // 复制配置（排除id和时间字段）
      const configData: any = originalConfig.toJSON();
      delete configData.id;
      delete configData.created_at;
      delete configData.updated_at;

      // 修改名称，避免重复
      configData.name = `${configData.name} (副本)`;
      configData.status = 1; // 复制的配置默认为启用状态

      const newConfig = await OfferwallConfig.create(configData);
      return newConfig;
    } catch (error) {
      console.error('复制配置失败:', error);
      throw error;
    }
  }
}

export default new OfferwallConfigService();
