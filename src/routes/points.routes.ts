import Router from 'koa-router';
import pointsController from '../controllers/points.controller';
import { koaAuthenticate as authenticate } from '../middleware/auth.middleware';
import { expressToKoa } from '../utils/koa-adapter';

const router = new Router({ prefix: '/points' });

// ========== 后台管理接口 ==========

/**
 * @route   GET /api/points/user/:userId
 * @desc    获取指定用户积分信息
 * @access  Private - Admin
 */
router.get('/user/:userId', authenticate, expressToKoa(pointsController.getUserPoints.bind(pointsController)));

/**
 * @route   POST /api/points/add
 * @desc    增加用户积分
 * @access  Private - Admin
 */
router.post('/add', authenticate, expressToKoa(pointsController.addPoints.bind(pointsController)));

/**
 * @route   POST /api/points/deduct
 * @desc    扣减用户积分
 * @access  Private - Admin
 */
router.post('/deduct', authenticate, expressToKoa(pointsController.deductPoints.bind(pointsController)));

/**
 * @route   POST /api/points/freeze
 * @desc    冻结积分
 * @access  Private - Admin
 */
router.post('/freeze', authenticate, expressToKoa(pointsController.freezePoints.bind(pointsController)));

/**
 * @route   POST /api/points/unfreeze
 * @desc    解冻积分
 * @access  Private - Admin
 */
router.post('/unfreeze', authenticate, expressToKoa(pointsController.unfreezePoints.bind(pointsController)));

/**
 * @route   POST /api/points/admin/adjust
 * @desc    管理员调整积分
 * @access  Private - Admin
 */
router.post('/admin/adjust', authenticate, expressToKoa(pointsController.adminAdjustPoints.bind(pointsController)));

/**
 * @route   GET /api/points/logs
 * @desc    获取积分变动记录
 * @access  Private - Admin
 */
router.get('/logs', authenticate, expressToKoa(pointsController.getPointsLogs.bind(pointsController)));

/**
 * @route   GET /api/points/statistics
 * @desc    获取积分统计数据
 * @access  Private - Admin
 */
router.get('/statistics', authenticate, expressToKoa(pointsController.getPointsStatistics.bind(pointsController)));

/**
 * @route   GET /api/points/ranking
 * @desc    获取积分排行榜
 * @access  Public
 */
router.get('/ranking', expressToKoa(pointsController.getPointsRanking.bind(pointsController)));

export default router;
