import crypto from "crypto";
import mysql from "mysql2/promise";
import Redis from "ioredis";
import dotenv from "dotenv";
import axios from "axios";

dotenv.config();

// 创建MySQL连接池
const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: parseInt(process.env.DB_PORT || "3306"),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "13249709366",
  database: process.env.DB_NAME || "jifen",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

/**
 * 生成回调签名（使用 app_secret, coins, time, userId 四个字段）
 * 签名方式：md5("app_secret={value}&coins={value}&time={value}&userId={value}" + app_secret)
 * @param params 参数对象
 * @param appSecret 应用密钥
 * @returns 签名字符串
 */
function generateCallbackSignature(
  params: Record<string, any>,
  appSecret: string
): string {
  // 提取用于签名的字段：coins(金币数量), time(时间戳), userId(用户ID)
  const { coins, time, userId } = params;
  const signParams: Record<string, any> = {
    app_secret: appSecret,
    coins,
    time,
    userId,
  };

  // 将参数按字典序排列
  const keys = Object.keys(signParams).sort();

  // 生成签名字符串
  const signString = keys.map((key) => `${key}=${signParams[key]}`).join("&");

  // 计算签名：md5(签名字符串 + app_secret)
  const sign = crypto
    .createHash("md5")
    .update(signString + appSecret)
    .digest("hex");

  console.log(`[Signature] 签名字符串: ${signString}`);
  console.log(`[Signature] 签名结果: ${sign}`);

  return sign;
}

// 简单的内存存储替代Redis（生产环境建议使用Redis）
// 如果需要使用Redis，请安装: npm install ioredis
class MemoryStore {
  private store: Map<string, { value: string; expireAt: number }> = new Map();

  async setex(key: string, seconds: number, value: string): Promise<void> {
    const expireAt = Date.now() + seconds * 1000;
    this.store.set(key, { value, expireAt });
    console.log(`[MemoryStore] 设置token: ${key}, 过期时间: ${seconds}秒`);
  }

  async get(key: string): Promise<string | null> {
    const item = this.store.get(key);
    if (!item) {
      console.log(`[MemoryStore] token不存在: ${key}`);
      return null;
    }

    if (Date.now() > item.expireAt) {
      this.store.delete(key);
      console.log(`[MemoryStore] token已过期: ${key}`);
      return null;
    }

    console.log(`[MemoryStore] 获取token成功: ${key}`);
    return item.value;
  }

  async del(key: string): Promise<void> {
    this.store.delete(key);
    console.log(`[MemoryStore] 删除token: ${key}`);
  }

  // 获取所有存储的key（用于调试）
  getAllKeys(): string[] {
    return Array.from(this.store.keys());
  }
}

// 创建存储实例
// 根据环境变量决定使用 Redis 还是 MemoryStore
let redis: Redis | MemoryStore;

// 检查是否配置了 Redis
if (process.env.REDIS_HOST) {
  // 使用 Redis
  try {
    redis = new Redis({
      host: process.env.REDIS_HOST || "localhost",
      port: parseInt(process.env.REDIS_PORT || "6379"),
      password: process.env.REDIS_PASSWORD || undefined,
      db: parseInt(process.env.REDIS_DB || "0"),
    });

    // 测试连接
    redis.on("connect", () => {
      console.log("[TaskToken] ✅ Redis 连接成功");
    });

    redis.on("error", (err) => {
      console.error("[TaskToken] ❌ Redis 连接错误:", err.message);
    });

    console.log("[TaskToken] 使用 Redis 存储");
  } catch (error) {
    console.warn("[TaskToken] Redis 初始化失败，使用 MemoryStore", error);
    redis = new MemoryStore();
  }
} else {
  // 使用 MemoryStore（开发环境）
  redis = new MemoryStore();
  console.log("[TaskToken] 使用 MemoryStore（开发环境，适合测试）");
}

// Redis key前缀
const TASK_TOKEN_PREFIX = "task_token:";
const TOKEN_EXPIRE_TIME = 300; // token有效期5分钟

interface TaskTokenData {
  userId: string;
  taskId: string;
  timestamp: number;
  appSecret: string;
}

