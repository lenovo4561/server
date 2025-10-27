import { Request, Response, NextFunction } from "express";
import { Context, Next } from "koa";
import { verifyToken } from "../utils/jwt";
import { User, Role, Permission } from "../models";

// ============ Express 中间件 ============

// Express JWT 认证中间件
export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const token = req.headers.authorization?.replace("Bearer ", "");

    if (!token) {
      return res.status(401).json({
        code: 401,
        message: "未提供认证令牌",
        data: null,
      });
    }

    const decoded = verifyToken(token);

    // 查询用户信息
    const user = await User.findByPk(decoded.id, {
      attributes: { exclude: ["password"] },
    });

    if (!user || user.status !== 1) {
      return res.status(401).json({
        code: 401,
        message: "用户不存在或已被禁用",
        data: null,
      });
    }

    // 将用户信息挂载到 req
    (req as any).user = user;

    next();
  } catch (error) {
    return res.status(401).json({
      code: 401,
      message: "认证失败",
      data: null,
    });
  }
};

// Express 权限验证中间件
export const authorize = (requiredPermission: string) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req as any).user?.id;

      if (!userId) {
        return res.status(401).json({
          code: 401,
          message: "请先登录",
          data: null,
        });
      }

      // 查询用户的所有角色和权限
      const user = await User.findByPk(userId, {
        include: [
          {
            model: Role,
            as: "roles",
            where: { status: 1 },
            include: [
              {
                model: Permission,
                as: "permissions",
                where: { status: 1 },
              },
            ],
          },
        ],
      });

      if (!user) {
        return res.status(403).json({
          code: 403,
          message: "用户不存在",
          data: null,
        });
      }

      // 收集所有权限
      const permissions: string[] = [];
      (user as any).roles?.forEach((role: any) => {
        role.permissions?.forEach((permission: any) => {
          permissions.push(permission.code);
        });
      });

      // 检查是否有所需权限
      if (!permissions.includes(requiredPermission)) {
        return res.status(403).json({
          code: 403,
          message: "没有权限访问此资源",
          data: null,
        });
      }

      next();
    } catch (error) {
      return res.status(403).json({
        code: 403,
        message: "权限验证失败",
        data: null,
      });
    }
  };
};

// ============ Koa 中间件 (保持兼容) ============

// Koa JWT 认证中间件
export const koaAuthenticate = async (ctx: Context, next: Next) => {
  try {
    // 调试日志
    console.log("🔐 认证请求:", {
      path: ctx.path,
      method: ctx.method,
      hasAuth: !!ctx.headers.authorization,
      authHeader: ctx.headers.authorization?.substring(0, 20) + "...",
    });

    const token = ctx.headers.authorization?.replace("Bearer ", "");

    if (!token) {
      console.log("❌ 未提供 Token");
      ctx.status = 401;
      ctx.body = {
        code: 401,
        message: "未提供认证令牌",
        data: null,
      };
      return;
    }

    console.log("✅ Token 长度:", token.length);
    const decoded = verifyToken(token);
    console.log("✅ Token 解码成功:", {
      id: decoded.id,
      username: decoded.username,
    });

    // 查询用户信息
    const user = await User.findByPk(decoded.id, {
      attributes: { exclude: ["password"] },
    });

    if (!user || user.status !== 1) {
      ctx.status = 401;
      ctx.body = {
        code: 401,
        message: "用户不存在或已被禁用",
        data: null,
      };
      return;
    }

    // 将用户信息挂载到 ctx.state
    ctx.state.user = user;

    await next();
  } catch (error) {
    // 开发环境下输出详细错误信息
    if (process.env.NODE_ENV === "development") {
      console.log("❌ 认证异常:", {
        type: (error as Error).name,
        message: (error as Error).message,
        path: ctx.path,
      });
    }
    ctx.status = 401;
    ctx.body = {
      code: 401,
      message:
        process.env.NODE_ENV === "development"
          ? `认证失败: ${(error as Error).message}`
          : "认证失败",
      data: null,
    };
  }
};

// Koa 权限验证中间件
export const koaAuthorize = (requiredPermission: string) => {
  return async (ctx: Context, next: Next) => {
    try {
      const userId = ctx.state.user.id;

      // 查询用户的所有角色和权限
      const user = await User.findByPk(userId, {
        include: [
          {
            model: Role,
            as: "roles",
            where: { status: 1 },
            include: [
              {
                model: Permission,
                as: "permissions",
                where: { status: 1 },
              },
            ],
          },
        ],
      });

      if (!user) {
        ctx.status = 403;
        ctx.body = {
          code: 403,
          message: "用户不存在",
          data: null,
        };
        return;
      }

      // 收集所有权限
      const permissions: string[] = [];
      (user as any).roles?.forEach((role: any) => {
        role.permissions?.forEach((permission: any) => {
          permissions.push(permission.code);
        });
      });

      // 检查是否有所需权限
      if (!permissions.includes(requiredPermission)) {
        ctx.status = 403;
        ctx.body = {
          code: 403,
          message: "没有权限访问此资源",
          data: null,
        };
        return;
      }

      await next();
    } catch (error) {
      ctx.status = 403;
      ctx.body = {
        code: 403,
        message: "权限验证失败",
        data: null,
      };
    }
  };
};
