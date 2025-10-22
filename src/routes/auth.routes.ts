import Router from 'koa-router';
import authController from '../controllers/auth.controller';
import { koaAuthenticate as authenticate } from '../middleware/auth.middleware';

const router = new Router({ prefix: '/auth' });

// 公开路由
router.post('/login', authController.login);
router.post('/register', authController.register);

// 需要认证的路由
router.get('/userinfo', authenticate, authController.getUserInfo);
router.post('/logout', authenticate, authController.logout);

export default router;