interface TaskCompletionResult {
  success?: boolean; // 是否成功（可选，默认true）
  waiting?: boolean; // 是否还在等待时间（可选）
  message?: string; // 消息（可选）
  remainingTime?: number; // 剩余等待时间（秒，可选）
  userId: string; // 用户ID
  coins?: number; // 奖励积分（等待时可能没有）
  taskId: string; // 任务ID
  orderId?: string; // 订单ID（唯一标识）
  rewardId?: string; // 奖励ID
  totalCount?: number; // 任务总次数
  completedCount?: number; // 已完成次数
  timestamp?: number; // 时间戳（毫秒）
  timezone?: string; // 时区
  callbackUrl?: string | null; // 回调地址
  tasksList?: any[]; // 完整任务列表（包含用户完成状态）
}

class TaskTokenService {
  /**
   * 生成MD5 token
   */
  private generateMD5Token(data: TaskTokenData): string {
    const { userId, taskId, timestamp, appSecret } = data;
    const str = `userId=${userId}&task_id=${taskId}&time=${timestamp}&app_secret=${appSecret}`;
    return crypto.createHash("md5").update(str).digest("hex");
  }

  /**
   * 生成任务开始token
   */
  async generateTaskToken(
    userId: string | number,
    taskId: string | number,
    appSecret: string
  ): Promise<{
    token: string;
    timestamp: number;
    taskId: string | number;
  }> {
    const timestamp = Date.now();

    // 生成token
    const tokenData: TaskTokenData = {
      userId: userId.toString(),
      taskId: taskId.toString(),
      timestamp,
      appSecret,
    };

    const token = this.generateMD5Token(tokenData);

    // 将token数据存储到Redis，设置5分钟过期
    const redisKey = `${TASK_TOKEN_PREFIX}${token}`;
    await redis.setex(
      redisKey,
      TOKEN_EXPIRE_TIME,
      JSON.stringify({
        userId: userId.toString(),
        taskId: taskId.toString(),
        timestamp,
        createdAt: new Date().toISOString(),
      })
    );

    console.log(
      `[TaskToken] 生成token: ${token}, userId: ${userId}, taskId: ${taskId}`
    );

    return {
      token,
      timestamp,
      taskId,
    };
  }

