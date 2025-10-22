import { Context } from 'koa';
import userAuditService from '../services/userAudit.service';
import { success, error, paginate } from '../utils/response';

class UserAuditController {
  // 获取待审核用户列表
  async getPendingUsers(ctx: Context) {
    try {
      const { page = 1, pageSize = 10 } = ctx.query;
      
      const result = await userAuditService.getPendingUsers(
        Number(page),
        Number(pageSize)
      );

      paginate(ctx, result.list, result.total, result.page, result.pageSize);
    } catch (err: any) {
      error(ctx, err.message);
    }
  }

  // 获取所有用户（可按审核状态筛选）
  async getAllUsers(ctx: Context) {
    try {
      const { page = 1, pageSize = 10, auditStatus, keyword } = ctx.query;
      
      const result = await userAuditService.getAllUsers(
        Number(page),
        Number(pageSize),
        auditStatus ? Number(auditStatus) : undefined,
        keyword as string
      );

      paginate(ctx, result.list, result.total, result.page, result.pageSize);
    } catch (err: any) {
      error(ctx, err.message);
    }
  }

  // 审核用户
  async auditUser(ctx: Context) {
    try {
      const { id } = ctx.params;
      const { auditStatus, auditRemark } = ctx.request.body as any;
      const auditorId = ctx.state.user.id;

      if (![1, 2].includes(auditStatus)) {
        return error(ctx, '审核状态无效，1-通过 2-拒绝');
      }

      const result = await userAuditService.auditUser(
        Number(id),
        auditorId,
        auditStatus,
        auditRemark
      );

      success(ctx, result, auditStatus === 1 ? '审核通过' : '审核拒绝');
    } catch (err: any) {
      error(ctx, err.message);
    }
  }

  // 批量审核
  async batchAudit(ctx: Context) {
    try {
      const { userIds, auditStatus, auditRemark } = ctx.request.body as any;
      const auditorId = ctx.state.user.id;

      if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
        return error(ctx, '请选择要审核的用户');
      }

      if (![1, 2].includes(auditStatus)) {
        return error(ctx, '审核状态无效，1-通过 2-拒绝');
      }

      const result = await userAuditService.batchAudit(
        userIds,
        auditorId,
        auditStatus,
        auditRemark
      );

      success(ctx, result, `成功审核 ${result.successCount} 个用户`);
    } catch (err: any) {
      error(ctx, err.message);
    }
  }

  // 获取用户审核记录
  async getUserAuditRecords(ctx: Context) {
    try {
      const { id } = ctx.params;
      const records = await userAuditService.getUserAuditRecords(Number(id));
      success(ctx, records);
    } catch (err: any) {
      error(ctx, err.message);
    }
  }

  // 获取审核统计
  async getStatistics(ctx: Context) {
    try {
      const result = await userAuditService.getAuditStatistics();
      success(ctx, result);
    } catch (err: any) {
      error(ctx, err.message);
    }
  }
}

export default new UserAuditController();
