/**
 * Koa适配器工具
 * 将Express风格的controller转换为Koa风格
 */
import { Context, Next } from "koa";
import { Request, Response, NextFunction } from "express";

/**
 * 创建模拟的Express Response对象用于Koa
 */
function createMockResponse(ctx: Context): Response {
  const res = {
    statusCode: 200, // 添加 statusCode 属性
    status: (code: number) => {
      console.log(`[Mock Response] 设置 status: ${code}`);
      ctx.status = code;
      res.statusCode = code;
      return res;
    },
    json: (data: any) => {
      console.log("[Mock Response] 设置 json body:", data);

      // 🔥🔥🔥 核心修复：必须先设置 status，再设置 body！
      // Koa的机制：如果设置body时status还是404，即使之后改status也没用
      // 所以顺序很关键：status → body → type
      if (res.statusCode && res.statusCode !== ctx.status) {
        console.log(`[Mock Response] 先设置 ctx.status 为: ${res.statusCode}`);
        ctx.status = res.statusCode;
      } else if (!ctx.status || ctx.status === 404) {
        console.log("[Mock Response] 先设置默认 ctx.status 为: 200");
        ctx.status = 200;
      }

      // 然后再设置 body 和 type
      ctx.body = data;
      ctx.type = "application/json";

      console.log(
        "[Mock Response] 最终 ctx.status:",
        ctx.status,
        "| body 已设置"
      );
      return res;
    },
    send: (data: any) => {
      console.log("[Mock Response] 设置 send body:", data);

      // 同样的修复：先设置status，再设置body
      if (res.statusCode && res.statusCode !== ctx.status) {
        ctx.status = res.statusCode;
      } else if (!ctx.status || ctx.status === 404) {
        ctx.status = 200;
      }

      ctx.body = data;

      return res;
    },
  } as any;

  return res as Response;
}

/**
 * 创建模拟的Express Request对象用于Koa
 * 使用getter让req动态读取ctx.state的值
 */
function createMockRequest(ctx: Context): Request {
  const req = {
    params: ctx.params,
    query: ctx.query,
    body: ctx.request.body,
    headers: ctx.headers,
    // 使用getter动态读取，确保总是获取最新值
    get user() {
      return (ctx.state as any).user;
    },
    set user(value) {
      (ctx.state as any).user = value;
    },
    get clientInfo() {
      return (ctx.state as any).clientInfo;
    },
    set clientInfo(value) {
      (ctx.state as any).clientInfo = value;
    },
    get appSecret() {
      return (ctx.state as any).appSecret;
    },
    set appSecret(value) {
      (ctx.state as any).appSecret = value;
    },
  } as any;

  return req as Request;
}

/**
 * 创建模拟的Express Next函数用于Koa
 */
function createMockNext(ctx: Context, next: Next): NextFunction {
  return ((error?: any) => {
    if (error) {
      ctx.throw(error.status || 500, error.message || "服务器错误");
    }
    return next();
  }) as NextFunction;
}

/**
 * 将Express风格的中间件/控制器转换为Koa风格
 */
export function expressToKoa(
  expressHandler: (req: Request, res: Response, next: NextFunction) => any
) {
  return async (ctx: Context, next: Next) => {
    const req = createMockRequest(ctx);
    const res = createMockResponse(ctx);
    const mockNext = createMockNext(ctx, next);

    console.log("[Koa Adapter] 开始执行 Express handler");

    try {
      await expressHandler(req, res, mockNext);

      console.log("[Koa Adapter] Express handler 执行完成");
      console.log("[Koa Adapter] ctx.status:", ctx.status);

      // 🔍 调试：检查返回的任务列表数据
      if (ctx.body && typeof ctx.body === "object") {
        const body = ctx.body as any;
        if (body.data && body.data.list && body.data.list.length > 0) {
          const firstItem = body.data.list[0];
          console.log("🔍 [Koa Adapter] 第一条任务:");
          console.log("  - jumpUrl:", firstItem.jumpUrl);
          console.log("  - jump_url:", firstItem.jump_url);
          console.log("  - pageDuration:", firstItem.pageDuration);
          console.log("  - page_duration:", firstItem.page_duration);
        }
      }

      console.log("[Koa Adapter] ctx.body type:", typeof ctx.body);

      // 如果设置了 body，说明响应已经处理完成，不需要调用 next()
      if (ctx.body !== undefined) {
        // 🔥🔥🔥 关键修复：确保 status 正确！
        // 如果 body 已设置但 status 还是 404（默认值），强制改为 200
        if (!ctx.status || ctx.status === 404) {
          console.log("[Koa Adapter] ⚠️ 修正 status: 404 -> 200");
          ctx.status = 200;
        }
        console.log("[Koa Adapter] 最终 ctx.status:", ctx.status);
        console.log("[Koa Adapter] 响应已设置，返回");
        return;
      }

      // req对象通过getter/setter直接操作ctx.state，不需要手动同步
    } catch (error: any) {
      console.error("[Koa Adapter] 错误:", error);
      ctx.throw(error.status || 500, error.message || "服务器错误");
    }
  };
}
