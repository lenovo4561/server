import Router from 'koa-router';
import statisticsController from '../controllers/statistics.controller';
import { koaAuthenticate as authenticate } from '../middleware/auth.middleware';
import { expressToKoa } from '../utils/koa-adapter';

const router = new Router({ prefix: '/statistics' });

// ========== 统计数据接口 ==========

/**
 * @route   GET /api/statistics/overview
 * @desc    获取积分墙总览数据
 * @access  Private - Admin
 */
router.get('/overview', authenticate, expressToKoa(statisticsController.getOverview.bind(statisticsController)));

/**
 * @route   GET /api/statistics/tasks
 * @desc    获取任务统计数据
 * @access  Private - Admin
 */
router.get('/tasks', authenticate, expressToKoa(statisticsController.getTaskStatistics.bind(statisticsController)));

/**
 * @route   GET /api/statistics/task-trend
 * @desc    获取任务趋势数据
 * @access  Private - Admin
 */
router.get('/task-trend', authenticate, expressToKoa(statisticsController.getTaskTrend.bind(statisticsController)));

/**
 * @route   GET /api/statistics/points-trend
 * @desc    获取积分趋势数据
 * @access  Private - Admin
 */
router.get('/points-trend', authenticate, expressToKoa(statisticsController.getPointsTrend.bind(statisticsController)));

/**
 * @route   GET /api/statistics/points-source
 * @desc    获取积分来源分布
 * @access  Private - Admin
 */
router.get('/points-source', authenticate, expressToKoa(statisticsController.getPointsSourceDistribution.bind(statisticsController)));

/**
 * @route   GET /api/statistics/user-behavior
 * @desc    获取用户行为分析
 * @access  Private - Admin
 */
router.get('/user-behavior', authenticate, expressToKoa(statisticsController.getUserBehaviorAnalysis.bind(statisticsController)));

/**
 * @route   GET /api/statistics/popular-tasks
 * @desc    获取热门任务排行
 * @access  Private - Admin
 */
router.get('/popular-tasks', authenticate, expressToKoa(statisticsController.getPopularTasks.bind(statisticsController)));

export default router;
