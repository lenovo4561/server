import Router from 'koa-router';
import adController from '../controllers/ad.controller';
import { koaAuthenticate as authenticate } from '../middleware/auth.middleware';
import { expressToKoa } from '../utils/koa-adapter';

const router = new Router({ prefix: '/ads' });

// ========== 后台管理接口 ==========

/**
 * @route   GET /api/ads
 * @desc    获取广告配置列表
 * @access  Private - Admin
 */
router.get('/', authenticate, expressToKoa(adController.getAdConfigs.bind(adController)));

/**
 * @route   GET /api/ads/:id
 * @desc    获取广告配置详情
 * @access  Private - Admin
 */
router.get('/:id', authenticate, expressToKoa(adController.getAdConfigById.bind(adController)));

/**
 * @route   POST /api/ads
 * @desc    创建广告配置
 * @access  Private - Admin
 */
router.post('/', authenticate, expressToKoa(adController.createAdConfig.bind(adController)));

/**
 * @route   PUT /api/ads/:id
 * @desc    更新广告配置
 * @access  Private - Admin
 */
router.put('/:id', authenticate, expressToKoa(adController.updateAdConfig.bind(adController)));

/**
 * @route   DELETE /api/ads/:id
 * @desc    删除广告配置
 * @access  Private - Admin
 */
router.delete('/:id', authenticate, expressToKoa(adController.deleteAdConfig.bind(adController)));

/**
 * @route   GET /api/ads/records
 * @desc    获取用户广告观看记录
 * @access  Private - Admin
 */
router.get('/records/all', authenticate, expressToKoa(adController.getUserAdRecords.bind(adController)));

/**
 * @route   GET /api/ads/statistics
 * @desc    获取广告统计数据
 * @access  Private - Admin
 */
router.get('/statistics', authenticate, expressToKoa(adController.getAdStatistics.bind(adController)));

export default router;
