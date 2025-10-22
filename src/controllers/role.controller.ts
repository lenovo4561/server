import { Context } from 'koa';
import roleService from '../services/role.service';
import { success, error, paginate } from '../utils/response';

class RoleController {
  // 获取角色列表
  async getRoles(ctx: Context) {
    try {
      const { page = 1, pageSize = 10, keyword } = ctx.query;
      
      const result = await roleService.getRoles(
        Number(page),
        Number(pageSize),
        keyword as string
      );

      paginate(ctx, result.list, result.total, result.page, result.pageSize);
    } catch (err: any) {
      error(ctx, err.message);
    }
  }

  // 获取所有角色（不分页）
  async getAllRoles(ctx: Context) {
    try {
      const result = await roleService.getAllRoles();
      success(ctx, result);
    } catch (err: any) {
      error(ctx, err.message);
    }
  }

  // 获取角色详情
  async getRoleById(ctx: Context) {
    try {
      const { id } = ctx.params;
      const result = await roleService.getRoleById(Number(id));
      success(ctx, result);
    } catch (err: any) {
      error(ctx, err.message);
    }
  }

  // 创建角色
  async createRole(ctx: Context) {
    try {
      const data = ctx.request.body;
      const result = await roleService.createRole(data);
      success(ctx, result, '创建成功');
    } catch (err: any) {
      error(ctx, err.message);
    }
  }

  // 更新角色
  async updateRole(ctx: Context) {
    try {
      const { id } = ctx.params;
      const data = ctx.request.body;
      const result = await roleService.updateRole(Number(id), data);
      success(ctx, result, '更新成功');
    } catch (err: any) {
      error(ctx, err.message);
    }
  }

  // 删除角色
  async deleteRole(ctx: Context) {
    try {
      const { id } = ctx.params;
      await roleService.deleteRole(Number(id));
      success(ctx, null, '删除成功');
    } catch (err: any) {
      error(ctx, err.message);
    }
  }

  // 分配权限
  async assignPermissions(ctx: Context) {
    try {
      const { id } = ctx.params;
      const { permissionIds } = ctx.request.body as any;
      await roleService.assignPermissions(Number(id), permissionIds);
      success(ctx, null, '分配成功');
    } catch (err: any) {
      error(ctx, err.message);
    }
  }
}

export default new RoleController();
