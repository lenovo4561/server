import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

// 任务类型属性接口
interface TaskTypeAttributes {
  id: number;
  name: string;
  code: string;
  icon?: string;
  description?: string;
  status: number;
  sort: number;
  createdAt?: Date;
  updatedAt?: Date;
}

interface TaskTypeCreationAttributes extends Optional<TaskTypeAttributes, 'id' | 'status' | 'sort'> {}

// 任务类型模型类
class TaskType extends Model<TaskTypeAttributes, TaskTypeCreationAttributes> implements TaskTypeAttributes {
  public id!: number;
  public name!: string;
  public code!: string;
  public icon?: string;
  public description?: string;
  public status!: number;
  public sort!: number;
  
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

// 初始化模型
TaskType.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
      comment: '任务类型ID'
    },
    name: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      comment: '任务类型名称'
    },
    code: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      comment: '任务类型编码'
    },
    icon: {
      type: DataTypes.STRING(100),
      allowNull: true,
      comment: '图标'
    },
    description: {
      type: DataTypes.STRING(255),
      allowNull: true,
      comment: '描述'
    },
    status: {
      type: DataTypes.TINYINT,
      allowNull: false,
      defaultValue: 1,
      comment: '状态 0-禁用 1-启用'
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
    tableName: 'task_types',
    comment: '任务类型表'
  }
);

export default TaskType;
