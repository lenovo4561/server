import { SigninConfig, UserSigninRecord, UserPoints, PointsLog } from '../models';
import { Op } from 'sequelize';
import sequelize from '../config/database';

class SigninService {
  /**
   * 获取签到配置
   */
  async getSigninConfigs() {
    return await SigninConfig.findAll({
      where: { status: 1 },
      order: [['day', 'ASC']]
    });
  }

  /**
   * 获取用户签到状态
   */
  async getUserSigninStatus(userId: number) {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    // 今天是否已签到
    const todayRecord = await UserSigninRecord.findOne({
      where: {
        userId,
        signinDate: today
      }
    });

    // 昨天是否签到
    const yesterdayRecord = await UserSigninRecord.findOne({
      where: {
        userId,
        signinDate: yesterday
      }
    });

    // 获取最近一次签到记录
    const latestRecord = await UserSigninRecord.findOne({
      where: { userId },
      order: [['signinDate', 'DESC']]
    });

    let continuousDays = 0;
    if (todayRecord) {
      // 今天已签到
      continuousDays = todayRecord.continuousDays;
    } else if (yesterdayRecord) {
      // 昨天签到了，今天还没签
      continuousDays = yesterdayRecord.continuousDays;
    } else if (latestRecord) {
      // 检查最近一次签到是否是昨天，如果不是则连续签到中断
      const latestDate = new Date(latestRecord.signinDate).toISOString().split('T')[0];
      if (latestDate === yesterday) {
        continuousDays = latestRecord.continuousDays;
      }
    }

    // 获取签到配置
    const configs = await this.getSigninConfigs();

    return {
      hasSignedToday: !!todayRecord,
      continuousDays,
      nextDayReward: this.getNextDayReward(continuousDays, configs),
      totalSignedDays: await this.getTotalSignedDays(userId),
      configs
    };
  }

  /**
   * 获取下一天签到奖励
   */
  private getNextDayReward(continuousDays: number, configs: SigninConfig[]) {
    const nextDay = continuousDays + 1;
    const config = configs.find(c => c.day === nextDay);
    
    if (config) {
      return {
        day: config.day,
        rewardPoints: config.rewardPoints,
        extraReward: config.extraReward
      };
    }

    // 如果超过最大天数配置，重新从第1天开始
    const firstConfig = configs[0];
    return {
      day: 1,
      rewardPoints: firstConfig?.rewardPoints || 0,
      extraReward: firstConfig?.extraReward
    };
  }

  /**
   * 获取用户总签到天数
   */
  private async getTotalSignedDays(userId: number) {
    return await UserSigninRecord.count({
      where: { userId }
    });
  }

