import { User, UserAudit } from '../models';
import { Op } from 'sequelize';

class UserAuditService {
  // 获取待审核用户列表
  async getPendingUsers(page = 1, pageSize = 10) {
    const offset = (page - 1) * pageSize;

    const { count, rows } = await User.findAndCountAll({
      where: { auditStatus: 0 }, // 待审核
      attributes: { exclude: ['password'] },
      limit: pageSize,
      offset,
      order: [['createdAt', 'ASC']] // 按注册时间升序
    });

    return {
      list: rows,
      total: count,
      page,
      pageSize
    };
  }

  // 获取所有用户（按审核状态筛选）
  async getAllUsers(page = 1, pageSize = 10, auditStatus?: number, keyword?: string) {
    const offset = (page - 1) * pageSize;
    const where: any = {};

    if (auditStatus !== undefined) {
      where.auditStatus = auditStatus;
    }

    if (keyword) {
      where[Op.or] = [
        { username: { [Op.like]: `%${keyword}%` } },
        { email: { [Op.like]: `%${keyword}%` } },
        { phone: { [Op.like]: `%${keyword}%` } }
      ];
    }

    const { count, rows } = await User.findAndCountAll({
      where,
      attributes: { exclude: ['password'] },
      include: [
        {
          model: User,
          as: 'auditor',
          attributes: ['id', 'username'],
          required: false
        }
      ],
      limit: pageSize,
      offset,
      order: [['createdAt', 'DESC']]
    });

    return {
      list: rows,
      total: count,
      page,
      pageSize
    };
  }

  // 审核用户（通过/拒绝）
  async auditUser(userId: number, auditorId: number, auditStatus: number, auditRemark?: string) {
    // 查找用户
    const user = await User.findByPk(userId);
    if (!user) {
      throw new Error('用户不存在');
    }

    if (user.auditStatus !== 0) {
      throw new Error('该用户已经被审核过了');
    }

    // 更新用户审核状态
    await user.update({
      auditStatus,
      auditRemark,
      auditTime: new Date(),
      auditorId
    });

    // 创建审核记录
    await UserAudit.create({
      userId,
      auditStatus,
      auditRemark,
      auditorId,
      auditTime: new Date()
    });

    // 如果审核通过，分配默认角色
    if (auditStatus === 1) {
      const { Role } = await import('../models');
      const defaultRole = await Role.findOne({ where: { code: 'user' } });
      if (defaultRole) {
        await (user as any).addRole(defaultRole);
      }
    }

    return {
      id: user.id,
      username: user.username,
      auditStatus: user.auditStatus,
      auditRemark: user.auditRemark,
      auditTime: user.auditTime
    };
  }

  // 批量审核
  async batchAudit(userIds: number[], auditorId: number, auditStatus: number, auditRemark?: string) {
    const users = await User.findAll({
      where: {
        id: userIds,
        auditStatus: 0 // 只审核待审核的用户
      }
    });

    if (users.length === 0) {
      throw new Error('没有找到待审核的用户');
    }

    const results = [];
    const { Role } = await import('../models');
    const defaultRole = await Role.findOne({ where: { code: 'user' } });

    for (const user of users) {
      // 更新用户审核状态
      await user.update({
        auditStatus,
        auditRemark,
        auditTime: new Date(),
        auditorId
      });

      // 创建审核记录
      await UserAudit.create({
        userId: user.id,
        auditStatus,
        auditRemark,
        auditorId,
        auditTime: new Date()
      });

      // 如果审核通过，分配默认角色
      if (auditStatus === 1 && defaultRole) {
        await (user as any).addRole(defaultRole);
      }

      results.push({
        id: user.id,
        username: user.username
      });
    }

    return {
      successCount: results.length,
      users: results
    };
  }

  // 获取用户的审核记录
  async getUserAuditRecords(userId: number) {
    const records = await UserAudit.findAll({
      where: { userId },
      include: [
        {
          model: User,
          as: 'auditor',
          attributes: ['id', 'username']
        }
      ],
      order: [['auditTime', 'DESC']]
    });

    return records;
  }

  // 获取审核统计
  async getAuditStatistics() {
    const total = await User.count();
    const pending = await User.count({ where: { auditStatus: 0 } });
    const approved = await User.count({ where: { auditStatus: 1 } });
    const rejected = await User.count({ where: { auditStatus: 2 } });

    return {
      total,
      pending,
      approved,
      rejected
    };
  }
}

export default new UserAuditService();
