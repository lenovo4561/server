import {
  Task,
  TaskStatistic,
  UserTaskRecord,
  UserPoints,
  PointsLog,
  UserSigninRecord,
  UserAdRecord,
  App,
} from "../models";
import { Op } from "sequelize";
import sequelize from "../config/database";
import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

// 创建MySQL连接池（用于原生SQL查询）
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

class StatisticsService {
  /**
   * 辅助方法：获取正确的日期范围（包含结束日期的全天）
   */
  private getDateRange(startDate: string, endDate: string) {
    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);

    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);

    return { start, end };
  }

  /**
   * 获取积分墙总览数据
   */
  async getOverview(params: any) {
    const { startDate, endDate } = params;

    const dateWhere: any = {};
    if (startDate && endDate) {
      const { start, end } = this.getDateRange(startDate, endDate);
      dateWhere.createdAt = {
        [Op.between]: [start, end],
      };
    }

    // 总任务数（启用的任务）
    const totalTasks = await Task.count({
      where: { status: 1 },
    });

    // 活跃用户数(有积分变动记录的用户)
    const activeUsers = await PointsLog.count({
      where: dateWhere,
      distinct: true,
      col: "userId",
    });

    // 发放总积分
    const totalPoints =
      (await PointsLog.sum("changeAmount", {
        where: {
          ...dateWhere,
          changeType: "earn",
          changeAmount: { [Op.gt]: 0 },
        },
      })) || 0;

    // 任务完成总次数
    const completedTasks = await UserTaskRecord.count({
      where: {
        ...dateWhere,
        status: 1,
      },
    });

    // 计算趋势（相比上周）
    let tasksTrend = 0;
    let completedTrend = 0;
    let pointsTrend = 0;
    let usersTrend = 0;

    if (startDate && endDate) {
      // 计算上一周的日期范围
      const start = new Date(startDate);
      const end = new Date(endDate);
      const diff = end.getTime() - start.getTime();
      const lastStart = new Date(start.getTime() - diff);
      const lastEnd = new Date(end.getTime() - diff);

      const lastDateWhere = {
        createdAt: {
          [Op.between]: [lastStart, lastEnd],
        },
      };

      // 上周数据
      const lastCompletedTasks = await UserTaskRecord.count({
        where: {
          ...lastDateWhere,
          status: 1,
        },
      });

      const lastTotalPoints =
        (await PointsLog.sum("changeAmount", {
          where: {
            ...lastDateWhere,
            changeType: "earn",
            changeAmount: { [Op.gt]: 0 },
          },
        })) || 0;

      const lastActiveUsers = await PointsLog.count({
        where: lastDateWhere,
        distinct: true,
        col: "userId",
      });

      // 计算趋势百分比
      if (lastCompletedTasks > 0) {
        completedTrend = Number(
          (
            ((completedTasks - lastCompletedTasks) / lastCompletedTasks) *
            100
          ).toFixed(1)
        );
      }
      if (lastTotalPoints > 0) {
        pointsTrend = Number(
          (((totalPoints - lastTotalPoints) / lastTotalPoints) * 100).toFixed(1)
        );
      }
      if (lastActiveUsers > 0) {
        usersTrend = Number(
          (((activeUsers - lastActiveUsers) / lastActiveUsers) * 100).toFixed(1)
        );
      }
    }

    return {
      totalTasks,
      completedTasks,
      totalPoints: Math.abs(totalPoints),
      activeUsers,
      tasksTrend,
      completedTrend,
      pointsTrend,
      usersTrend,
    };
  }

  /**
   * 获取任务统计数据
   */
  async getTaskStatistics(params: any) {
    const { page = 1, pageSize = 10, taskId, startDate, endDate } = params;

    const where: any = {};
    if (taskId) where.taskId = taskId;
    if (startDate && endDate) {
      where.date = {
        [Op.between]: [new Date(startDate), new Date(endDate)],
      };
    }

    const { count, rows } = await TaskStatistic.findAndCountAll({
      where,
      include: [
        {
          model: Task,
          as: "task",
          attributes: ["id", "title", "rewardPoints"],
        },
      ],
      order: [["date", "DESC"]],
      limit: pageSize,
      offset: (page - 1) * pageSize,
    });

    // 计算汇总数据
    const summary: any = await TaskStatistic.findOne({
      where,
      attributes: [
        [sequelize.fn("SUM", sequelize.col("start_count")), "totalStarts"],
        [
          sequelize.fn("SUM", sequelize.col("complete_count")),
          "totalCompletes",
        ],
        [sequelize.fn("SUM", sequelize.col("total_points")), "totalPoints"],
      ],
      raw: true,
    });

    return {
      list: rows.map((row) => ({
        ...row.toJSON(),
        completeRate:
          row.startCount > 0
            ? ((row.completeCount / row.startCount) * 100).toFixed(2)
            : "0.00",
      })),
      total: count,
      page,
      pageSize,
      summary: {
        totalStarts: parseInt(summary?.totalStarts) || 0,
        totalCompletes: parseInt(summary?.totalCompletes) || 0,
        totalPoints: parseInt(summary?.totalPoints) || 0,
        avgCompleteRate:
          summary && parseInt(summary.totalStarts) > 0
            ? (
                (parseInt(summary.totalCompletes) /
                  parseInt(summary.totalStarts)) *
                100
              ).toFixed(2)
            : "0.00",
      },
    };
  }

  /**
   * 获取任务趋势数据
   */
  async getTaskTrend(params: any) {
    const {
      taskId,
      days = 30,
      startDate: startDateParam,
      endDate: endDateParam,
    } = params;

    let endDate: Date;
    let startDate: Date;

    // 如果提供了日期范围，使用日期范围；否则使用days参数
    if (startDateParam && endDateParam) {
      const range = this.getDateRange(startDateParam, endDateParam);
      startDate = range.start;
      endDate = range.end;
    } else {
      endDate = new Date();
      endDate.setHours(23, 59, 59, 999);
      startDate = new Date();
      startDate.setDate(startDate.getDate() - days);
      startDate.setHours(0, 0, 0, 0);
    }

    // ✅ 直接从 analytics_page_views 表查询实时数据
    const connection = await pool.getConnection();

    try {
      let sql = `
        SELECT 
          DATE(created_at) as date,
          ${taskId ? "task_id," : ""}
          COUNT(*) as start_count,
          SUM(CASE WHEN stay_duration >= 15000 THEN 1 ELSE 0 END) as complete_count
        FROM analytics_page_views
        WHERE task_id IS NOT NULL
          AND created_at >= ?
          AND created_at <= ?
          ${taskId ? "AND task_id = ?" : ""}
        GROUP BY DATE(created_at) ${taskId ? ", task_id" : ""}
        ORDER BY date ASC
      `;

      const sqlParams = [startDate, endDate];
      if (taskId) sqlParams.push(taskId);

      const [statistics]: any = await connection.query(sql, sqlParams);

      // 转换为前端需要的格式
      const dates: string[] = [];
      const startCounts: number[] = [];
      const completeCounts: number[] = [];

      statistics.forEach((stat: any) => {
        dates.push(stat.date);
        startCounts.push(parseInt(stat.start_count) || 0);
        completeCounts.push(parseInt(stat.complete_count) || 0);
      });

      return {
        dates,
        startCounts,
        completeCounts,
      };
    } catch (error) {
      console.error("[StatisticsService] 获取任务趋势失败:", error);
      throw error;
    } finally {
      connection.release();
    }
  }

  /**
   * 获取积分趋势数据
   */
  async getPointsTrend(params: any) {
    const {
      days = 30,
      startDate: startDateParam,
      endDate: endDateParam,
    } = params;

    let endDate: Date;
    let startDate: Date;

    // 如果提供了日期范围，使用日期范围；否则使用days参数
    if (startDateParam && endDateParam) {
      const range = this.getDateRange(startDateParam, endDateParam);
      startDate = range.start;
      endDate = range.end;
    } else {
      endDate = new Date();
      endDate.setHours(23, 59, 59, 999);
      startDate = new Date();
      startDate.setDate(startDate.getDate() - days);
      startDate.setHours(0, 0, 0, 0);
    }

    console.log("📊 积分趋势查询参数:", {
      startDate,
      endDate,
      days,
      startDateParam,
      endDateParam,
    });

    const logs = await PointsLog.findAll({
      where: {
        createdAt: {
          [Op.between]: [startDate, endDate],
        },
      },
      attributes: [
        [sequelize.fn("DATE", sequelize.col("created_at")), "date"],
        "changeType",
        [sequelize.fn("SUM", sequelize.col("change_amount")), "amount"],
        [
          sequelize.fn(
            "COUNT",
            sequelize.fn("DISTINCT", sequelize.col("user_id"))
          ),
          "users",
        ],
      ],
      group: [sequelize.fn("DATE", sequelize.col("created_at")), "changeType"],
      order: [[sequelize.fn("DATE", sequelize.col("created_at")), "ASC"]],
      raw: true,
    });

    console.log("📊 查询到的原始数据:", logs);

    // 按日期组织数据
    const dataMap = new Map();

    logs.forEach((log: any) => {
      const date = log.date;
      if (!dataMap.has(date)) {
        dataMap.set(date, {
          date,
          earned: 0,
          used: 0,
          activeUsers: 0,
        });
      }

      const data = dataMap.get(date);
      if (log.changeType === "earn") {
        data.earned = Math.abs(parseInt(log.amount));
        data.activeUsers += parseInt(log.users);
      } else if (log.changeType === "use") {
        data.used = Math.abs(parseInt(log.amount));
      }
    });

    // 转换为前端需要的格式
    const sortedData = Array.from(dataMap.values()).sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    const dates: string[] = [];
    const points: number[] = [];

    sortedData.forEach((item) => {
      dates.push(item.date);
      points.push(item.earned); // 发放积分
    });

    console.log("📊 返回给前端的数据:", { dates, points });

    return {
      dates,
      points,
    };
  }

  /**
   * 获取积分来源分布
   */
  async getPointsSourceDistribution(params: any) {
    const { startDate, endDate } = params;

    const where: any = {
      changeType: "earn",
      changeAmount: { [Op.gt]: 0 },
      sourceType: "task", // 只统计任务类型的积分
    };

    if (startDate && endDate) {
      const { start, end } = this.getDateRange(startDate, endDate);

      where.createdAt = {
        [Op.between]: [start, end],
      };

      console.log("📅 积分来源查询日期范围:", {
        startDate,
        endDate,
        start: start.toISOString(),
        end: end.toISOString(),
      });
    }

    // 按任务分组统计积分
    const distribution = await PointsLog.findAll({
      where,
      attributes: [
        "sourceId",
        [sequelize.fn("SUM", sequelize.col("change_amount")), "totalPoints"],
        [sequelize.fn("COUNT", sequelize.col("id")), "count"],
      ],
      group: ["sourceId"],
      order: [[sequelize.fn("SUM", sequelize.col("change_amount")), "DESC"]],
      raw: true,
    });

    console.log("📊 积分来源原始数据:", distribution);

    // 获取任务信息（包含APP信息）
    const taskIds = distribution
      .map((item: any) => item.sourceId)
      .filter((id) => id != null);

    if (taskIds.length === 0) {
      console.log("⚠️ 没有找到任务ID");
      return [];
    }

    const tasks = await Task.findAll({
      where: {
        id: { [Op.in]: taskIds },
      },
      attributes: ["id", "title", "icon", "appId"],
      include: [
        {
          model: App,
          as: "app",
          attributes: ["id", "name", "icon_url", "platform"],
          required: false,
        },
      ],
      raw: false,
    });

    console.log("📊 任务信息（含APP）:", JSON.stringify(tasks, null, 2));

    const taskMap = new Map();
    tasks.forEach((task: any) => {
      const taskData = task.toJSON ? task.toJSON() : task;
      taskMap.set(taskData.id, taskData);
    });

    const total = distribution.reduce(
      (sum, item: any) => sum + parseInt(item.totalPoints),
      0
    );

    const result = distribution.map((item: any) => {
      const task = taskMap.get(item.sourceId);
      const app = task?.app;

      return {
        name: task ? task.title : `任务${item.sourceId}`,
        value: parseInt(item.totalPoints),
        count: parseInt(item.count),
        icon: task?.icon || "",
        taskId: item.sourceId,
        percentage:
          total > 0
            ? ((parseInt(item.totalPoints) / total) * 100).toFixed(2)
            : "0.00",
        // APP维度信息
        appId: task?.appId || null,
        appName: app?.name || "未关联APP",
        appIcon: app?.icon_url || "",
        appPlatform: app?.platform || "",
      };
    });
    console.log("📊 积分来源返回数据（含APP维度）:", result);

    return result;
  }

  /**
   * 获取用户行为分析
   */
  async getUserBehaviorAnalysis(params: any) {
    const { startDate, endDate } = params;

    const dateWhere: any = {};
    if (startDate && endDate) {
      dateWhere.createdAt = {
        [Op.between]: [new Date(startDate), new Date(endDate)],
      };
    }

    // 任务参与用户数
    const taskUsers = await UserTaskRecord.count({
      where: dateWhere,
      distinct: true,
      col: "userId",
    });

    // 签到用户数
    const signinUsers = await UserSigninRecord.count({
      where: dateWhere,
      distinct: true,
      col: "userId",
    });

    // 广告观看用户数
    const adUsers = await UserAdRecord.count({
      where: dateWhere,
      distinct: true,
      col: "userId",
    });

    // 人均完成任务数
    const avgTasksPerUser =
      taskUsers > 0
        ? (
            (await UserTaskRecord.count({
              where: { ...dateWhere, status: 1 },
            })) / taskUsers
          ).toFixed(2)
        : "0.00";

    // 人均获得积分
    const totalEarned =
      (await PointsLog.sum("changeAmount", {
        where: {
          ...dateWhere,
          changeType: "earn",
          changeAmount: { [Op.gt]: 0 },
        },
      })) || 0;

    const activeUsers = await PointsLog.count({
      where: dateWhere,
      distinct: true,
      col: "userId",
    });

    const avgPointsPerUser =
      activeUsers > 0
        ? (Math.abs(totalEarned) / activeUsers).toFixed(2)
        : "0.00";

    return {
      taskUsers,
      signinUsers,
      adUsers,
      avgTasksPerUser,
      avgPointsPerUser,
      activeUsers,
    };
  }

  /**
   * 获取热门任务排行
   */
  async getPopularTasks(params: any) {
    // 确保 limit 是数字类型
    const limit = parseInt(params.limit) || 10;
    const { startDate, endDate } = params;

    const where: any = {};
    if (startDate && endDate) {
      where.date = {
        [Op.between]: [new Date(startDate), new Date(endDate)],
      };
    }

    const tasks = await TaskStatistic.findAll({
      where,
      attributes: [
        "taskId",
        [
          sequelize.fn("SUM", sequelize.col("complete_count")),
          "totalCompletes",
        ],
        [sequelize.fn("SUM", sequelize.col("unique_users")), "totalUsers"],
      ],
      include: [
        {
          model: Task,
          as: "task",
          attributes: ["id", "title", "icon", "rewardPoints"],
        },
      ],
      group: ["taskId"],
      order: [[sequelize.fn("SUM", sequelize.col("complete_count")), "DESC"]],
      limit,
      raw: true,
    });

    return tasks.map((task: any, index: number) => {
      const completeCount = parseInt(task.totalCompletes) || 0;
      const rewardPoints = parseInt(task["task.rewardPoints"]) || 0;
      const totalPoints = completeCount * rewardPoints; // 计算发放积分总数

      return {
        rank: index + 1,
        taskId: task.taskId,
        title: task["task.title"],
        icon: task["task.icon"],
        completeCount, // 完成次数（前端期望的字段名）
        totalPoints, // 发放积分总数（前端期望的字段名）
        rewardPoints, // 单次奖励积分
        totalUsers: parseInt(task.totalUsers) || 0,
      };
    });
  }
}

export default new StatisticsService();