  /**
   * 验证token并完成任务
   */
  async verifyAndCompleteTask(
    token: string,
    appSecret: string
  ): Promise<TaskCompletionResult> {
    // 1. 从Redis获取token数据
    const redisKey = `${TASK_TOKEN_PREFIX}${token}`;
    const tokenDataStr = await redis.get(redisKey);

    if (!tokenDataStr) {
      throw new Error("Token无效或已过期");
    }

    // 2. 解析token数据，得到userId和taskId
    const tokenData = JSON.parse(tokenDataStr);
    const userId = tokenData.userId;
    const taskId = parseInt(tokenData.taskId);

    console.log(
      `[TaskToken] 从token解析出: userId=${userId}, taskId=${taskId}`
    );

    // 3. 计算时间差（秒）
    const currentTime = Date.now();
    const timeDiff = Math.floor((currentTime - tokenData.timestamp) / 1000);

    console.log(`[TaskToken] 验证token: ${token}, timeDiff: ${timeDiff}秒`);

    // 4. 验证时间差是否大于15秒
    if (timeDiff < 15) {
      console.log(`[TaskToken] 时间不足: 需要15秒，当前${timeDiff}秒`);

      // 记录任务开始行为到 analytics_page_views (用于统计"开始次数")
      await this.recordTaskStart(userId, taskId, timeDiff);

      return {
        success: false,
        waiting: true,
        message: "任务未完成",
        remainingTime: 15 - timeDiff,
        userId: userId.toString(),
        taskId: taskId.toString(),
      };
    }

    // 5. 验证时间差不能太长（超过5分钟则token过期）
    if (timeDiff > TOKEN_EXPIRE_TIME) {
      throw new Error("Token已过期，请重新开始任务");
    }

    // 开始事务
    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
      // 1. 根据 appSecret 查询应用配置（获取回调地址）
      const [appRows]: any = await connection.query(
        "SELECT * FROM apps WHERE app_secret = ? AND status = 1",
        [appSecret]
      );

      if (appRows.length === 0) {
        throw new Error("应用不存在或已禁用");
      }

      const app = appRows[0];
      const callbackUrl = app.callback_url;

      console.log(
        `[TaskToken] 应用信息: appKey=${app.app_key}, appName=${app.name}, callbackUrl=${callbackUrl}`
      );

      // 2. 获取任务信息
      const [taskRows]: any = await connection.query(
        "SELECT * FROM tasks WHERE id = ? AND status = 1",
        [taskId]
      );

      if (taskRows.length === 0) {
        throw new Error("任务不存在或已下架");
      }

      const task = taskRows[0];

      // 2. 确保用户在 users 表中存在（避免外键约束错误）
      const [userRows]: any = await connection.query(
        "SELECT id FROM users WHERE id = ?",
        [userId]
      );

      if (userRows.length === 0) {
        // 如果用户不存在，创建一个基础用户记录
        await connection.query(
          `INSERT INTO users (id, username, password, created_at, updated_at) 
           VALUES (?, ?, '', NOW(), NOW())
           ON DUPLICATE KEY UPDATE updated_at = NOW()`,
          [userId, `user_${userId}`]
        );
        console.log(`[TaskToken] 创建用户记录: userId=${userId}`);
      }

      // 3. 检查用户任务记录
      const [recordRows]: any = await connection.query(
        `SELECT * FROM user_task_records 
         WHERE user_id = ? AND task_id = ?`,
        [userId, taskId]
      );

      let userRecord = recordRows[0];
      let completedCount = 0;

      if (userRecord) {
        completedCount = userRecord.progress || 0;
        console.log(
          `[TaskToken] 🔍 用户任务记录已存在，当前进度: ${completedCount}`
        );

        // 检查是否已达到任务总次数限制
        if (task.total_count && completedCount >= task.total_count) {
          throw new Error("任务已达到完成次数上限");
        }

        // 检查今日完成次数
        if (task.daily_limit) {
          const [todayCountRows]: any = await connection.query(
            `SELECT COUNT(*) as count FROM user_task_records 
             WHERE user_id = ? AND task_id = ? 
             AND DATE(completed_at) = CURDATE()`,
            [userId, taskId]
          );

          const todayCount = todayCountRows[0].count;
          if (todayCount >= task.daily_limit) {
            throw new Error("今日任务完成次数已达上限");
          }
        }
      } else {
        console.log(`[TaskToken] 🆕 用户首次完成该任务，将创建新记录`);
      }

      // 4. 生成订单ID和奖励ID
      const orderId = `ORD${Date.now()}${Math.random()
        .toString(36)
        .substr(2, 9)}`;
      const rewardId = `RWD${Date.now()}${Math.random()
        .toString(36)
        .substr(2, 9)}`;

      // 5. 更新或创建任务记录
      if (userRecord) {
        console.log(
          `[TaskToken] 📝 更新任务记录: progress ${completedCount} -> ${
            completedCount + 1
          }`
        );
        await connection.query(
          `UPDATE user_task_records 
           SET progress = progress + 1,
               completed_at = NOW(),
               updated_at = NOW()
           WHERE user_id = ? AND task_id = ?`,
          [userId, taskId]
        );
      } else {
        console.log(`[TaskToken] 📝 创建新任务记录: progress = 1`);
        await connection.query(
          `INSERT INTO user_task_records 
           (user_id, task_id, progress, status, completed_at, date, created_at, updated_at) 
           VALUES (?, ?, 1, 1, NOW(), CURDATE(), NOW(), NOW())`,
          [userId, taskId]
        );
      }

      // 6. 更新用户积分
      const rewardPoints = task.reward_points || 0;

      // 检查用户积分记录是否存在
      const [userPointsRows]: any = await connection.query(
        "SELECT * FROM user_points WHERE user_id = ?",
        [userId]
      );

      let beforePoints = 0;
      let afterPoints = 0;

      if (userPointsRows.length > 0) {
        beforePoints = userPointsRows[0].available_points || 0;
        afterPoints = beforePoints + rewardPoints;

        await connection.query(
          `UPDATE user_points 
           SET available_points = available_points + ?,
               total_points = total_points + ?,
               updated_at = NOW()
           WHERE user_id = ?`,
          [rewardPoints, rewardPoints, userId]
        );
      } else {
        beforePoints = 0;
        afterPoints = rewardPoints;

        await connection.query(
          `INSERT INTO user_points 
           (user_id, total_points, available_points, frozen_points, used_points, created_at, updated_at) 
           VALUES (?, ?, ?, 0, 0, NOW(), NOW())`,
          [userId, rewardPoints, rewardPoints]
        );
      }

      // 7. 记录积分变动日志
      await connection.query(
        `INSERT INTO points_logs 
         (user_id, change_type, change_amount, before_points, after_points, source_type, source_id, remark, created_at, updated_at) 
         VALUES (?, 'earn', ?, ?, ?, 'task', ?, ?, NOW(), NOW())`,
        [
          userId,
          rewardPoints,
          beforePoints,
          afterPoints,
          taskId,
          `完成任务：${task.title}`,
        ]
      );

      // 7. 更新任务统计（按日期统计）
      const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD 格式

      await connection.query(
        `INSERT INTO task_statistics 
         (task_id, date, complete_count, total_points, created_at, updated_at)
         VALUES (?, ?, 1, ?, NOW(), NOW())
         ON DUPLICATE KEY UPDATE
         complete_count = complete_count + 1,
         total_points = total_points + ?,
         updated_at = NOW()`,
        [taskId, today, rewardPoints, rewardPoints]
      );

      // 8. 获取最新的完成次数
      const [updatedRecordRows]: any = await connection.query(
        "SELECT progress FROM user_task_records WHERE user_id = ? AND task_id = ?",
        [userId, taskId]
      );

      completedCount = updatedRecordRows[0]?.progress || 1;

      // 9. 插入回调通知记录（用于通知客户端发放奖励）
      const callbackTimestamp = Date.now();
      await connection.query(
        `INSERT INTO reward_callbacks 
         (order_id, user_id, task_id, reward_points, task_total_count, task_completed_count, 
          callback_timestamp, timezone, callback_url, callback_status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, NOW(), NOW())`,
        [
          orderId,
          userId,
          taskId,
          rewardPoints,
          task.total_count || 0,
          completedCount,
          callbackTimestamp,
          "Asia/Shanghai",
          callbackUrl,
        ]
      );

      console.log(
        `[TaskToken] 创建回调通知记录: orderId=${orderId}, userId=${userId}, taskId=${taskId}, ` +
          `rewardPoints=${rewardPoints}, totalCount=${
            task.total_count || 0
          }, completedCount=${completedCount}, ` +
          `timestamp=${callbackTimestamp}, callbackUrl=${callbackUrl}`
      );

      // 🔔 在提交事务之前，先调用客户端后台的回调接口（通知客户端给用户加金币）
      // 这样如果回调失败，可以回滚事务，确保数据一致性
      if (callbackUrl) {
        try {
          console.log(`[TaskToken] 🔔 开始调用客户端回调接口: ${callbackUrl}`);

          // 准备回调参数（不包含 channel 和 time 字段）
          const callbackParams = {
            appKey: app.app_key, // 使用 appKey 字段用于查找 app_secret
            userId: userId.toString(),
            coins: rewardPoints,
            timestamp: callbackTimestamp, // 时间戳用于验证，但不直接参与签名字段名
            timezone: "Asia/Shanghai", // 时区信息
            // 其他业务字段（不参与签名）
            taskId: taskId.toString(),
            orderId,
            totalCount: task.total_count || 0,
            completedCount,
          };

          // 生成签名（使用 time 参与签名计算）
          const signatureParams = {
            coins: rewardPoints,
            time: callbackTimestamp,
            userId: userId.toString(),
          };
          const sign = generateCallbackSignature(
            signatureParams,
            app.app_secret
          );

          // 添加签名到参数中
          const signedParams = {
            ...callbackParams,
            sign,
          };

          console.log(`[TaskToken] 回调参数（含签名）:`, {
            ...callbackParams,
            sign: sign.substring(0, 16) + "...",
          });

          const callbackResponse = await axios.post(callbackUrl, signedParams, {
            timeout: 10000, // 10秒超时
            headers: {
              "Content-Type": "application/json",
            },
          });

          console.log(`[TaskToken] ✅ 客户端回调成功:`, callbackResponse.data);

          // 检查回调是否成功
          if (callbackResponse.status !== 200) {
            throw new Error(
              `客户端回调返回非200状态码: ${callbackResponse.status}`
            );
          }

          // 检查返回消息（灵活处理 success 字段和 message 字段）
          const responseData = callbackResponse.data;
          if (
            responseData.success === false ||
            (responseData.message &&
              responseData.message.toLowerCase() !== "ok" &&
              !responseData.message.includes("成功"))
          ) {
            throw new Error(
              `客户端回调失败: ${responseData.message || "未知错误"}`
            );
          }

          // 在事务内更新回调状态为成功
          await connection.query(
            `UPDATE reward_callbacks 
             SET callback_status = 1, 
                 callback_response = ?,
                 updated_at = NOW()
             WHERE order_id = ?`,
            [JSON.stringify(callbackResponse.data), orderId]
          );

          console.log(
            `[TaskToken] ✅ 回调状态已更新为成功: orderId=${orderId}`
          );
        } catch (callbackError: any) {
          console.error(
            `[TaskToken] ❌ 客户端回调失败:`,
            callbackError.message
          );

          // 在事务内更新回调状态为失败
          await connection.query(
            `UPDATE reward_callbacks 
             SET callback_status = 2,
                 callback_response = ?,
                 updated_at = NOW()
             WHERE order_id = ?`,
            [
              JSON.stringify({
                error: callbackError.message,
                stack: callbackError.stack,
              }),
              orderId,
            ]
          );

          // 回滚事务
          await connection.rollback();
          console.log(`[TaskToken] ⚠️ 事务已回滚: orderId=${orderId}`);

          // 回调失败时，抛出错误，不返回任务列表
          throw new Error(
            `客户端回调失败，无法发放奖励: ${callbackError.message}`
          );
        }
      }

      // 回调成功后，提交事务
      await connection.commit();
      console.log(`[TaskToken] ✅ 事务已提交: orderId=${orderId}`);

      // 删除已使用的token
      await redis.del(redisKey);

      console.log(
        `[TaskToken] 任务完成: userId=${userId}, taskId=${taskId}, rewardId=${rewardId}`
      );

      // 10. 查询该用户的完整任务列表（包含完成状态和任务类型）
      const [tasksList]: any = await pool.query(
        `SELECT 
          t.id,
          t.task_type_id as taskTypeId,
          t.app_id as appId,
          t.title,
          t.description,
          t.i18n_content as i18nContent,
          t.icon,
          t.jump_url as jumpUrl,
          t.page_duration as pageDuration,
          t.reward_points as rewardPoints,
          t.target_count as targetCount,
          t.daily_limit as dailyLimit,
          t.total_limit as totalLimit,
          t.is_newbie as isNewbie,
          t.require_login as requireLogin,
          t.priority,
          t.start_time as startTime,
          t.end_time as endTime,
          t.status,
          t.sort,
          t.extra_config as extraConfig,
          t.created_at as createdAt,
          t.updated_at as updatedAt,
          COALESCE(utr.progress, 0) as completedCount,
          COALESCE(utr.progress, 0) as userProgress,
          CASE 
            WHEN COALESCE(utr.progress, 0) >= COALESCE(t.target_count, 1)
            THEN 1
            ELSE 0
          END as isCompleted,
          tt.id as tt_id,
          tt.name as tt_name,
          tt.code as tt_code,
          tt.icon as tt_icon,
          tt.description as tt_description,
          tt.status as tt_status,
          tt.sort as tt_sort,
          tt.created_at as tt_createdAt,
          tt.updated_at as tt_updatedAt
        FROM tasks t
        LEFT JOIN user_task_records utr ON t.id = utr.task_id AND utr.user_id = ?
        LEFT JOIN task_types tt ON t.task_type_id = tt.id
        WHERE t.status = 1
        ORDER BY t.sort ASC, t.id DESC`,
        [userId]
      );

      // 转换数据格式，组装 taskType 对象
      const formattedTasksList = tasksList.map((task: any) => {
        const taskType = task.tt_id
          ? {
              id: task.tt_id,
              name: task.tt_name,
              code: task.tt_code,
              icon: task.tt_icon,
              description: task.tt_description,
              status: task.tt_status,
              sort: task.tt_sort,
              createdAt: task.tt_createdAt,
              updatedAt: task.tt_updatedAt,
            }
          : null;

        // 移除 tt_ 前缀的字段
        const {
          tt_id,
          tt_name,
          tt_code,
          tt_icon,
          tt_description,
          tt_status,
          tt_sort,
          tt_createdAt,
          tt_updatedAt,
          ...taskData
        } = task;

        return {
          ...taskData,
          isCompleted: Boolean(taskData.isCompleted),
          completedCount: Number(taskData.completedCount),
          userProgress: Number(taskData.userProgress),
          taskType,
        };
      });

      console.log(
        `[TaskToken] 查询到 ${formattedTasksList.length} 个任务（包含用户完成状态）`
      );

      // 🔍 调试：打印前3个任务的 userProgress 值
      if (formattedTasksList.length > 0) {
        console.log(`[TaskToken] 🔍 任务列表样例数据（前3个）:`);
        formattedTasksList.slice(0, 3).forEach((task: any) => {
          console.log(
            `  - 任务ID ${task.id}: title="${task.title}", userProgress=${task.userProgress}, completedCount=${task.completedCount}, isCompleted=${task.isCompleted}`
          );
        });
      }

      // 返回结果（客户端使用这些信息给自己的用户发放奖励）
      return {
        userId: userId.toString(), // 用户ID - 客户端用来识别要奖励哪个用户
        taskId: taskId.toString(), // 任务ID - 标识完成的是哪个任务
        orderId, // 订单ID - 唯一标识本次奖励发放，用于防重复和对账
        rewardId, // 奖励ID - 奖励记录的唯一标识
        coins: rewardPoints, // 奖励积分 - 客户端应该发放的积分数量
        totalCount: task.total_count || 0, // 任务总次数
        completedCount, // 已完成次数
        timestamp: callbackTimestamp, // 回调时间戳（毫秒）
        timezone: "Asia/Shanghai", // 时区
        callbackUrl, // 回调地址（如果需要异步回调）
        tasksList: formattedTasksList, // 完整任务列表（包含用户完成状态）
      };
    } catch (error) {
      // 回滚事务
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  /**
   * 记录任务开始行为（用于统计"开始次数"）
   * 当用户打开H5页面但停留时间不足15秒时，记录此次打开行为
   */
  private async recordTaskStart(
    userId: string,
    taskId: number,
    stayDuration: number
  ): Promise<void> {
    const connection = await pool.getConnection();

    try {
      // 生成会话ID
      const sessionId = `task_start_${Date.now()}_${Math.random()
        .toString(36)
        .substr(2, 9)}`;

      // 记录到 analytics_page_views 表
      // stay_duration < 15000 表示未完成，用于统计"开始次数"
      const sql = `
        INSERT INTO analytics_page_views (
          session_id, task_id, user_id, app_key,
          page_url, page_pathname, page_title,
          device_type, os_type, browser_type,
          stay_duration, view_time, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
      `;

      const params = [
        sessionId,
        taskId,
        userId,
        "TASK_START_RECORD", // 特殊标记，表示这是任务开始记录
        "", // page_url
        "/task/start", // page_pathname
        "任务开始", // page_title
        "unknown", // device_type
        "unknown", // os_type
        "unknown", // browser_type
        stayDuration * 1000, // stay_duration (转换为毫秒)
        Date.now(), // view_time
      ];

      await connection.query(sql, params);

      console.log(
        `[TaskToken] ✅ 记录任务开始: userId=${userId}, taskId=${taskId}, stayDuration=${stayDuration}秒`
      );
    } catch (error) {
      console.error(
        `[TaskToken] ❌ 记录任务开始失败: userId=${userId}, taskId=${taskId}`,
        error
      );
      // 不抛出错误，避免影响主流程
    } finally {
      connection.release();
    }
  }
}

export default new TaskTokenService();
