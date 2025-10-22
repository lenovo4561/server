import {
  Task,
  TaskStatistic,
  UserTaskRecord,
  UserPoints,
  PointsLog,
  UserSigninRecord,
  UserAdRecord
} from '../models';
import { Op } from 'sequelize';
import sequelize from '../config/database';

class StatisticsService {
  /**
   * 获取积分墙总览数据
   */
  async getOverview(params: any) {
    const { startDate, endDate } = params;

    const dateWhere: any = {};
    if (startDate && endDate) {
      dateWhere.createdAt = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    }

    // 总用户数
    const totalUsers = await UserPoints.count();

    // 活跃用户数(有积分变动记录的用户)
    const activeUsers = await PointsLog.count({
      where: dateWhere,
      distinct: true,
      col: 'userId'
    });

    // 发放总积分
    const totalPointsEarned = await PointsLog.sum('changeAmount', {
      where: {
        ...dateWhere,
        changeType: 'earn',
        changeAmount: { [Op.gt]: 0 }
      }
    }) || 0;

    // 消费总积分
    const totalPointsUsed = await PointsLog.sum('changeAmount', {
      where: {
        ...dateWhere,
        changeType: 'use',
        changeAmount: { [Op.lt]: 0 }
      }
    }) || 0;

    // 任务完成总次数
    const totalTasksCompleted = await UserTaskRecord.count({
      where: {
        ...dateWhere,
        status: 1
      }
    });

    // 签到总次数
    const totalSignins = await UserSigninRecord.count({
      where: dateWhere
    });

    // 广告观看总次数
    const totalAdWatches = await UserAdRecord.count({
      where: dateWhere
    });

    return {
      totalUsers,
      activeUsers,
      totalPointsEarned: Math.abs(totalPointsEarned),
      totalPointsUsed: Math.abs(totalPointsUsed),
      totalTasksCompleted,
      totalSignins,
      totalAdWatches
    };
  }

  /**
   * 获取任务统计数据
   */
  async getTaskStatistics(params: any) {
    const {
      page = 1,
      pageSize = 10,
      taskId,
      startDate,
      endDate
    } = params;

    const where: any = {};
    if (taskId) where.taskId = taskId;
    if (startDate && endDate) {
      where.date = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    }

    const { count, rows } = await TaskStatistic.findAndCountAll({
      where,
      include: [
        {
          model: Task,
          as: 'task',
          attributes: ['id', 'title', 'rewardPoints']
        }
      ],
      order: [['date', 'DESC']],
      limit: pageSize,
      offset: (page - 1) * pageSize
    });

    // 计算汇总数据
    const summary: any = await TaskStatistic.findOne({
      where,
      attributes: [
        [sequelize.fn('SUM', sequelize.col('start_count')), 'totalStarts'],
        [sequelize.fn('SUM', sequelize.col('complete_count')), 'totalCompletes'],
        [sequelize.fn('SUM', sequelize.col('total_points')), 'totalPoints']
      ],
      raw: true
    });

    return {
      list: rows.map(row => ({
        ...row.toJSON(),
        completeRate: row.startCount > 0
          ? ((row.completeCount / row.startCount) * 100).toFixed(2)
          : '0.00'
      })),
      total: count,
      page,
      pageSize,
      summary: {
        totalStarts: parseInt(summary?.totalStarts) || 0,
        totalCompletes: parseInt(summary?.totalCompletes) || 0,
        totalPoints: parseInt(summary?.totalPoints) || 0,
        avgCompleteRate: summary && parseInt(summary.totalStarts) > 0
          ? ((parseInt(summary.totalCompletes) / parseInt(summary.totalStarts)) * 100).toFixed(2)
          : '0.00'
      }
    };
  }

  /**
   * 获取任务趋势数据
   */
  async getTaskTrend(params: any) {
    const { taskId, days = 30 } = params;

    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const where: any = {
      date: {
        [Op.between]: [
          startDate.toISOString().split('T')[0],
          endDate.toISOString().split('T')[0]
        ]
      }
    };

    if (taskId) where.taskId = taskId;

    const statistics = await TaskStatistic.findAll({
      where,
      attributes: [
        'date',
        [sequelize.fn('SUM', sequelize.col('start_count')), 'starts'],
        [sequelize.fn('SUM', sequelize.col('complete_count')), 'completes'],
        [sequelize.fn('SUM', sequelize.col('total_points')), 'points'],
        [sequelize.fn('SUM', sequelize.col('unique_users')), 'users']
      ],
      group: ['date'],
      order: [['date', 'ASC']],
      raw: true
    });

    return statistics.map((stat: any) => ({
      date: stat.date,
      starts: parseInt(stat.starts) || 0,
      completes: parseInt(stat.completes) || 0,
      points: parseInt(stat.points) || 0,
      users: parseInt(stat.users) || 0,
      completeRate: stat.starts > 0
        ? ((parseInt(stat.completes) / parseInt(stat.starts)) * 100).toFixed(2)
        : '0.00'
    }));
  }

