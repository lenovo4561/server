import { Request, Response, NextFunction } from "express";
import { successResponse, errorResponse } from "../utils/response";
import taskTokenService from "../services/taskToken.service";

class TaskTokenController {
  /**
   * 生成任务开始token
   * 用户点击"去完成"按钮时调用
   */
  async generateTaskToken(req: Request, res: Response, next: NextFunction) {
    try {
      // 优先从clientInfo获取userId（来自签名验证）
      const userId =
        (req as any).clientInfo?.userId ||
        (req as any).user?.id ||
        req.body.userId;
      const { taskId } = req.body;

      console.log("[TaskTokenController] 生成token请求参数:", {
        userId,
        taskId,
        clientInfo: (req as any).clientInfo,
        body: req.body,
      });

      if (!userId || !taskId) {
        return errorResponse(res, "缺少必要参数 userId 或 taskId", 400);
      }

      // 从签名中间件获取app_secret
      const appSecret = (req as any).appSecret;

      console.log("[TaskTokenController] appSecret存在:", !!appSecret);

      if (!appSecret) {
        return errorResponse(res, "无法获取应用密钥，请确保签名验证通过", 400);
      }

      const result = await taskTokenService.generateTaskToken(
        userId,
        taskId,
        appSecret
      );

      console.log("[TaskTokenController] ✅ token生成成功:", result.token);

      return successResponse(res, result, "生成任务token成功");
    } catch (error) {
      console.error("[TaskTokenController] ❌ 生成token失败:", error);
      next(error);
    }
  }

  /**
   * 验证任务完成并发放奖励
   * 用户从H5返回APP后调用
   */
  async verifyAndCompleteTask(req: Request, res: Response, next: NextFunction) {
    try {
      const { token } = req.body;

      console.log("[TaskTokenController] 验证任务完成请求参数:", {
        token,
        body: req.body,
      });

      if (!token) {
        return errorResponse(res, "缺少必要参数 token", 400);
      }

      // 从签名中间件获取app_secret
      const appSecret = (req as any).appSecret;

      console.log("[TaskTokenController] appSecret存在:", !!appSecret);

      if (!appSecret) {
        return errorResponse(res, "无法获取应用密钥，请确保签名验证通过", 400);
      }

      // 从token中解析userId和taskId，不再从请求参数获取
      const result = await taskTokenService.verifyAndCompleteTask(
        token,
        appSecret
      );

      // 检查是否是等待状态
      if (result.waiting) {
        console.log(`[TaskTokenController] ⏳ 任务时间不足: ${result.message}`);
        // 等待状态只返回 code 和 message，不返回 data
        return res.status(200).json({
          code: 200,
          message: result.message || "任务未完成",
        });
      }

      console.log("[TaskTokenController] ✅ 任务验证成功，奖励已发放");

      // 返回任务列表数组作为 data
      return res.status(200).json({
        code: 200,
        message: "ok",
        data: result.tasksList || [],
      });
    } catch (error) {
      console.error("[TaskTokenController] ❌ 任务验证失败:", error);
      next(error);
    }
  }
}

export default new TaskTokenController();
