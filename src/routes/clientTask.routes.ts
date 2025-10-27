import Router from "koa-router";
import taskController from "../controllers/task.controller";
import taskTokenController from "../controllers/taskToken.controller";
import { koaAuthenticate as authenticate } from "../middleware/auth.middleware";
import { expressToKoa } from "../utils/koa-adapter";

const router = new Router({ prefix: "/client/tasks" });

// ========== 客户端任务接口 ==========

/**
 * @route   GET /api/client/tasks
 * @desc    获取用户任务列表(客户端)
 * @access  Private
 */
router.get(
  "/",
  authenticate,
  expressToKoa(taskController.getUserTasks.bind(taskController))
);

/**
 * @route   POST /api/client/tasks/:id/start
 * @desc    开始任务
 * @access  Private
 */
router.post(
  "/:id/start",
  authenticate,
  expressToKoa(taskController.startTask.bind(taskController))
);

/**
 * @route   PUT /api/client/tasks/:id/progress
 * @desc    更新任务进度
 * @access  Private
 */
router.put(
  "/:id/progress",
  authenticate,
  expressToKoa(taskController.updateTaskProgress.bind(taskController))
);

/**
 * @route   POST /api/client/tasks/:id/complete
 * @desc    完成任务
 * @access  Private
 */
router.post(
  "/:id/complete",
  authenticate,
  expressToKoa(taskController.completeTask.bind(taskController))
);

/**
 * @route   POST /api/client/tasks/generate-token
 * @desc    生成任务开始token（用户点击"去完成"时调用）
 * @access  Private
 */
router.post(
  "/generate-token",
  authenticate,
  expressToKoa(taskTokenController.generateTaskToken.bind(taskTokenController))
);

/**
 * @route   POST /api/client/tasks/verify-complete
 * @desc    验证任务完成并发放奖励（用户从H5返回时调用）
 * @access  Private
 */
router.post(
  "/verify-complete",
  authenticate,
  expressToKoa(
    taskTokenController.verifyAndCompleteTask.bind(taskTokenController)
  )
);

export default router;
