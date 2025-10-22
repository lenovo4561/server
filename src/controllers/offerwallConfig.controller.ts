import { Context } from 'koa';
import offerwallConfigService from '../services/offerwallConfig.service';
import { success, error, paginate } from '../utils/response';

/**
 * 积分墙配置控制器
 */
class OfferwallConfigController {
  /**
   * 创建积分墙配置
   * POST /api/offerwall-configs
   */
  async createConfig(ctx: Context) {
    try {
      const configData = ctx.request.body as any;

      // 验证必填字段
      if (!configData.app_id) {
        return error(ctx, '应用ID不能为空', 400);
      }

      if (!configData.name) {
        return error(ctx, '内容名称不能为空', 400);
      }

      const config = await offerwallConfigService.createConfig(configData);

      success(ctx, config, '创建成功');
    } catch (err: any) {
      console.error('创建积分墙配置失败:', err);
      error(ctx, err.message || '创建失败');
    }
  }

  /**
   * 获取配置列表
   * GET /api/offerwall-configs
   */
  async getConfigList(ctx: Context) {
    try {
      const {
        page = 1,
        pageSize = 10,
        app_id,
        type,
        platform,
        status,
        keyword
      } = ctx.query;

      const result = await offerwallConfigService.getConfigList({
        page: Number(page),
        pageSize: Number(pageSize),
        app_id: app_id ? Number(app_id) : undefined,
        type: type as string,
        platform: platform as string,
        status: status !== undefined ? Number(status) : undefined,
        keyword: keyword as string
      });

      success(ctx, result);
    } catch (err: any) {
      console.error('获取配置列表失败:', err);
      error(ctx, err.message || '获取失败');
    }
  }

  /**
   * 获取配置详情
   * GET /api/offerwall-configs/:id
   */
  async getConfigById(ctx: Context) {
    try {
      const { id } = ctx.params;

      if (!id) {
        return error(ctx, '配置ID不能为空', 400);
      }

      const config = await offerwallConfigService.getConfigById(Number(id));

      if (!config) {
        return error(ctx, '配置不存在', 404);
      }

      success(ctx, config);
    } catch (err: any) {
      console.error('获取配置详情失败:', err);
      error(ctx, err.message || '获取失败');
    }
  }

  /**
   * 更新配置
   * PUT /api/offerwall-configs/:id
   */
  async updateConfig(ctx: Context) {
    try {
      const { id } = ctx.params;
      const updateData = ctx.request.body as any;

      if (!id) {
        return error(ctx, '配置ID不能为空', 400);
      }

      const config = await offerwallConfigService.updateConfig(
        Number(id),
        updateData
      );

      if (!config) {
        return error(ctx, '配置不存在', 404);
      }

      success(ctx, config, '更新成功');
    } catch (err: any) {
      console.error('更新配置失败:', err);
      error(ctx, err.message || '更新失败');
    }
  }

  /**
   * 删除配置
   * DELETE /api/offerwall-configs/:id
   */
  async deleteConfig(ctx: Context) {
    try {
      const { id } = ctx.params;

      if (!id) {
        return error(ctx, '配置ID不能为空', 400);
      }

      await offerwallConfigService.deleteConfig(Number(id));

      success(ctx, null, '删除成功');
    } catch (err: any) {
      console.error('删除配置失败:', err);
      error(ctx, err.message || '删除失败');
    }
  }

  /**
   * 批量删除配置
   * POST /api/offerwall-configs/batch-delete
   */
  async batchDeleteConfigs(ctx: Context) {
    try {
      const { ids } = ctx.request.body as any;

      if (!ids || !Array.isArray(ids) || ids.length === 0) {
        return error(ctx, '请选择要删除的配置', 400);
      }

      const deletedCount = await offerwallConfigService.batchDeleteConfigs(ids);

      success(ctx, { deletedCount }, `成功删除 ${deletedCount} 个配置`);
    } catch (err: any) {
      console.error('批量删除配置失败:', err);
      error(ctx, err.message || '批量删除失败');
    }
  }

  /**
   * 锁定配置（发布到客户端）
   * POST /api/offerwall-configs/:id/lock
   */
  async lockConfig(ctx: Context) {
    try {
      const { id } = ctx.params;

      if (!id) {
        return error(ctx, '配置ID不能为空', 400);
      }

      const config = await offerwallConfigService.toggleConfigLock(
        Number(id),
        true
      );

      if (!config) {
        return error(ctx, '配置不存在', 404);
      }

      success(ctx, config, '配置已锁定并发布到客户端');
    } catch (err: any) {
      console.error('锁定配置失败:', err);
      error(ctx, err.message || '锁定失败');
    }
  }

  /**
   * 解锁配置
   * POST /api/offerwall-configs/:id/unlock
   */
  async unlockConfig(ctx: Context) {
    try {
      const { id } = ctx.params;

      if (!id) {
        return error(ctx, '配置ID不能为空', 400);
      }

      const config = await offerwallConfigService.toggleConfigLock(
        Number(id),
        false
      );

      if (!config) {
        return error(ctx, '配置不存在', 404);
      }

      success(ctx, config, '配置已解锁');
    } catch (err: any) {
      console.error('解锁配置失败:', err);
      error(ctx, err.message || '解锁失败');
    }
  }

  /**
   * 获取客户端配置（供客户端调用）
   * GET /api/client/offerwall-configs
   */
  async getClientConfig(ctx: Context) {
    try {
      const { app_id, type, platform } = ctx.query;

      if (!app_id) {
        return error(ctx, '应用ID不能为空', 400);
      }

      const configs = await offerwallConfigService.getClientConfig({
        app_id: Number(app_id),
        type: type as string,
        platform: platform as string
      });

      success(ctx, configs);
    } catch (err: any) {
      console.error('获取客户端配置失败:', err);
      error(ctx, err.message || '获取失败');
    }
  }

  /**
   * 复制配置
   * POST /api/offerwall-configs/:id/duplicate
   */
  async duplicateConfig(ctx: Context) {
    try {
      const { id } = ctx.params;

      if (!id) {
        return error(ctx, '配置ID不能为空', 400);
      }

      const config = await offerwallConfigService.duplicateConfig(Number(id));

      if (!config) {
        return error(ctx, '原配置不存在', 404);
      }

      success(ctx, config, '复制成功');
    } catch (err: any) {
      console.error('复制配置失败:', err);
      error(ctx, err.message || '复制失败');
    }
  }
}

export default new OfferwallConfigController();
