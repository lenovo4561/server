import Router from 'koa-router';
import appController from '../controllers/app.controller';
import { koaAuthenticate } from '../middleware/auth.middleware';
import { expressToKoa } from '../utils/koa-adapter';

const router = new Router({
  prefix: '/admin/apps'
});

// 应用所有路由需要认证
router.use(koaAuthenticate);

/**
 * @route   POST /api/admin/apps
 * @desc    创建应用
 * @access  Private
 */
router.post('/', expressToKoa(appController.createApp));

/**
 * @route   GET /api/admin/apps
 * @desc    获取应用列表
 * @access  Private
 */
router.get('/', expressToKoa(appController.getAppList));

/**
 * @route   GET /api/admin/apps/:id
 * @desc    获取应用详情
 * @access  Private
 */
router.get('/:id', expressToKoa(appController.getAppById));

/**
 * @route   PUT /api/admin/apps/:id
 * @desc    更新应用
 * @access  Private
 */
router.put('/:id', expressToKoa(appController.updateApp));

/**
 * @route   DELETE /api/admin/apps/:id
 * @desc    删除应用
 * @access  Private
 */
router.delete('/:id', expressToKoa(appController.deleteApp));

/**
 * @route   GET /api/admin/apps/client/:client_id
 * @desc    获取客户的所有应用
 * @access  Private
 */
router.get('/client/:client_id', expressToKoa(appController.getAppsByClientId));

/**
 * @route   POST /api/admin/apps/:id/reset-key
 * @desc    重置App密钥
 * @access  Private
 */
router.post('/:id/reset-key', expressToKoa(appController.resetAppKey));

/**
 * @route   PUT /api/admin/apps/:id/status
 * @desc    更新应用状态
 * @access  Private
 */
router.put('/:id/status', expressToKoa(appController.updateAppStatus));

/**
 * @route   PUT /api/admin/apps/:id/config
 * @desc    更新积分墙配置
 * @access  Private
 */
router.put('/:id/config', expressToKoa(appController.updatePointsWallConfig));

/**
 * @route   GET /api/admin/apps/:id/statistics
 * @desc    获取应用统计
 * @access  Private
 */
router.get('/:id/statistics', expressToKoa(appController.getAppStatistics));

export default router;
