import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

// 用户签到记录属性接口
interface UserSigninRecordAttributes {
  id: number;
  userId: number;
  signinDate: Date;
  continuousDays: number;
  rewardPoints: number;
  createdAt?: Date;
  updatedAt?: Date;
}

interface UserSigninRecordCreationAttributes extends Optional<UserSigninRecordAttributes, 'id' | 'continuousDays' | 'rewardPoints'> {}

// 用户签到记录模型类
class UserSigninRecord extends Model<UserSigninRecordAttributes, UserSigninRecordCreationAttributes> implements UserSigninRecordAttributes {
  public id!: number;
  public userId!: number;
  public signinDate!: Date;
  public continuousDays!: number;
  public rewardPoints!: number;
  
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

// 初始化模型
UserSigninRecord.init(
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
    signinDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      comment: '签到日期',
      field: 'signin_date'
    },
    continuousDays: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      comment: '连续签到天数',
      field: 'continuous_days'
    },
    rewardPoints: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      comment: '获得积分',
      field: 'reward_points'
    }
  },
  {
    sequelize,
    tableName: 'user_signin_records',
    comment: '用户签到记录表',
    indexes: [
      {
        unique: true,
        fields: ['user_id', 'signin_date']
      }
    ]
  }
);

export default UserSigninRecord;