  /**
   * 获取积分趋势数据
   */
  async getPointsTrend(params: any) {
    const { days = 30 } = params;

    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const logs = await PointsLog.findAll({
      where: {
        createdAt: {
          [Op.between]: [startDate, endDate]
        }
      },
      attributes: [
        [sequelize.fn('DATE', sequelize.col('created_at')), 'date'],
        'changeType',
        [sequelize.fn('SUM', sequelize.col('change_amount')), 'amount'],
        [sequelize.fn('COUNT', sequelize.fn('DISTINCT', sequelize.col('user_id'))), 'users']
      ],
      group: [sequelize.fn('DATE', sequelize.col('created_at')), 'changeType'],
      order: [[sequelize.fn('DATE', sequelize.col('created_at')), 'ASC']],
      raw: true
    });

    // 按日期组织数据
    const dataMap = new Map();
    
    logs.forEach((log: any) => {
      const date = log.date;
      if (!dataMap.has(date)) {
        dataMap.set(date, {
          date,
          earned: 0,
          used: 0,
          activeUsers: 0
        });
      }

      const data = dataMap.get(date);
      if (log.changeType === 'earn') {
        data.earned = Math.abs(parseInt(log.amount));
        data.activeUsers += parseInt(log.users);
      } else if (log.changeType === 'use') {
        data.used = Math.abs(parseInt(log.amount));
      }
    });

    return Array.from(dataMap.values()).sort((a, b) =>
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );
  }

  /**
   * 获取积分来源分布
   */
  async getPointsSourceDistribution(params: any) {
    const { startDate, endDate } = params;

    const where: any = {
      changeType: 'earn',
      changeAmount: { [Op.gt]: 0 }
    };

    if (startDate && endDate) {
      where.createdAt = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    }

    const distribution = await PointsLog.findAll({
      where,
      attributes: [
        'sourceType',
        [sequelize.fn('SUM', sequelize.col('change_amount')), 'totalPoints'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['sourceType'],
      order: [[sequelize.fn('SUM', sequelize.col('change_amount')), 'DESC']],
      raw: true
    });

    const total = distribution.reduce((sum, item: any) => sum + parseInt(item.totalPoints), 0);

    return distribution.map((item: any) => ({
      sourceType: item.sourceType,
      totalPoints: parseInt(item.totalPoints),
      count: parseInt(item.count),
      percentage: total > 0 ? ((parseInt(item.totalPoints) / total) * 100).toFixed(2) : '0.00'
    }));
  }

  /**
   * 获取用户行为分析
   */
  async getUserBehaviorAnalysis(params: any) {
    const { startDate, endDate } = params;

    const dateWhere: any = {};
    if (startDate && endDate) {
      dateWhere.createdAt = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    }

    // 任务参与用户数
    const taskUsers = await UserTaskRecord.count({
      where: dateWhere,
      distinct: true,
      col: 'userId'
    });

    // 签到用户数
    const signinUsers = await UserSigninRecord.count({
      where: dateWhere,
      distinct: true,
      col: 'userId'
    });

    // 广告观看用户数
    const adUsers = await UserAdRecord.count({
      where: dateWhere,
      distinct: true,
      col: 'userId'
    });

    // 人均完成任务数
    const avgTasksPerUser = taskUsers > 0
      ? (await UserTaskRecord.count({ where: { ...dateWhere, status: 1 } }) / taskUsers).toFixed(2)
      : '0.00';

    // 人均获得积分
    const totalEarned = await PointsLog.sum('changeAmount', {
      where: {
        ...dateWhere,
        changeType: 'earn',
        changeAmount: { [Op.gt]: 0 }
      }
    }) || 0;
    
    const activeUsers = await PointsLog.count({
      where: dateWhere,
      distinct: true,
      col: 'userId'
    });

    const avgPointsPerUser = activeUsers > 0
      ? (Math.abs(totalEarned) / activeUsers).toFixed(2)
      : '0.00';

    return {
      taskUsers,
      signinUsers,
      adUsers,
      avgTasksPerUser,
      avgPointsPerUser,
      activeUsers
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
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    }

    const tasks = await TaskStatistic.findAll({
      where,
      attributes: [
        'taskId',
        [sequelize.fn('SUM', sequelize.col('complete_count')), 'totalCompletes'],
        [sequelize.fn('SUM', sequelize.col('unique_users')), 'totalUsers']
      ],
      include: [
        {
          model: Task,
          as: 'task',
          attributes: ['id', 'title', 'icon', 'rewardPoints']
        }
      ],
      group: ['taskId'],
      order: [[sequelize.fn('SUM', sequelize.col('complete_count')), 'DESC']],
      limit,
      raw: true
    });

    return tasks.map((task: any, index: number) => ({
      rank: index + 1,
      taskId: task.taskId,
      title: task['task.title'],
      icon: task['task.icon'],
      rewardPoints: task['task.rewardPoints'],
      totalCompletes: parseInt(task.totalCompletes) || 0,
      totalUsers: parseInt(task.totalUsers) || 0
    }));
  }
}

export default new StatisticsService();
