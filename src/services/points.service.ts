import { UserPoints, PointsLog, User } from '../models';
import { Op } from 'sequelize';
import sequelize from '../config/database';

class PointsService {
  /**
   * 获取用户积分信息
   */
  async getUserPoints(userId: number) {
    let userPoints = await UserPoints.findOne({
      where: { userId }
    });

    if (!userPoints) {
      // 如果用户没有积分记录，创建一个
      userPoints = await UserPoints.create({
        userId,
        totalPoints: 0,
        availablePoints: 0,
        frozenPoints: 0,
        usedPoints: 0
      });
    }

    return userPoints;
  }

  /**
   * 增加用户积分
   */
  async addPoints(
    userId: number,
    points: number,
    sourceType: string,
    sourceId?: number,
    remark?: string
  ) {
    const transaction = await sequelize.transaction();

    try {
      const userPoints = await this.getUserPoints(userId);

      const beforePoints = userPoints.availablePoints;
      userPoints.totalPoints += points;
      userPoints.availablePoints += points;
      const afterPoints = userPoints.availablePoints;

      await userPoints.save({ transaction });

      // 记录日志
      await PointsLog.create({
        userId,
        changeType: 'earn',
        changeAmount: points,
        beforePoints,
        afterPoints,
        sourceType,
        sourceId,
        remark: remark || '获得积分'
      }, { transaction });

      await transaction.commit();

      return userPoints;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  /**
   * 扣减用户积分
   */
  async deductPoints(
    userId: number,
    points: number,
    sourceType: string,
    sourceId?: number,
    remark?: string
  ) {
    const transaction = await sequelize.transaction();

    try {
      const userPoints = await this.getUserPoints(userId);

      if (userPoints.availablePoints < points) {
        throw new Error('积分不足');
      }

      const beforePoints = userPoints.availablePoints;
      userPoints.availablePoints -= points;
      userPoints.usedPoints += points;
      const afterPoints = userPoints.availablePoints;

      await userPoints.save({ transaction });

      // 记录日志
      await PointsLog.create({
        userId,
        changeType: 'use',
        changeAmount: -points,
        beforePoints,
        afterPoints,
        sourceType,
        sourceId,
        remark: remark || '消费积分'
      }, { transaction });

      await transaction.commit();

      return userPoints;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  /**
   * 冻结积分
   */
  async freezePoints(
    userId: number,
    points: number,
    sourceType: string,
    sourceId?: number,
    remark?: string
  ) {
    const transaction = await sequelize.transaction();

    try {
      const userPoints = await this.getUserPoints(userId);

      if (userPoints.availablePoints < points) {
        throw new Error('可用积分不足');
      }

      const beforePoints = userPoints.availablePoints;
      userPoints.availablePoints -= points;
      userPoints.frozenPoints += points;
      const afterPoints = userPoints.availablePoints;

      await userPoints.save({ transaction });

      // 记录日志
      await PointsLog.create({
        userId,
        changeType: 'freeze',
        changeAmount: -points,
        beforePoints,
        afterPoints,
        sourceType,
        sourceId,
        remark: remark || '冻结积分'
      }, { transaction });

      await transaction.commit();

      return userPoints;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  /**
   * 解冻积分
   */
  async unfreezePoints(
    userId: number,
    points: number,
    sourceType: string,
    sourceId?: number,
    remark?: string
  ) {
    const transaction = await sequelize.transaction();

    try {
      const userPoints = await this.getUserPoints(userId);

      if (userPoints.frozenPoints < points) {
        throw new Error('冻结积分不足');
      }

      const beforePoints = userPoints.availablePoints;
      userPoints.frozenPoints -= points;
      userPoints.availablePoints += points;
      const afterPoints = userPoints.availablePoints;

      await userPoints.save({ transaction });

      // 记录日志
      await PointsLog.create({
        userId,
        changeType: 'unfreeze',
        changeAmount: points,
        beforePoints,
        afterPoints,
        sourceType,
        sourceId,
        remark: remark || '解冻积分'
      }, { transaction });

      await transaction.commit();

      return userPoints;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  /**
   * 管理员操作：修改用户积分
   */
  async adminAdjustPoints(
    userId: number,
    points: number,
    remark: string
  ) {
    if (points > 0) {
      return await this.addPoints(userId, points, 'admin', undefined, remark);
    } else {
      return await this.deductPoints(userId, Math.abs(points), 'admin', undefined, remark);
    }
  }

  /**
   * 获取积分变动记录
   */
  async getPointsLogs(params: any) {
    const {
      page = 1,
      pageSize = 20,
      userId,
      changeType,
      sourceType,
      startDate,
      endDate
    } = params;

    const where: any = {};
    if (userId) where.userId = userId;
    if (changeType) where.changeType = changeType;
    if (sourceType) where.sourceType = sourceType;
    if (startDate && endDate) {
      where.createdAt = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    }

    const { count, rows } = await PointsLog.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'username', 'email']
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: pageSize,
      offset: (page - 1) * pageSize
    });

    return {
      list: rows,
      total: count,
      page,
      pageSize
    };
  }

  /**
   * 获取用户积分统计
   */
  async getPointsStatistics(params: any) {
    const { startDate, endDate } = params;

    const where: any = {};
    if (startDate && endDate) {
      where.createdAt = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    }

    // 总发放积分
    const totalEarned = await PointsLog.sum('changeAmount', {
      where: {
        ...where,
        changeType: 'earn',
        changeAmount: { [Op.gt]: 0 }
      }
    }) || 0;

    // 总消费积分
    const totalUsed = await PointsLog.sum('changeAmount', {
      where: {
        ...where,
        changeType: 'use',
        changeAmount: { [Op.lt]: 0 }
      }
    }) || 0;

    // 按来源统计
    const bySource = await PointsLog.findAll({
      where: {
        ...where,
        changeType: 'earn'
      },
      attributes: [
        'sourceType',
        [sequelize.fn('SUM', sequelize.col('change_amount')), 'totalPoints'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['sourceType']
    });

    // 活跃用户数
    const activeUsers = await PointsLog.count({
      where,
      distinct: true,
      col: 'userId'
    });

    return {
      totalEarned: Math.abs(totalEarned),
      totalUsed: Math.abs(totalUsed),
      bySource,
      activeUsers
    };
  }

  /**
   * 获取积分排行榜
   */
  async getPointsRanking(params: any) {
    const { page = 1, pageSize = 50, type = 'total' } = params;

    let orderField = 'totalPoints';
    if (type === 'available') orderField = 'availablePoints';
    else if (type === 'used') orderField = 'usedPoints';

    const { count, rows } = await UserPoints.findAndCountAll({
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'username', 'avatar']
        }
      ],
      order: [[orderField, 'DESC']],
      limit: pageSize,
      offset: (page - 1) * pageSize
    });

    return {
      list: rows.map((item, index) => ({
        rank: (page - 1) * pageSize + index + 1,
        ...item.toJSON()
      })),
      total: count,
      page,
      pageSize
    };
  }
}

export default new PointsService();
