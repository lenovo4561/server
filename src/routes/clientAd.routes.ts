import Router from 'koa-router';
import adController from '../controllers/ad.controller';
import { koaAuthenticate as authenticate } from '../middleware/auth.middleware';
import { expressToKoa } from '../utils/koa-adapter';

const router = new Router({ prefix: '/client/ads' });

// ========== 客户端广告接口 ==========

/**
 * @route   GET /api/client/ads
 * @desc    获取可用广告列表
 * @access  Private
 */
router.get('/', authenticate, expressToKoa(adController.getAvailableAds.bind(adController)));

/**
 * @route   POST /api/client/ads/:id/watch
 * @desc    记录广告观看
 * @access  Private
 */
router.post('/:id/watch', authenticate, expressToKoa(adController.recordAdWatch.bind(adController)));

/**
 * @route   GET /api/client/ads/records
 * @desc    获取当前用户广告观看记录
 * @access  Private
 */
router.get('/records', authenticate, expressToKoa(adController.getMyAdRecords.bind(adController)));

export default router;
