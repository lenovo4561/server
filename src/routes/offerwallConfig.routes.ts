import Router from 'koa-router';
import offerwallConfigController from '../controllers/offerwallConfig.controller';
import { koaAuthenticate as authenticate, koaAuthorize as authorize } from '../middleware/auth.middleware';

const router = new Router({ prefix: '/offerwall-configs' });

// 所有路由都需要认证
router.use(authenticate);

// 创建积分墙配置
router.post('/', offerwallConfigController.createConfig);

// 获取配置列表
router.get('/', offerwallConfigController.getConfigList);

// 批量删除配置（必须在 /:id 之前定义）
router.post('/batch-delete', offerwallConfigController.batchDeleteConfigs);

// 获取配置详情
router.get('/:id', offerwallConfigController.getConfigById);

// 更新配置
router.put('/:id', offerwallConfigController.updateConfig);

// 删除配置
router.delete('/:id', offerwallConfigController.deleteConfig);

// 锁定配置（发布到客户端）
router.post('/:id/lock', offerwallConfigController.lockConfig);

// 解锁配置
router.post('/:id/unlock', offerwallConfigController.unlockConfig);

// 复制配置
router.post('/:id/duplicate', offerwallConfigController.duplicateConfig);

// 客户端配置路由（供客户端调用，不需要认证）
const clientRouter = new Router({ prefix: '/client/offerwall-configs' });

// 获取客户端配置
clientRouter.get('/', offerwallConfigController.getClientConfig);

export { router as offerwallConfigRoutes, clientRouter as offerwallClientRoutes };
