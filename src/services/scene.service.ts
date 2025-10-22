import { Op } from 'sequelize';
import sequelize from '../config/database';
import Scene, { SceneCreationAttributes } from '../models/scene.model';
import SceneTaskRelation from '../models/sceneTaskRelation.model';
import OfferwallSceneRelation from '../models/offerwallSceneRelation.model';
import OfferwallConfig from '../models/offerwallConfig.model';
import Task from '../models/task.model';

class SceneService {
  /**
   * 创建场景
   */
  async createScene(data: SceneCreationAttributes): Promise<Scene> {
    try {
      // 检查同一应用下场景编码是否重复
      const existing = await Scene.findOne({
        where: {
          appId: data.appId,
          code: data.code
        }
      });

      if (existing) {
        throw new Error(`场景编码 ${data.code} 已存在`);
      }

      const scene = await Scene.create(data);
      return scene;
    } catch (error) {
      console.error('创建场景失败:', error);
      throw error;
    }
  }

  /**
   * 获取场景列表
   */
  async getSceneList(params: {
    appId?: number;
    code?: string;
    status?: number;
    page?: number;
    limit?: number;
  }): Promise<{ scenes: Scene[]; total: number }> {
    try {
      const { appId, code, status, page = 1, limit = 10 } = params;
      const where: any = {};

      if (appId) where.appId = appId;
      if (code) where.code = { [Op.like]: `%${code}%` };
      if (status !== undefined) where.status = status;

      const { rows: scenes, count: total } = await Scene.findAndCountAll({
        where,
        order: [
          ['priority', 'DESC'],
          ['sort', 'ASC'],
          ['id', 'DESC']
        ],
        limit,
        offset: (page - 1) * limit
      });

      return { scenes, total };
    } catch (error) {
      console.error('获取场景列表失败:', error);
      throw error;
    }
  }

  /**
   * 获取场景详情
   */
  async getSceneById(id: number): Promise<Scene | null> {
    try {
      const scene = await Scene.findByPk(id);
      return scene;
    } catch (error) {
      console.error('获取场景详情失败:', error);
      throw error;
    }
  }

  /**
   * 更新场景
   */
  async updateScene(id: number, data: Partial<SceneCreationAttributes>): Promise<Scene> {
    try {
      const scene = await Scene.findByPk(id);
      if (!scene) {
        throw new Error('场景不存在');
      }

      // 如果更新编码，检查是否重复
      if (data.code && data.code !== scene.code) {
        const existing = await Scene.findOne({
          where: {
            appId: scene.appId,
            code: data.code,
            id: { [Op.ne]: id }
          }
        });

        if (existing) {
          throw new Error(`场景编码 ${data.code} 已存在`);
        }
      }

      await scene.update(data);
      return scene;
    } catch (error) {
      console.error('更新场景失败:', error);
      throw error;
    }
  }

  /**
   * 删除场景
   */
  async deleteScene(id: number): Promise<void> {
    try {
      const scene = await Scene.findByPk(id);
      if (!scene) {
        throw new Error('场景不存在');
      }

      await scene.destroy();
    } catch (error) {
      console.error('删除场景失败:', error);
      throw error;
    }
  }

  /**
   * 批量添加任务到场景
   */
  async addTasksToScene(sceneId: number, tasks: {
    taskId: number;
    priority?: number;
    position?: number;
    weight?: number;
  }[]): Promise<void> {
    try {
      // 检查场景是否存在
      const scene = await Scene.findByPk(sceneId);
      if (!scene) {
        throw new Error('场景不存在');
      }

      // 批量创建关系
      const relations = tasks.map(task => ({
        sceneId,
        taskId: task.taskId,
        priority: task.priority || 0,
        position: task.position,
        weight: task.weight || 1,
        status: 1
      }));

      await SceneTaskRelation.bulkCreate(relations, {
        ignoreDuplicates: true // 忽略重复的关系
      });
    } catch (error) {
      console.error('添加任务到场景失败:', error);
      throw error;
    }
  }

  /**
   * 从场景移除任务
   */
  async removeTaskFromScene(sceneId: number, taskId: number): Promise<void> {
    try {
      await SceneTaskRelation.destroy({
        where: {
          sceneId,
          taskId
        }
      });
    } catch (error) {
      console.error('从场景移除任务失败:', error);
      throw error;
    }
  }

  /**
   * 更新场景任务的优先级
   */
  async updateSceneTaskPriority(
    sceneId: number, 
    taskId: number, 
    priority: number,
    position?: number
  ): Promise<void> {
    try {
      const relation = await SceneTaskRelation.findOne({
        where: { sceneId, taskId }
      });

      if (!relation) {
        throw new Error('场景任务关系不存在');
      }

      await relation.update({ priority, position });
    } catch (error) {
      console.error('更新场景任务优先级失败:', error);
      throw error;
    }
  }

