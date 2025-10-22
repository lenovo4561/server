import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

// 积分变动记录属性接口
interface PointsLogAttributes {
  id: number;
  userId: number;
  changeType: string;
  changeAmount: number;
  beforePoints: number;
  afterPoints: number;
  sourceType: string;
  sourceId?: number;
  remark?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface PointsLogCreationAttributes extends Optional<PointsLogAttributes, 'id'> {}

// 积分变动记录模型类
class PointsLog extends Model<PointsLogAttributes, PointsLogCreationAttributes> implements PointsLogAttributes {
  public id!: number;
  public userId!: number;
  public changeType!: string;
  public changeAmount!: number;
  public beforePoints!: number;
  public afterPoints!: number;
  public sourceType!: string;
  public sourceId?: number;
  public remark?: string;
  
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

// 初始化模型
PointsLog.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
      comment: '记录ID'
    },
    userId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      comment: '用户ID',
      field: 'user_id'
    },
    changeType: {
      type: DataTypes.STRING(20),
      allowNull: false,
      comment: '变动类型 earn-获得 use-使用 freeze-冻结 unfreeze-解冻',
      field: 'change_type'
    },
    changeAmount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: '变动金额',
      field: 'change_amount'
    },
    beforePoints: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: '变动前积分',
      field: 'before_points'
    },
    afterPoints: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: '变动后积分',
      field: 'after_points'
    },
    sourceType: {
      type: DataTypes.STRING(50),
      allowNull: false,
      comment: '来源类型 task-任务 signin-签到 ad-广告 exchange-兑换 admin-管理员操作',
      field: 'source_type'
    },
    sourceId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
      comment: '来源ID',
      field: 'source_id'
    },
    remark: {
      type: DataTypes.STRING(255),
      allowNull: true,
      comment: '备注说明'
    }
  },
  {
    sequelize,
    tableName: 'points_logs',
    comment: '积分变动记录表'
  }
);

export default PointsLog;
