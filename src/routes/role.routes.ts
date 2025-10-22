import Router from 'koa-router';
import roleController from '../controllers/role.controller';
import { koaAuthenticate as authenticate, koaAuthorize as authorize } from '../middleware/auth.middleware';

const router = new Router({ prefix: '/roles' });

// 所有角色路由都需要认证
router.use(authenticate);

// 获取所有角色（不分页）
router.get('/all', roleController.getAllRoles);

// 获取角色列表 - 需要 role:list 权限
router.get('/', authorize('role:list'), roleController.getRoles);

// 获取角色详情 - 需要 role:view 权限
router.get('/:id', authorize('role:view'), roleController.getRoleById);

// 创建角色 - 需要 role:create 权限
router.post('/', authorize('role:create'), roleController.createRole);

// 更新角色 - 需要 role:update 权限
router.put('/:id', authorize('role:update'), roleController.updateRole);

// 删除角色 - 需要 role:delete 权限
router.delete('/:id', authorize('role:delete'), roleController.deleteRole);

// 分配权限 - 需要 role:assign 权限
router.post('/:id/permissions', authorize('role:assign'), roleController.assignPermissions);

export default router;
