import Router from 'koa-router';
import signinController from '../controllers/signin.controller';
import { koaAuthenticate as authenticate } from '../middleware/auth.middleware';
import { expressToKoa } from '../utils/koa-adapter';

const router = new Router({ prefix: '/signin' });

// ========== 后台管理接口 ==========

/**
 * @route   GET /api/signin/configs
 * @desc    获取签到配置列表
 * @access  Private - Admin
 */
router.get('/configs', authenticate, expressToKoa(signinController.getSigninConfigs.bind(signinController)));

/**
 * @route   POST /api/signin/configs
 * @desc    创建签到配置
 * @access  Private - Admin
 */
router.post('/configs', authenticate, expressToKoa(signinController.createSigninConfig.bind(signinController)));

/**
 * @route   PUT /api/signin/configs/:id
 * @desc    更新签到配置
 * @access  Private - Admin
 */
router.put('/configs/:id', authenticate, expressToKoa(signinController.updateSigninConfig.bind(signinController)));

/**
 * @route   DELETE /api/signin/configs/:id
 * @desc    删除签到配置
 * @access  Private - Admin
 */
router.delete('/configs/:id', authenticate, expressToKoa(signinController.deleteSigninConfig.bind(signinController)));

/**
 * @route   POST /api/signin/configs/batch
 * @desc    批量设置签到配置
 * @access  Private - Admin
 */
router.post('/configs/batch', authenticate, expressToKoa(signinController.batchSetSigninConfigs.bind(signinController)));

/**
 * @route   GET /api/signin/records
 * @desc    获取用户签到历史(后台)
 * @access  Private - Admin
 */
router.get('/records', authenticate, expressToKoa(signinController.getUserSigninHistory.bind(signinController)));

/**
 * @route   POST /api/signin/admin/supplement
 * @desc    管理员补签
 * @access  Private - Admin
 */
router.post('/admin/supplement', authenticate, expressToKoa(signinController.adminSupplementSignin.bind(signinController)));

/**
 * @route   GET /api/signin/statistics
 * @desc    获取签到统计数据
 * @access  Private - Admin
 */
router.get('/statistics', authenticate, expressToKoa(signinController.getSigninStatistics.bind(signinController)));

export default router;
