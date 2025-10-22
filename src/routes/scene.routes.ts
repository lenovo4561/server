import Router from 'koa-router';
import sceneController from '../controllers/scene.controller';
import { koaAuthenticate } from '../middleware/auth.middleware';

const router = new Router();

// =============================================
// 管理后台 - 场景管理路由 (需要认证)
// =============================================

/**
 * @route   POST /api/admin/scenes
 * @desc    创建场景
 * @access  Private
 */
router.post('/admin/scenes', koaAuthenticate, sceneController.createScene);

/**
 * @route   GET /api/admin/scenes
 * @desc    获取场景列表
 * @access  Private
 */
router.get('/admin/scenes', koaAuthenticate, sceneController.getSceneList);

/**
 * @route   GET /api/admin/scenes/:id
 * @desc    获取场景详情
 * @access  Private
 */
router.get('/admin/scenes/:id', koaAuthenticate, sceneController.getSceneById);

/**
 * @route   PUT /api/admin/scenes/:id
 * @desc    更新场景
 * @access  Private
 */
router.put('/admin/scenes/:id', koaAuthenticate, sceneController.updateScene);

/**
 * @route   DELETE /api/admin/scenes/:id
 * @desc    删除场景
 * @access  Private
 */
router.delete('/admin/scenes/:id', koaAuthenticate, sceneController.deleteScene);

// =============================================
// 场景-任务关系管理
// =============================================

/**
 * @route   POST /api/admin/scenes/:id/tasks
 * @desc    批量添加任务到场景
 * @access  Private
 * @body    { tasks: [{ taskId, priority?, position?, weight? }] }
 */
router.post('/admin/scenes/:id/tasks', koaAuthenticate, sceneController.addTasksToScene);

/**
 * @route   GET /api/admin/scenes/:id/tasks
 * @desc    获取场景的任务列表
 * @access  Private
 */
router.get('/admin/scenes/:id/tasks', koaAuthenticate, sceneController.getSceneTasks);

/**
 * @route   PUT /api/admin/scenes/:id/tasks/:taskId
 * @desc    更新场景任务优先级
 * @access  Private
 * @body    { priority, position? }
 */
router.put('/admin/scenes/:id/tasks/:taskId', koaAuthenticate, sceneController.updateSceneTaskPriority);

/**
 * @route   DELETE /api/admin/scenes/:id/tasks/:taskId
 * @desc    从场景移除任务
 * @access  Private
 */
router.delete('/admin/scenes/:id/tasks/:taskId', koaAuthenticate, sceneController.removeTaskFromScene);

// =============================================
// 积分墙-场景关系管理
// =============================================

/**
 * @route   POST /api/admin/offerwalls/:id/scenes
 * @desc    关联积分墙到场景
 * @access  Private
 * @body    { sceneId, displayCount?, displayStrategy? }
 */
router.post('/admin/offerwalls/:id/scenes', koaAuthenticate, sceneController.linkOfferwallToScene);

/**
 * @route   DELETE /api/admin/offerwalls/:id/scenes/:sceneId
 * @desc    取消积分墙与场景的关联
 * @access  Private
 */
router.delete('/admin/offerwalls/:id/scenes/:sceneId', koaAuthenticate, sceneController.unlinkOfferwallFromScene);

// =============================================
// 客户端API (无需认证)
// =============================================

/**
 * @route   GET /api/client/scenes/:sceneCode/config
 * @desc    获取客户端场景配置(积分墙UI + 任务列表)
 * @access  Public
 * @query   appId, platform?
 */
router.get('/client/scenes/:sceneCode/config', sceneController.getClientSceneConfig);

export default router;
