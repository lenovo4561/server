import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

// 用户任务记录属性接口
interface UserTaskRecordAttributes {
  id: number;
  userId: number;
  taskId: number;
  progress: number;
  targetCount: number;
  status: number;
  rewardPoints: number;
  completedAt?: Date;
  date: Date;
  extraData?: any;
  createdAt?: Date;
  updatedAt?: Date;
}

interface UserTaskRecordCreationAttributes extends Optional<UserTaskRecordAttributes, 'id' | 'progress' | 'status' | 'rewardPoints'> {}

// 用户任务记录模型类
class UserTaskRecord extends Model<UserTaskRecordAttributes, UserTaskRecordCreationAttributes> implements UserTaskRecordAttributes {
  public id!: number;
  public userId!: number;
  public taskId!: number;
  public progress!: number;
  public targetCount!: number;
  public status!: number;
  public rewardPoints!: number;
  public completedAt?: Date;
  public date!: Date;
  public extraData?: any;
  
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

// 初始化模型
UserTaskRecord.init(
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
    taskId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      comment: '任务ID',
      field: 'task_id'
    },
    progress: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      comment: '当前进度'
    },
    targetCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      comment: '目标次数',
      field: 'target_count'
    },
    status: {
      type: DataTypes.TINYINT,
      allowNull: false,
      defaultValue: 0,
      comment: '状态 0-进行中 1-已完成'
    },
    rewardPoints: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      comment: '获得积分',
      field: 'reward_points'
    },
    completedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: '完成时间',
      field: 'completed_at'
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      comment: '任务日期'
    },
    extraData: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: '额外数据',
      field: 'extra_data'
    }
  },
  {
    sequelize,
    tableName: 'user_task_records',
    comment: '用户任务完成记录表'
  }
);

export default UserTaskRecord;
