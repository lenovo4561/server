import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

// 签到配置属性接口
interface SigninConfigAttributes {
  id: number;
  appId?: number;
  day: number;
  rewardPoints: number;
  extraReward?: any;
  status: number;
  createdAt?: Date;
  updatedAt?: Date;
}

interface SigninConfigCreationAttributes extends Optional<SigninConfigAttributes, 'id' | 'rewardPoints' | 'status'> {}

// 签到配置模型类
class SigninConfig extends Model<SigninConfigAttributes, SigninConfigCreationAttributes> implements SigninConfigAttributes {
  public id!: number;
  public appId?: number;
  public day!: number;
  public rewardPoints!: number;
  public extraReward?: any;
  public status!: number;
  
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

// 初始化模型
SigninConfig.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
      comment: '配置ID'
    },
    appId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
      comment: '所属应用ID(NULL表示全局配置)',
      field: 'app_id'
    },
    day: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
      comment: '连续签到天数'
    },
    rewardPoints: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      comment: '奖励积分',
      field: 'reward_points'
    },
    extraReward: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: '额外奖励',
      field: 'extra_reward'
    },
    status: {
      type: DataTypes.TINYINT,
      allowNull: false,
      defaultValue: 1,
      comment: '状态 0-禁用 1-启用'
    }
  },
  {
    sequelize,
    tableName: 'signin_configs',
    comment: '签到配置表'
  }
);

export default SigninConfig;
