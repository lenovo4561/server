import { Context } from 'koa';
import sceneService from '../services/scene.service';
import { success, error } from '../utils/response';

class SceneController {
  /**
   * 创建场景
   * POST /api/admin/scenes
   */
  async createScene(ctx: Context) {
    try {
      const data = ctx.request.body as any;
      const scene = await sceneService.createScene(data);
      success(ctx, scene, '场景创建成功');
    } catch (err: any) {
      error(ctx, err.message, 400);
    }
  }

  /**
   * 获取场景列表
   * GET /api/admin/scenes
   */
  async getSceneList(ctx: Context) {
    try {
      const { appId, code, status, page, limit } = ctx.query;
      
      const result = await sceneService.getSceneList({
        appId: appId ? Number(appId) : undefined,
        code: code as string,
        status: status ? Number(status) : undefined,
        page: page ? Number(page) : 1,
        limit: limit ? Number(limit) : 10
      });

      success(ctx, result, '获取场景列表成功');
    } catch (err: any) {
      error(ctx, err.message);
    }
  }

  /**
   * 获取场景详情
   * GET /api/admin/scenes/:id
   */
  async getSceneById(ctx: Context) {
    try {
      const { id } = ctx.params;
      const scene = await sceneService.getSceneById(Number(id));
      
      if (!scene) {
        error(ctx, '场景不存在', 404);
        return;
      }

      success(ctx, scene, '获取场景详情成功');
    } catch (err: any) {
      error(ctx, err.message);
    }
  }

  /**
   * 更新场景
   * PUT /api/admin/scenes/:id
   */
  async updateScene(ctx: Context) {
    try {
      const { id } = ctx.params;
      const data = ctx.request.body as any;
      
      const scene = await sceneService.updateScene(Number(id), data);
      success(ctx, scene, '场景更新成功');
    } catch (err: any) {
      error(ctx, err.message, 400);
    }
  }

  /**
   * 删除场景
   * DELETE /api/admin/scenes/:id
   */
  async deleteScene(ctx: Context) {
    try {
      const { id } = ctx.params;
      await sceneService.deleteScene(Number(id));
      success(ctx, null, '场景删除成功');
    } catch (err: any) {
      error(ctx, err.message, 400);
    }
  }

  /**
   * 批量添加任务到场景
   * POST /api/admin/scenes/:id/tasks
   */
  async addTasksToScene(ctx: Context) {
    try {
      const { id } = ctx.params;
      const { tasks } = ctx.request.body as any;

      if (!Array.isArray(tasks) || tasks.length === 0) {
        error(ctx, '请提供任务列表', 400);
        return;
      }

      await sceneService.addTasksToScene(Number(id), tasks);
      success(ctx, null, '任务添加成功');
    } catch (err: any) {
      error(ctx, err.message, 400);
    }
  }

  /**
   * 从场景移除任务
   * DELETE /api/admin/scenes/:id/tasks/:taskId
   */
  async removeTaskFromScene(ctx: Context) {
    try {
      const { id, taskId } = ctx.params;
      await sceneService.removeTaskFromScene(Number(id), Number(taskId));
      success(ctx, null, '任务移除成功');
    } catch (err: any) {
      error(ctx, err.message, 400);
    }
  }

  /**
   * 更新场景任务优先级
   * PUT /api/admin/scenes/:id/tasks/:taskId
   */
  async updateSceneTaskPriority(ctx: Context) {
    try {
      const { id, taskId } = ctx.params;
      const { priority, position } = ctx.request.body as any;

      await sceneService.updateSceneTaskPriority(
        Number(id),
        Number(taskId),
        priority,
        position
      );

      success(ctx, null, '任务优先级更新成功');
    } catch (err: any) {
      error(ctx, err.message, 400);
    }
  }

  /**
   * 获取场景的任务列表
   * GET /api/admin/scenes/:id/tasks
   */
  async getSceneTasks(ctx: Context) {
    try {
      const { id } = ctx.params;
      const { status, limit } = ctx.query;

      const tasks = await sceneService.getSceneTasks(Number(id), {
        status: status ? Number(status) : 1,
        limit: limit ? Number(limit) : undefined
      });

      success(ctx, tasks, '获取场景任务列表成功');
    } catch (err: any) {
      error(ctx, err.message);
    }
  }

  /**
   * 关联积分墙到场景
   * POST /api/admin/offerwalls/:id/scenes
   */
  async linkOfferwallToScene(ctx: Context) {
    try {
      const { id } = ctx.params;
      const { sceneId, displayCount, displayStrategy } = ctx.request.body as any;

      const relation = await sceneService.linkOfferwallToScene({
        offerwallConfigId: Number(id),
        sceneId: Number(sceneId),
        displayCount,
        displayStrategy
      });

      success(ctx, relation, '积分墙场景关联成功');
    } catch (err: any) {
      error(ctx, err.message, 400);
    }
  }

  /**
   * 取消积分墙与场景的关联
   * DELETE /api/admin/offerwalls/:id/scenes/:sceneId
   */
  async unlinkOfferwallFromScene(ctx: Context) {
    try {
      const { id, sceneId } = ctx.params;
      
      await sceneService.unlinkOfferwallFromScene(
        Number(id),
        Number(sceneId)
      );

      success(ctx, null, '取消关联成功');
    } catch (err: any) {
      error(ctx, err.message, 400);
    }
  }

  /**
   * 获取客户端场景配置(核心API，无需认证)
   * GET /api/client/scenes/:sceneCode/config
   */
  async getClientSceneConfig(ctx: Context) {
    try {
      const { sceneCode } = ctx.params;
      const { appId, platform } = ctx.query;

      if (!appId) {
        error(ctx, '请提供appId参数', 400);
        return;
      }

      const config = await sceneService.getClientSceneConfig({
        appId: Number(appId),
        sceneCode: sceneCode as string,
        platform: platform as string
      });

      success(ctx, config, '获取场景配置成功');
    } catch (err: any) {
      error(ctx, err.message);
    }
  }
}

export default new SceneController();
