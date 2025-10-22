import { Context } from 'koa';
import authService from '../services/auth.service';
import { success, error } from '../utils/response';

class AuthController {
  // 登录
  async login(ctx: Context) {
    try {
      const { username, password } = ctx.request.body as any;

      if (!username || !password) {
        return error(ctx, '用户名和密码不能为空');
      }

      const result = await authService.login(username, password);
      success(ctx, result, '登录成功');
    } catch (err: any) {
      error(ctx, err.message);
    }
  }

  // 注册
  async register(ctx: Context) {
    try {
      const { username, password, email, phone } = ctx.request.body as any;

      if (!username || !password) {
        return error(ctx, '用户名和密码不能为空');
      }

      if (password.length < 6) {
        return error(ctx, '密码长度不能少于6位');
      }

      // 验证邮箱格式
      if (email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
          return error(ctx, '邮箱格式不正确');
        }
      }

      // 验证手机号格式
      if (phone) {
        const phoneRegex = /^1[3-9]\d{9}$/;
        if (!phoneRegex.test(phone)) {
          return error(ctx, '手机号格式不正确');
        }
      }

      const result = await authService.register(username, password, email, phone);
      success(ctx, result, result.message);
    } catch (err: any) {
      error(ctx, err.message);
    }
  }

  // 获取当前用户信息
  async getUserInfo(ctx: Context) {
    try {
      const userId = ctx.state.user.id;
      const result = await authService.getUserInfo(userId);
      success(ctx, result);
    } catch (err: any) {
      error(ctx, err.message);
    }
  }

  // 登出
  async logout(ctx: Context) {
    success(ctx, null, '登出成功');
  }
}

export default new AuthController();
