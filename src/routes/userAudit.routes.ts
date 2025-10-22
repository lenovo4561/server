import Router from 'koa-router';
import userAuditController from '../controllers/userAudit.controller';
import { koaAuthenticate as authenticate, koaAuthorize as authorize } from '../middleware/auth.middleware';

const router = new Router({ prefix: '/audit' });

// 所有审核路由都需要认证
router.use(authenticate);

// 获取待审核用户列表 - 需要 audit:pending 权限
router.get('/pending', authorize('audit:pending'), userAuditController.getPendingUsers);

// 获取所有用户（可按审核状态筛选）- 需要 user:list 权限
router.get('/users', authorize('user:list'), userAuditController.getAllUsers);

// 审核用户 - 需要 audit:approve 权限
router.post('/users/:id', authorize('audit:approve'), userAuditController.auditUser);

// 批量审核 - 需要 audit:batch 权限
router.post('/batch', authorize('audit:batch'), userAuditController.batchAudit);

// 获取用户审核记录 - 需要 audit:records 权限
router.get('/records/:id', authorize('audit:records'), userAuditController.getUserAuditRecords);

// 获取审核统计
router.get('/statistics', userAuditController.getStatistics);

export default router;
