import Router from 'koa-router';
import pointsController from '../controllers/points.controller';
import { koaAuthenticate as authenticate } from '../middleware/auth.middleware';
import { expressToKoa } from '../utils/koa-adapter';

const router = new Router({ prefix: '/client/points' });

// ========== 客户端积分接口 ==========

/**
 * @route   GET /api/client/points
 * @desc    获取当前用户积分信息
 * @access  Private
 */
router.get('/', authenticate, expressToKoa(pointsController.getMyPoints.bind(pointsController)));

/**
 * @route   GET /api/client/points/logs
 * @desc    获取当前用户积分变动记录
 * @access  Private
 */
router.get('/logs', authenticate, expressToKoa(pointsController.getMyPointsLogs.bind(pointsController)));

/**
 * @route   GET /api/client/points/ranking
 * @desc    获取积分排行榜(客户端)
 * @access  Public
 */
router.get('/ranking', expressToKoa(pointsController.getPointsRanking.bind(pointsController)));

export default router;
