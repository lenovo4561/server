import { AdConfig, UserAdRecord, UserPoints, PointsLog } from '../models';
import { Op } from 'sequelize';
import sequelize from '../config/database';

class AdService {
  /**
   * 获取广告配置列表(后台)
   */
  async getAdConfigs(params: any) {
    const {
      page = 1,
      pageSize = 10,
      platform,
      adType,
      status
    } = params;

    const where: any = {};
    if (platform) where.platform = platform;
    if (adType) where.adType = adType;
    if (status !== undefined) where.status = status;

    const { count, rows } = await AdConfig.findAndCountAll({
      where,
      order: [
        ['priority', 'DESC'],
        ['id', 'DESC']
      ],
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
   * 获取广告配置详情
   */
  async getAdConfigById(id: number) {
    const adConfig = await AdConfig.findByPk(id);
    if (!adConfig) {
      throw new Error('广告配置不存在');
    }
    return adConfig;
  }

  /**
   * 创建广告配置
   */
  async createAdConfig(data: any) {
    return await AdConfig.create(data);
  }

  /**
   * 更新广告配置
   */
  async updateAdConfig(id: number, data: any) {
    const adConfig = await AdConfig.findByPk(id);
    if (!adConfig) {
      throw new Error('广告配置不存在');
    }
    await adConfig.update(data);
    return adConfig;
  }

  /**
   * 删除广告配置
   */
  async deleteAdConfig(id: number) {
    const adConfig = await AdConfig.findByPk(id);
    if (!adConfig) {
      throw new Error('广告配置不存在');
    }
    await adConfig.destroy();
    return true;
  }

  /**
   * 获取可用广告(客户端)
   */
  async getAvailableAds(userId: number, adType?: string) {
    const where: any = { status: 1 };
    if (adType) where.adType = adType;

    const ads = await AdConfig.findAll({
      where,
      order: [['priority', 'DESC']]
    });

    // 检查用户今日观看次数
    const today = new Date().toISOString().split('T')[0];
    const todayRecords = await UserAdRecord.findAll({
      where: {
        userId,
        date: new Date(today),
        status: 1
      },
      attributes: ['adConfigId', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
      group: ['adConfigId']
    });

    const watchCountMap = new Map(
      todayRecords.map((r: any) => [r.adConfigId, parseInt(r.getDataValue('count'))])
    );

    // 过滤掉已达到每日限制的广告
    const availableAds = ads.filter(ad => {
      if (!ad.dailyLimit) return true;
      const watchCount = watchCountMap.get(ad.id) || 0;
      return watchCount < ad.dailyLimit;
    });

    return availableAds.map(ad => ({
      ...ad.toJSON(),
      todayWatchCount: watchCountMap.get(ad.id) || 0,
      remainingCount: ad.dailyLimit ? ad.dailyLimit - (watchCountMap.get(ad.id) || 0) : null
    }));
  }

  /**
   * 记录广告观看
   */
  async recordAdWatch(userId: number, adConfigId: number, watchDuration: number, taskId?: number) {
    const transaction = await sequelize.transaction();

    try {
      const adConfig = await AdConfig.findByPk(adConfigId);
      if (!adConfig) {
        throw new Error('广告配置不存在');
      }

      if (adConfig.status !== 1) {
        throw new Error('广告已下架');
      }

      const today = new Date().toISOString().split('T')[0];

      // 检查今日观看次数
      if (adConfig.dailyLimit) {
        const todayCount = await UserAdRecord.count({
          where: {
            userId,
            adConfigId,
            date: new Date(today),
            status: 1
          }
        });

        if (todayCount >= adConfig.dailyLimit) {
          throw new Error('今日观看次数已达上限');
        }
      }

      // 创建观看记录
      const record = await UserAdRecord.create({
        userId,
        adConfigId,
        taskId,
        watchDuration,
        rewardPoints: adConfig.rewardPoints,
        status: 1,
        date: new Date(today)
      }, { transaction });

      // 发放积分
      if (adConfig.rewardPoints > 0) {
        await this.addUserPoints(
          userId,
          adConfig.rewardPoints,
          'ad',
          record.id,
          `观看广告奖励`,
          transaction
        );
      }

      await transaction.commit();

      return {
        success: true,
        rewardPoints: adConfig.rewardPoints,
        record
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
   * 获取用户广告观看记录
   */
  async getUserAdRecords(params: any) {
    const {
      page = 1,
      pageSize = 20,
      userId,
      adConfigId,
      startDate,
      endDate
    } = params;

    const where: any = {};
    if (userId) where.userId = userId;
    if (adConfigId) where.adConfigId = adConfigId;
    if (startDate && endDate) {
      where.date = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    }

    const { count, rows } = await UserAdRecord.findAndCountAll({
      where,
      include: [
        {
          model: AdConfig,
          as: 'adConfig'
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
   * 获取广告统计数据
   */
  async getAdStatistics(params: any) {
    const { startDate, endDate, adConfigId } = params;

    const where: any = { status: 1 };
    if (startDate && endDate) {
      where.date = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    }
    if (adConfigId) where.adConfigId = adConfigId;

    // 总观看次数
    const totalWatches = await UserAdRecord.count({ where });

    // 观看用户数
    const uniqueUsers = await UserAdRecord.count({
      where,
      distinct: true,
      col: 'userId'
    });

    // 发放总积分
    const totalPoints = await UserAdRecord.sum('rewardPoints', { where }) || 0;

    // 总观看时长
    const totalDuration = await UserAdRecord.sum('watchDuration', { where }) || 0;

    // 按广告配置统计
    const byAdConfig = await UserAdRecord.findAll({
      where,
      attributes: [
        'adConfigId',
        [sequelize.fn('COUNT', sequelize.col('UserAdRecord.id')), 'count'],
        [sequelize.fn('SUM', sequelize.col('reward_points')), 'totalPoints'],
        [sequelize.fn('SUM', sequelize.col('watch_duration')), 'totalDuration']
      ],
      include: [
        {
          model: AdConfig,
          as: 'adConfig',
          attributes: ['id', 'name', 'platform', 'adType']
        }
      ],
      group: ['adConfigId'],
      order: [[sequelize.fn('COUNT', sequelize.col('UserAdRecord.id')), 'DESC']]
    });

    return {
      totalWatches,
      uniqueUsers,
      totalPoints,
      totalDuration: Math.floor(totalDuration / 60), // 转换为分钟
      byAdConfig
    };
  }
}

export default new AdService();
