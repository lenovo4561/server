import Router from 'koa-router';
import permissionController from '../controllers/permission.controller';
import { koaAuthenticate as authenticate, koaAuthorize as authorize } from '../middleware/auth.middleware';

const router = new Router({ prefix: '/permissions' });

// 所有权限路由都需要认证
router.use(authenticate);

// 获取权限树
router.get('/tree', permissionController.getPermissionTree);

// 获取权限列表 - 需要 permission:list 权限
router.get('/', authorize('permission:list'), permissionController.getPermissions);

// 获取权限详情 - 需要 permission:view 权限
router.get('/:id', authorize('permission:view'), permissionController.getPermissionById);

// 创建权限 - 需要 permission:create 权限
router.post('/', authorize('permission:create'), permissionController.createPermission);

// 更新权限 - 需要 permission:update 权限
router.put('/:id', authorize('permission:update'), permissionController.updatePermission);

// 删除权限 - 需要 permission:delete 权限
router.delete('/:id', authorize('permission:delete'), permissionController.deletePermission);

export default router;
