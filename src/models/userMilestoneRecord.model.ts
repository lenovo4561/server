import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

// 用户里程碑记录属性接口
interface UserMilestoneRecordAttributes {
  id: number;
  userTaskRecordId: number;
  milestoneId: number;
  userId: number;
  taskId: number;
  status: number;
  rewardPoints: number;
  completedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

interface UserMilestoneRecordCreationAttributes extends Optional<UserMilestoneRecordAttributes, 'id' | 'status' | 'rewardPoints'> {}

// 用户里程碑记录模型类
class UserMilestoneRecord extends Model<UserMilestoneRecordAttributes, UserMilestoneRecordCreationAttributes> implements UserMilestoneRecordAttributes {
  public id!: number;
  public userTaskRecordId!: number;
  public milestoneId!: number;
  public userId!: number;
  public taskId!: number;
  public status!: number;
  public rewardPoints!: number;
  public completedAt?: Date;
  
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

// 初始化模型
UserMilestoneRecord.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
      comment: '记录ID'
    },
    userTaskRecordId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      comment: '用户任务记录ID',
      field: 'user_task_record_id'
    },
    milestoneId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      comment: '里程碑ID',
      field: 'milestone_id'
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
    status: {
      type: DataTypes.TINYINT,
      allowNull: false,
      defaultValue: 0,
      comment: '状态 0-未完成 1-已完成'
    },
    rewardPoints: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      comment: '奖励积分',
      field: 'reward_points'
    },
    completedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: '完成时间',
      field: 'completed_at'
    }
  },
  {
    sequelize,
    tableName: 'user_milestone_records',
    comment: '用户任务里程碑记录表'
  }
);

export default UserMilestoneRecord;
