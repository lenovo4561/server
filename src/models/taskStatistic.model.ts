import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

// 任务统计属性接口
interface TaskStatisticAttributes {
  id: number;
  taskId: number;
  date: Date;
  startCount: number;
  completeCount: number;
  totalPoints: number;
  uniqueUsers: number;
  createdAt?: Date;
  updatedAt?: Date;
}

interface TaskStatisticCreationAttributes extends Optional<TaskStatisticAttributes, 'id' | 'startCount' | 'completeCount' | 'totalPoints' | 'uniqueUsers'> {}

// 任务统计模型类
class TaskStatistic extends Model<TaskStatisticAttributes, TaskStatisticCreationAttributes> implements TaskStatisticAttributes {
  public id!: number;
  public taskId!: number;
  public date!: Date;
  public startCount!: number;
  public completeCount!: number;
  public totalPoints!: number;
  public uniqueUsers!: number;
  
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

// 初始化模型
TaskStatistic.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
      comment: '统计ID'
    },
    taskId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      comment: '任务ID',
      field: 'task_id'
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      comment: '统计日期'
    },
    startCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      comment: '开始次数',
      field: 'start_count'
    },
    completeCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      comment: '完成次数',
      field: 'complete_count'
    },
    totalPoints: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      comment: '发放总积分',
      field: 'total_points'
    },
    uniqueUsers: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      comment: '参与用户数',
      field: 'unique_users'
    }
  },
  {
    sequelize,
    tableName: 'task_statistics',
    comment: '任务统计表',
    indexes: [
      {
        unique: true,
        fields: ['task_id', 'date']
      }
    ]
  }
);

export default TaskStatistic;
