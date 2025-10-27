import Router from "koa-router";
import clientTaskController from "../controllers/clientTask.controller";
import taskTokenController from "../controllers/taskToken.controller";
import { signatureMiddleware } from "../middleware/signature.middleware";
import { expressToKoa } from "../utils/koa-adapter";

const router = new Router({ prefix: "/offerwall" });

console.log("初始化 offerwall 路由，prefix: /offerwall");

// 🔥 修复：middleware不用expressToKoa包装，直接作为Koa middleware使用
// signatureMiddleware本身就是Express-style的，但我们需要它正确地串联到下一个中间件
const signatureCheck = async (ctx: any, next: any) => {
  // 创建Express风格的req/res对象
  const req = {
    query: ctx.query,
    body: ctx.request.body,
    params: ctx.params,
  } as any;

  const res = {
    status: (code: number) => {
      ctx.status = code;
      return res;
    },
    json: (data: any) => {
      ctx.body = data;
      ctx.type = "application/json";
      return res;
    },
  } as any;

  let nextCalled = false;
  const mockNext = () => {
    nextCalled = true;
  };

  // 执行签名验证
  signatureMiddleware(req, res, mockNext);

  // 如果next()被调用，说明验证通过，继续执行后续中间件
  if (nextCalled) {
    // 将clientInfo和appSecret传递给ctx.state
    ctx.state.clientInfo = (req as any).clientInfo;
    ctx.state.appSecret = (req as any).appSecret;
    await next();
  }
  // 如果next()没被调用，说明验证失败，响应已经被设置
};

/**
 * @route   GET /api/offerwall/tasks
 * @desc    获取积分墙任务列表
 * @access  Public (需要签名验证)
 * @params  channel, time, userId, sign, sceneId(可选), taskTypeId(可选)
 */
router.get(
  "/tasks",
  signatureCheck,
  expressToKoa(clientTaskController.getClientTasks.bind(clientTaskController))
);

/**
 * @route   GET /api/offerwall/tasks/:id
 * @desc    获取任务详情
 * @access  Public (需要签名验证)
 */
router.get(
  "/tasks/:id",
  signatureCheck,
  expressToKoa(
    clientTaskController.getClientTaskDetail.bind(clientTaskController)
  )
);

/**
 * @route   POST /api/offerwall/tasks/:id/start
 * @desc    开始任务
 * @access  Public (需要签名验证)
 */
router.post(
  "/tasks/:id/start",
  signatureCheck,
  expressToKoa(clientTaskController.startClientTask.bind(clientTaskController))
);

/**
 * @route   POST /api/offerwall/tasks/:id/complete
 * @desc    完成任务
 * @access  Public (需要签名验证)
 */
router.post(
  "/tasks/:id/complete",
  signatureCheck,
  expressToKoa(
    clientTaskController.completeClientTask.bind(clientTaskController)
  )
);

/**
 * @route   GET /api/offerwall/tasks/records
 * @desc    获取用户任务记录
 * @access  Public (需要签名验证)
 */
router.get(
  "/tasks/records",
  signatureCheck,
  expressToKoa(
    clientTaskController.getClientTaskRecords.bind(clientTaskController)
  )
);

/**
 * @route   POST /api/offerwall/template
 * @desc    获取积分墙模版数据
 * @access  Public (需要签名验证)
 * @params  channel, time, userId, sign
 */
router.post(
  "/template",
  signatureCheck,
  expressToKoa(
    clientTaskController.getOfferwallTemplate.bind(clientTaskController)
  )
);

/**
 * @route   POST /api/offerwall/welfare/tasks
 * @desc    获取福利中心任务列表
 * @access  Public (需要签名验证)
 * @params  channel, time, userId, sign, page(可选), limit(可选)
 */
router.post(
  "/welfare/tasks",
  signatureCheck,
  expressToKoa(clientTaskController.getWelfareTasks.bind(clientTaskController))
);

/**
 * @route   POST /api/offerwall/config
 * @desc    获取积分墙UI配置信息
 * @access  Public (需要签名验证)
 * @params  channel, time, userId, sign
 */
router.post(
  "/config",
  signatureCheck,
  expressToKoa(
    clientTaskController.getOfferwallConfig.bind(clientTaskController)
  )
);

/**
 * @route   POST /api/offerwall/tasks/generate-token
 * @desc    生成任务token（用户点击"去完成"时调用）
 * @access  Public (需要签名验证)
 * @params  channel, time, userId, sign, taskId
 * @return  { code: 200, data: { token: string, timestamp: number, taskId: number } }
 */
router.post(
  "/tasks/generate-token",
  signatureCheck,
  expressToKoa(taskTokenController.generateTaskToken.bind(taskTokenController))
);

/**
 * @route   POST /api/offerwall/tasks/verify-complete
 * @desc    验证任务完成并发放奖励（用户从H5返回时调用）
 * @access  Public (需要签名验证)
 * @params  channel, time, userId, sign, token
 * @return  { code: 200, data: { userId, coins, taskId, orderId, rewardId, ... } }
 */
router.post(
  "/tasks/verify-complete",
  signatureCheck,
  expressToKoa(
    taskTokenController.verifyAndCompleteTask.bind(taskTokenController)
  )
);

console.log("offerwall 路由配置完成");
console.log("- GET /offerwall/tasks");
console.log("- GET /offerwall/tasks/:id");
console.log("- POST /offerwall/tasks/:id/start");
console.log("- POST /offerwall/tasks/:id/complete");
console.log("- GET /offerwall/tasks/records");
console.log("- POST /offerwall/template");
console.log("- POST /offerwall/welfare/tasks");
console.log("- POST /offerwall/config");
console.log("- POST /offerwall/tasks/generate-token");
console.log("- POST /offerwall/tasks/verify-complete");

export default router;
