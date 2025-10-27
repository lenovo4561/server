import Router from "koa-router";
import analyticsService from "../services/analytics.service";

// 创建路由，指定前缀为 /api
const router = new Router({
  prefix: "/api",
});

// 数据埋点上报接口
router.post("/analytics", analyticsService.saveEvents.bind(analyticsService));

// 获取任务数据分析
router.get(
  "/analytics/task/:taskId",
  analyticsService.getTaskAnalytics.bind(analyticsService)
);

// 获取任务列表统计
router.get(
  "/analytics/tasks",
  analyticsService.getTaskList.bind(analyticsService)
);

export default router;
