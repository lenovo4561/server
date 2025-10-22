import Router from 'koa-router';
import signinController from '../controllers/signin.controller';
import { koaAuthenticate as authenticate } from '../middleware/auth.middleware';
import { expressToKoa } from '../utils/koa-adapter';

const router = new Router({ prefix: '/client/signin' });

// ========== 客户端签到接口 ==========

/**
 * @route   GET /api/client/signin/status
 * @desc    获取用户签到状态
 * @access  Private
 */
router.get('/status', authenticate, expressToKoa(signinController.getUserSigninStatus.bind(signinController)));

/**
 * @route   POST /api/client/signin
 * @desc    用户签到
 * @access  Private
 */
router.post('/', authenticate, expressToKoa(signinController.userSignin.bind(signinController)));

/**
 * @route   GET /api/client/signin/history
 * @desc    获取当前用户签到历史
 * @access  Private
 */
router.get('/history', authenticate, expressToKoa(signinController.getMySigninHistory.bind(signinController)));

/**
 * @route   GET /api/client/signin/configs
 * @desc    获取签到配置(客户端)
 * @access  Public
 */
router.get('/configs', expressToKoa(signinController.getSigninConfigs.bind(signinController)));

export default router;
