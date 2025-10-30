/**
 * 广告收益同步服务控制路由
 */
import Router from "koa-router";
const AdRevenueSyncService = require("../services/adRevenueSync.service");

const router = new Router();
const syncService = new AdRevenueSyncService();

/**
 * 手动触发一次同步
 * GET /api/sync-control/trigger
 */
router.get("/api/sync-control/trigger", async (ctx) => {
  try {
    const result = await syncService.triggerSync();
    ctx.body = {
      code: 200,
      message: "手动同步完成",
      data: result,
    };
  } catch (error: any) {
    ctx.body = {
      code: 500,
      message: "手动同步失败",
      error: error.message,
    };
  }
});

/**
 * 获取同步服务状态
 * GET /api/sync-control/status
 */
router.get("/api/sync-control/status", async (ctx) => {
  try {
    const status = syncService.getStatus();
    ctx.body = {
      code: 200,
      message: "获取状态成功",
      data: status,
    };
  } catch (error: any) {
    ctx.body = {
      code: 500,
      message: "获取状态失败",
      error: error.message,
    };
  }
});

export default router;