  /**
   * 用户签到
   */
  async userSignin(userId: number) {
    const transaction = await sequelize.transaction();

    try {
      const today = new Date().toISOString().split('T')[0];

      // 检查今天是否已签到
      const todayRecord = await UserSigninRecord.findOne({
        where: {
          userId,
          signinDate: today
        }
      });

      if (todayRecord) {
        throw new Error('今天已经签到过了');
      }

      // 获取签到状态
      const status = await this.getUserSigninStatus(userId);
      const configs = status.configs;

      // 计算连续签到天数
      let continuousDays = status.continuousDays + 1;
      
      // 获取签到配置
      let config = configs.find((c: SigninConfig) => c.day === continuousDays);
      
      // 如果超过最大配置天数，重新从第1天开始
      if (!config) {
        continuousDays = 1;
        config = configs.find((c: SigninConfig) => c.day === 1);
      }

      const rewardPoints = config?.rewardPoints || 0;

      // 创建签到记录
      const signinRecord = await UserSigninRecord.create({
        userId,
        signinDate: new Date(today),
        continuousDays,
        rewardPoints
      }, { transaction });

      // 发放积分
      if (rewardPoints > 0) {
        await this.addUserPoints(
          userId,
          rewardPoints,
          'signin',
          signinRecord.id,
          `签到第${continuousDays}天奖励`,
          transaction
        );
      }

      await transaction.commit();

      return {
        success: true,
        continuousDays,
        rewardPoints,
        extraReward: config?.extraReward,
        nextDayReward: this.getNextDayReward(continuousDays, configs)
      };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  /**
   * 添加用户积分(内部方法)
   */
  private async addUserPoints(
    userId: number,
    points: number,
    sourceType: string,
    sourceId: number,
    remark: string,
    transaction?: any
  ) {
    // 获取或创建用户积分记录
    const [userPoints] = await UserPoints.findOrCreate({
      where: { userId },
      defaults: {
        userId,
        totalPoints: 0,
        availablePoints: 0,
        frozenPoints: 0,
        usedPoints: 0
      },
      transaction
    });

    const beforePoints = userPoints.availablePoints;
    userPoints.totalPoints += points;
    userPoints.availablePoints += points;
    const afterPoints = userPoints.availablePoints;

    await userPoints.save({ transaction });

    // 记录积分日志
    await PointsLog.create({
      userId,
      changeType: 'earn',
      changeAmount: points,
      beforePoints,
      afterPoints,
      sourceType,
      sourceId,
      remark
    }, { transaction });

    return userPoints;
  }

  /**
   * 获取用户签到历史(后台管理)
   */
  async getUserSigninHistory(params: any) {
    const {
      page = 1,
      pageSize = 20,
      userId,
      startDate,
      endDate
    } = params;

    const where: any = {};
    if (userId) where.userId = userId;
    if (startDate && endDate) {
      where.signinDate = {
        [Op.between]: [startDate, endDate]
      };
    }

    const { count, rows } = await UserSigninRecord.findAndCountAll({
      where,
      order: [['signinDate', 'DESC']],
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
   * 补签(管理员功能)
   */
  async adminSupplementSignin(userId: number, date: string, rewardPoints: number) {
    const transaction = await sequelize.transaction();

    try {
      // 检查该日期是否已签到
      const existRecord = await UserSigninRecord.findOne({
        where: {
          userId,
          signinDate: date
        }
      });

      if (existRecord) {
        throw new Error('该日期已有签到记录');
      }

      // 获取前一天的记录以计算连续天数
      const previousDate = new Date(new Date(date).getTime() - 24 * 60 * 60 * 1000)
        .toISOString()
        .split('T')[0];

      const previousRecord = await UserSigninRecord.findOne({
        where: {
          userId,
          signinDate: previousDate
        }
      });

      const continuousDays = previousRecord ? previousRecord.continuousDays + 1 : 1;

      // 创建签到记录
      const signinRecord = await UserSigninRecord.create({
        userId,
        signinDate: new Date(date),
        continuousDays,
        rewardPoints
      }, { transaction });

      // 发放积分
      if (rewardPoints > 0) {
        await this.addUserPoints(
          userId,
          rewardPoints,
          'signin',
          signinRecord.id,
          `管理员补签 ${date}`,
          transaction
        );
      }

      await transaction.commit();

      return signinRecord;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  // ========== 签到配置管理(后台) ==========

  /**
   * 创建签到配置
   */
  async createSigninConfig(data: any) {
    return await SigninConfig.create(data);
  }

  /**
   * 更新签到配置
   */
  async updateSigninConfig(id: number, data: any) {
    const config = await SigninConfig.findByPk(id);
    if (!config) {
      throw new Error('签到配置不存在');
    }
    await config.update(data);
    return config;
  }

  /**
   * 删除签到配置
   */
  async deleteSigninConfig(id: number) {
    const config = await SigninConfig.findByPk(id);
    if (!config) {
      throw new Error('签到配置不存在');
    }
    await config.destroy();
    return true;
  }

  /**
   * 批量设置签到配置
   */
  async batchSetSigninConfigs(configs: any[]) {
    const transaction = await sequelize.transaction();

    try {
      // 删除所有现有配置
      await SigninConfig.destroy({
        where: {},
        transaction
      });

      // 创建新配置
      await SigninConfig.bulkCreate(configs, { transaction });

      await transaction.commit();

      return await this.getSigninConfigs();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  /**
   * 获取签到统计数据
   */
  async getSigninStatistics(params: any) {
    const { startDate, endDate } = params;

    const where: any = {};
    if (startDate && endDate) {
      where.signinDate = {
        [Op.between]: [startDate, endDate]
      };
    }

    // 总签到次数
    const totalSignins = await UserSigninRecord.count({ where });

    // 签到用户数
    const uniqueUsers = await UserSigninRecord.count({
      where,
      distinct: true,
      col: 'userId'
    });

    // 发放总积分
    const totalPoints = await UserSigninRecord.sum('rewardPoints', { where }) || 0;

    // 按日期统计
    const byDate = await UserSigninRecord.findAll({
      where,
      attributes: [
        'signinDate',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
        [sequelize.fn('SUM', sequelize.col('reward_points')), 'totalPoints']
      ],
      group: ['signinDate'],
      order: [['signinDate', 'DESC']],
      limit: 30
    });

    return {
      totalSignins,
      uniqueUsers,
      totalPoints,
      byDate
    };
  }
}

export default new SigninService();
