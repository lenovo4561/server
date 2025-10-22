import { Context } from 'koa';
import permissionService from '../services/permission.service';
import { success, error } from '../utils/response';

class PermissionController {
  // 获取权限列表
  async getPermissions(ctx: Context) {
    try {
      const { type, keyword } = ctx.query;
      const result = await permissionService.getPermissions(
        type as string,
        keyword as string
      );
      success(ctx, result);
    } catch (err: any) {
      error(ctx, err.message);
    }
  }

  // 获取权限树
  async getPermissionTree(ctx: Context) {
    try {
      const result = await permissionService.getPermissionTree();
      success(ctx, result);
    } catch (err: any) {
      error(ctx, err.message);
    }
  }

  // 获取权限详情
  async getPermissionById(ctx: Context) {
    try {
      const { id } = ctx.params;
      const result = await permissionService.getPermissionById(Number(id));
      success(ctx, result);
    } catch (err: any) {
      error(ctx, err.message);
    }
  }

  // 创建权限
  async createPermission(ctx: Context) {
    try {
      const data = ctx.request.body;
      const result = await permissionService.createPermission(data);
      success(ctx, result, '创建成功');
    } catch (err: any) {
      error(ctx, err.message);
    }
  }

  // 更新权限
  async updatePermission(ctx: Context) {
    try {
      const { id } = ctx.params;
      const data = ctx.request.body;
      const result = await permissionService.updatePermission(Number(id), data);
      success(ctx, result, '更新成功');
    } catch (err: any) {
      error(ctx, err.message);
    }
  }

  // 删除权限
  async deletePermission(ctx: Context) {
    try {
      const { id } = ctx.params;
      await permissionService.deletePermission(Number(id));
      success(ctx, null, '删除成功');
    } catch (err: any) {
      error(ctx, err.message);
    }
  }
}

export default new PermissionController();
