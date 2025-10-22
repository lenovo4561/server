import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

// 用户积分属性接口
interface UserPointsAttributes {
  id: number;
  userId: number;
  totalPoints: number;
  availablePoints: number;
  frozenPoints: number;
  usedPoints: number;
  createdAt?: Date;
  updatedAt?: Date;
}

interface UserPointsCreationAttributes extends Optional<UserPointsAttributes, 'id' | 'totalPoints' | 'availablePoints' | 'frozenPoints' | 'usedPoints'> {}

// 用户积分模型类
class UserPoints extends Model<UserPointsAttributes, UserPointsCreationAttributes> implements UserPointsAttributes {
  public id!: number;
  public userId!: number;
  public totalPoints!: number;
  public availablePoints!: number;
  public frozenPoints!: number;
  public usedPoints!: number;
  
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

// 初始化模型
UserPoints.init(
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
      unique: true,
      comment: '用户ID',
      field: 'user_id'
    },
    totalPoints: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      comment: '总积分',
      field: 'total_points'
    },
    availablePoints: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      comment: '可用积分',
      field: 'available_points'
    },
    frozenPoints: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      comment: '冻结积分',
      field: 'frozen_points'
    },
    usedPoints: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      comment: '已使用积分',
      field: 'used_points'
    }
  },
  {
    sequelize,
    tableName: 'user_points',
    comment: '用户积分表'
  }
);

export default UserPoints;
