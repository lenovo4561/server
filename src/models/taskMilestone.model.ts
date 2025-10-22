import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

// 任务里程碑属性接口
interface TaskMilestoneAttributes {
  id: number;
  taskId: number;
  progressValue: number;
  rewardPoints: number;
  description?: string;
  sort: number;
  createdAt?: Date;
  updatedAt?: Date;
}

interface TaskMilestoneCreationAttributes extends Optional<TaskMilestoneAttributes, 'id' | 'rewardPoints' | 'sort'> {}

// 任务里程碑模型类
class TaskMilestone extends Model<TaskMilestoneAttributes, TaskMilestoneCreationAttributes> implements TaskMilestoneAttributes {
  public id!: number;
  public taskId!: number;
  public progressValue!: number;
  public rewardPoints!: number;
  public description?: string;
  public sort!: number;
  
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

// 初始化模型
TaskMilestone.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
      comment: '里程碑ID'
    },
    taskId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      comment: '任务ID',
      field: 'task_id'
    },
    progressValue: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: '进度值',
      field: 'progress_value'
    },
    rewardPoints: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      comment: '奖励积分',
      field: 'reward_points'
    },
    description: {
      type: DataTypes.STRING(255),
      allowNull: true,
      comment: '描述'
    },
    sort: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      comment: '排序'
    }
  },
  {
    sequelize,
    tableName: 'task_milestones',
    comment: '任务进度里程碑表'
  }
);

export default TaskMilestone;
