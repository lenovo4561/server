import { Context, Next } from 'koa';

// 全局错误处理中间件
export const errorHandler = async (ctx: Context, next: Next) => {
  try {
    await next();
  } catch (error: any) {
    console.error('错误:', error);
    
    ctx.status = error.status || 500;
    ctx.body = {
      code: error.status || 500,
      message: error.message || '服务器内部错误',
      data: null
    };

    // 触发 Koa 的错误事件
    ctx.app.emit('error', error, ctx);
  }
};