  /**
   * 获取场景的任务列表
   */
  async getSceneTasks(sceneId: number, params?: {
    status?: number;
    limit?: number;
  }): Promise<any[]> {
    try {
      const { status = 1, limit } = params || {};
      
      const where: any = {
        sceneId,
        status
      };

      const queryOptions: any = {
        where,
        include: [{
          model: Task,
          as: 'task',
          where: { status: 1 },
          attributes: ['id', 'title', 'description', 'icon', 'rewardPoints', 'taskTypeId']
        }],
        order: [
          // MySQL 不支持 NULLS LAST，使用 COALESCE 处理 NULL 值
          [sequelize.fn('COALESCE', sequelize.col('SceneTaskRelation.position'), 999999), 'ASC'],
          ['priority', 'DESC'],
          ['id', 'ASC']
        ]
      };

      if (limit) {
        queryOptions.limit = limit;
      }

      const relations = await SceneTaskRelation.findAll(queryOptions);
      
      return relations.map((rel: any) => ({
        relationId: rel.id,
        sceneId: rel.sceneId,
        taskId: rel.taskId,
        priority: rel.priority,
        position: rel.position,
        weight: rel.weight,
        task: rel.task
      }));
    } catch (error) {
      console.error('获取场景任务列表失败:', error);
      throw error;
    }
  }

  /**
   * 关联积分墙到场景
   */
  async linkOfferwallToScene(data: {
    offerwallConfigId: number;
    sceneId: number;
    displayCount?: number;
    displayStrategy?: 'priority' | 'random' | 'rotation';
  }): Promise<OfferwallSceneRelation> {
    try {
      // 检查是否已存在
      const existing = await OfferwallSceneRelation.findOne({
        where: {
          offerwallConfigId: data.offerwallConfigId,
          sceneId: data.sceneId
        }
      });

      if (existing) {
        // 已存在则更新
        await existing.update({
          displayCount: data.displayCount || existing.displayCount,
          displayStrategy: data.displayStrategy || existing.displayStrategy
        });
        return existing;
      }

      // 创建新关系
      const relation = await OfferwallSceneRelation.create({
        offerwallConfigId: data.offerwallConfigId,
        sceneId: data.sceneId,
        displayCount: data.displayCount || 10,
        displayStrategy: data.displayStrategy || 'priority',
        autoRefresh: 0,
        sort: 0,
        status: 1
      });

      return relation;
    } catch (error) {
      console.error('关联积分墙到场景失败:', error);
      throw error;
    }
  }

  /**
   * 取消积分墙与场景的关联
   */
  async unlinkOfferwallFromScene(offerwallConfigId: number, sceneId: number): Promise<void> {
    try {
      await OfferwallSceneRelation.destroy({
        where: {
          offerwallConfigId,
          sceneId
        }
      });
    } catch (error) {
      console.error('取消积分墙场景关联失败:', error);
      throw error;
    }
  }

  /**
   * 获取客户端场景配置(核心API)
   * 根据场景编码获取完整的配置信息(积分墙UI配置 + 任务列表)
   */
  async getClientSceneConfig(params: {
    appId: number;
    sceneCode: string;
    platform?: string;
  }): Promise<{
    scene: Scene | null;
    offerwallConfig: OfferwallConfig | null;
    tasks: any[];
  }> {
    try {
      const { appId, sceneCode, platform } = params;

      // 1. 获取场景信息
      const scene = await Scene.findOne({
        where: {
          appId,
          code: sceneCode,
          status: 1
        }
      });

      if (!scene) {
        return {
          scene: null,
          offerwallConfig: null,
          tasks: []
        };
      }

      // 2. 获取该场景关联的积分墙配置
      const offerwallRelation: any = await OfferwallSceneRelation.findOne({
        where: {
          sceneId: scene.id,
          status: 1
        },
        include: [{
          model: OfferwallConfig,
          as: 'offerwallConfig',
          where: {
            status: 2, // 已锁定的配置
            ...(platform && { platform })
          }
        }],
        order: [['sort', 'ASC']]
      });

      const offerwallConfig = offerwallRelation?.offerwallConfig || null;
      const displayCount = offerwallRelation?.displayCount || 10;

      // 3. 获取该场景的任务列表
      const tasks = await this.getSceneTasks(scene.id, {
        status: 1,
        limit: displayCount
      });

      return {
        scene,
        offerwallConfig,
        tasks
      };
    } catch (error) {
      console.error('获取客户端场景配置失败:', error);
      throw error;
    }
  }
}

export default new SceneService();
