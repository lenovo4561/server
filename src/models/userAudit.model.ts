import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

// 用户审核记录属性接口
interface UserAuditAttributes {
  id: number;
  userId: number;
  auditStatus: number; // 审核状态 1-通过 2-拒绝
  auditRemark?: string;
  auditorId: number;
  auditTime: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

interface UserAuditCreationAttributes extends Optional<UserAuditAttributes, 'id'> {}

class UserAudit extends Model<UserAuditAttributes, UserAuditCreationAttributes> implements UserAuditAttributes {
  public id!: number;
  public userId!: number;
  public auditStatus!: number;
  public auditRemark?: string;
  public auditorId!: number;
  public auditTime!: Date;
  
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

UserAudit.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
      comment: '审核记录ID'
    },
    userId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      comment: '用户ID'
    },
    auditStatus: {
      type: DataTypes.TINYINT,
      allowNull: false,
      comment: '审核状态 1-通过 2-拒绝'
    },
    auditRemark: {
      type: DataTypes.STRING(255),
      allowNull: true,
      comment: '审核备注'
    },
    auditorId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      comment: '审核人ID'
    },
    auditTime: {
      type: DataTypes.DATE,
      allowNull: false,
      comment: '审核时间'
    }
  },
  {
    sequelize,
    tableName: 'user_audits',
    comment: '用户审核记录表'
  }
);

export default UserAudit;
