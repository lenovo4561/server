import Router from 'koa-router';
import userController from '../controllers/user.controller';
import { koaAuthenticate as authenticate, koaAuthorize as authorize } from '../middleware/auth.middleware';

const router = new Router({ prefix: '/users' });

// 所有用户路由都需要认证
router.use(authenticate);

// 获取用户列表 - 需要 user:list 权限
router.get('/', authorize('user:list'), userController.getUsers);

// 获取用户详情 - 需要 user:view 权限
router.get('/:id', authorize('user:view'), userController.getUserById);

// 创建用户 - 需要 user:create 权限
router.post('/', authorize('user:create'), userController.createUser);

// 更新用户 - 需要 user:update 权限
router.put('/:id', authorize('user:update'), userController.updateUser);

// 删除用户 - 需要 user:delete 权限
router.delete('/:id', authorize('user:delete'), userController.deleteUser);

export default router;
