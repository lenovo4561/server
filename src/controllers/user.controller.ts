import { Context } from 'koa';
import userService from '../services/user.service';
import { success, error, paginate } from '../utils/response';

class UserController {
  // 获取用户列表
  async getUsers(ctx: Context) {
    try {
      const { page = 1, pageSize = 10, keyword } = ctx.query;
      
      const result = await userService.getUsers(
        Number(page),
        Number(pageSize),
        keyword as string
      );

      paginate(ctx, result.list, result.total, result.page, result.pageSize);
    } catch (err: any) {
      error(ctx, err.message);
    }
  }

  // 获取用户详情
  async getUserById(ctx: Context) {
    try {
      const { id } = ctx.params;
      const result = await userService.getUserById(Number(id));
      success(ctx, result);
    } catch (err: any) {
      error(ctx, err.message);
    }
  }

  // 创建用户
  async createUser(ctx: Context) {
    try {
      const data = ctx.request.body;
      const result = await userService.createUser(data);
      success(ctx, result, '创建成功');
    } catch (err: any) {
      error(ctx, err.message);
    }
  }

  // 更新用户
  async updateUser(ctx: Context) {
    try {
      const { id } = ctx.params;
      const data = ctx.request.body;
      const result = await userService.updateUser(Number(id), data);
      success(ctx, result, '更新成功');
    } catch (err: any) {
      error(ctx, err.message);
    }
  }

  // 删除用户
  async deleteUser(ctx: Context) {
    try {
      const { id } = ctx.params;
      await userService.deleteUser(Number(id));
      success(ctx, null, '删除成功');
    } catch (err: any) {
      error(ctx, err.message);
    }
  }
}

export default new UserController();
