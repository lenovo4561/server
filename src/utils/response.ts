import { Response } from 'express';

interface ResponseData {
  code: number;
  message: string;
  data?: any;
}

// Express 成功响应
export const successResponse = (res: Response, data: any = null, message = '操作成功', statusCode = 200) => {
  return res.status(statusCode).json({
    code: statusCode,
    message,
    data
  });
};

// Express 失败响应
export const errorResponse = (res: Response, message = '操作失败', code = 400) => {
  return res.status(code).json({
    code,
    message,
    data: null
  });
};

// Express 分页响应
export const paginateResponse = (res: Response, data: any[], total: number, page: number, pageSize: number) => {
  return res.status(200).json({
    code: 200,
    message: '查询成功',
    data: {
      list: data,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize)
    }
  });
};

// ============ Koa 兼容函数 ============
import { Context } from 'koa';

// Koa 成功响应
export const success = (ctx: Context, data: any = null, message = '操作成功') => {
  ctx.body = {
    code: 200,
    message,
    data
  };
};

// Koa 失败响应
export const error = (ctx: Context, message = '操作失败', code = 400) => {
  ctx.body = {
    code,
    message,
    data: null
  };
};

// Koa 分页响应
export const paginate = (ctx: Context, data: any[], total: number, page: number, pageSize: number) => {
  ctx.body = {
    code: 200,
    message: '查询成功',
    data: {
      list: data,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize)
    }
  };
};
