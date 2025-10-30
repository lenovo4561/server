import Router from "koa-router";
import { Context } from "koa";
import adRevenueService from "../services/adRevenue.service";

const router = new Router({
  prefix: "/api",
});

/**
 * 获取广告收益数据（支持按维度聚合）
 * GET /api/ad-revenue
 * Query params:
 *  - startDate: 开始日期 (YYYY-MM-DD)
 *  - endDate: 结束日期 (YYYY-MM-DD)
 *  - dimension: 维度 (date|task|scene|country)
 *  - taskId: 任务ID
 *  - sceneId: 场景ID
 *  - countryCode: 国家代码
 *  - page: 页码（可选，默认不分页）
 *  - pageSize: 每页条数（可选，默认20）
 */
router.get("/ad-revenue", async (ctx: Context) => {
  try {
    const {
      startDate,
      endDate,
      dimension = "date",
      taskId,
      sceneId,
      countryCode,
      page,
      pageSize,
    } = ctx.query;

    const result = await adRevenueService.getRevenueData({
      startDate: startDate as string,
      endDate: endDate as string,
      dimension: dimension as "date" | "task" | "scene" | "country",
      taskId: taskId ? Number(taskId) : undefined,
      sceneId: sceneId ? Number(sceneId) : undefined,
      countryCode: countryCode as string,
      page: page ? Number(page) : undefined,
      pageSize: pageSize ? Number(pageSize) : undefined,
    });

    ctx.body = {
      code: 200,
      message: "success",
      data: result.data,
      total: result.total,
      page: result.page,
      pageSize: result.pageSize,
    };
  } catch (error: any) {
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: error.message || "获取广告收益数据失败",
    };
  }
});

/**
 * 获取收益趋势数据
 * GET /api/ad-revenue/trend
 */
router.get("/ad-revenue/trend", async (ctx: Context) => {
  try {
    const { startDate, endDate, taskId, sceneId, countryCode } = ctx.query;

    const data = await adRevenueService.getRevenueTrend({
      startDate: startDate as string,
      endDate: endDate as string,
      taskId: taskId ? Number(taskId) : undefined,
      sceneId: sceneId ? Number(sceneId) : undefined,
      countryCode: countryCode as string,
    });

    ctx.body = {
      code: 200,
      message: "success",
      data,
    };
  } catch (error: any) {
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: error.message || "获取收益趋势失败",
    };
  }
});

/**
 * 获取收益统计概览
 * GET /api/ad-revenue/overview
 */
router.get("/ad-revenue/overview", async (ctx: Context) => {
  try {
    const { startDate, endDate, taskId, sceneId, countryCode } = ctx.query;

    const data = await adRevenueService.getRevenueOverview({
      startDate: startDate as string,
      endDate: endDate as string,
      taskId: taskId ? Number(taskId) : undefined,
      sceneId: sceneId ? Number(sceneId) : undefined,
      countryCode: countryCode as string,
    });

    ctx.body = {
      code: 200,
      message: "success",
      data,
    };
  } catch (error: any) {
    (ctx.status = 500),
      (ctx.body = {
        code: 500,
        message: error.message || "获取收益概览失败",
      });
  }
});

/**
 * 导入CSV数据
 * POST /api/ad-revenue/import
 */
router.post("/ad-revenue/import", async (ctx: Context) => {
  try {
    const { records } = ctx.request.body as { records: any[] };

    if (!records || !Array.isArray(records) || records.length === 0) {
      ctx.status = 400;
      ctx.body = {
        code: 400,
        message: "请提供有效的数据记录",
      };
      return;
    }

    const result = await adRevenueService.importCSVData(records);

    ctx.body = {
      code: 200,
      message: "success",
      data: {
        imported: result.length,
      },
    };
  } catch (error: any) {
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: error.message || "导入数据失败",
    };
  }
});

export default router;
