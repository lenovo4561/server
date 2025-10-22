import Router from 'koa-router';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import roleRoutes from './role.routes';
import permissionRoutes from './permission.routes';
import userAuditRoutes from './userAudit.routes';

// 积分墙系统路由
import appRoutes from './app.routes';
import taskRoutes from './task.routes';
import clientTaskRoutes from './clientTask.routes';
import pointsRoutes from './points.routes';
import clientPointsRoutes from './clientPoints.routes';
import signinRoutes from './signin.routes';
import clientSigninRoutes from './clientSignin.routes';
import adRoutes from './ad.routes';
import clientAdRoutes from './clientAd.routes';
import statisticsRoutes from './statistics.routes';
import { offerwallConfigRoutes, offerwallClientRoutes } from './offerwallConfig.routes';
import sceneRoutes from './scene.routes';
import offerwallRoutes from './offerwall.routes';
import uploadRoutes from './upload.routes';

const router = new Router({
  prefix: '/api'
});

// 健康检查
router.get('/health', (ctx) => {
  ctx.body = {
    code: 200,
    message: 'OK',
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString()
    }
  };
});

// 注册基础模块路由
router.use(authRoutes.routes(), authRoutes.allowedMethods());
router.use(userRoutes.routes(), userRoutes.allowedMethods());
router.use(roleRoutes.routes(), roleRoutes.allowedMethods());
router.use(permissionRoutes.routes(), permissionRoutes.allowedMethods());
router.use(userAuditRoutes.routes(), userAuditRoutes.allowedMethods());

// 注册积分墙系统路由
router.use(appRoutes.routes(), appRoutes.allowedMethods());
router.use(taskRoutes.routes(), taskRoutes.allowedMethods());
router.use(clientTaskRoutes.routes(), clientTaskRoutes.allowedMethods());
router.use(pointsRoutes.routes(), pointsRoutes.allowedMethods());
router.use(clientPointsRoutes.routes(), clientPointsRoutes.allowedMethods());
router.use(signinRoutes.routes(), signinRoutes.allowedMethods());
router.use(clientSigninRoutes.routes(), clientSigninRoutes.allowedMethods());
router.use(adRoutes.routes(), adRoutes.allowedMethods());
router.use(clientAdRoutes.routes(), clientAdRoutes.allowedMethods());
router.use(statisticsRoutes.routes(), statisticsRoutes.allowedMethods());
router.use(offerwallConfigRoutes.routes(), offerwallConfigRoutes.allowedMethods());
router.use(offerwallClientRoutes.routes(), offerwallClientRoutes.allowedMethods());
router.use(sceneRoutes.routes(), sceneRoutes.allowedMethods());

// 注册积分墙路由 - 确保在最后注册
console.log('注册 offerwall 路由');
router.use(offerwallRoutes.routes(), offerwallRoutes.allowedMethods());
console.log('offerwall 路由注册完成');

// 注册上传路由
router.use(uploadRoutes.routes(), uploadRoutes.allowedMethods());

export default router;
