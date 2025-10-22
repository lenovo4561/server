import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

// 用户广告观看记录属性接口
interface UserAdRecordAttributes {
  id: number;
  userId: number;
  adConfigId: number;
  taskId?: number;
  watchDuration: number;
  rewardPoints: number;
  status: number;
  date: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

interface UserAdRecordCreationAttributes extends Optional<UserAdRecordAttributes, 'id' | 'watchDuration' | 'rewardPoints' | 'status'> {}

// 用户广告观看记录模型类
class UserAdRecord extends Model<UserAdRecordAttributes, UserAdRecordCreationAttributes> implements UserAdRecordAttributes {
  public id!: number;
  public userId!: number;
  public adConfigId!: number;
  public taskId?: number;
  public watchDuration!: number;
  public rewardPoints!: number;
  public status!: number;
  public date!: Date;
  
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

// 初始化模型
UserAdRecord.init(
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
    adConfigId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      comment: '广告配置ID',
      field: 'ad_config_id'
    },
    taskId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
      comment: '关联任务ID',
      field: 'task_id'
    },
    watchDuration: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      comment: '观看时长(秒)',
      field: 'watch_duration'
    },
    rewardPoints: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      comment: '获得积分',
      field: 'reward_points'
    },
    status: {
      type: DataTypes.TINYINT,
      allowNull: false,
      defaultValue: 1,
      comment: '状态 0-未完成 1-已完成'
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      comment: '观看日期'
    }
  },
  {
    sequelize,
    tableName: 'user_ad_records',
    comment: '用户广告观看记录表'
  }
);

export default UserAdRecord;
