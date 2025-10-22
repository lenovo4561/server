import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

// 用户属性接口
interface UserAttributes {
  id: number;
  username: string;
  password: string;
  email?: string;
  phone?: string;
  avatar?: string;
  status: number; // 0-禁用 1-启用
  auditStatus: number; // 审核状态 0-待审核 1-审核通过 2-审核拒绝
  auditRemark?: string; // 审核备注
  auditTime?: Date; // 审核时间
  auditorId?: number; // 审核人ID
  createdAt?: Date;
  updatedAt?: Date;
}

// 创建用户时的可选属性
interface UserCreationAttributes extends Optional<UserAttributes, 'id' | 'status' | 'auditStatus'> {}

// 用户模型类
class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
  public id!: number;
  public username!: string;
  public password!: string;
  public email?: string;
  public phone?: string;
  public avatar?: string;
  public status!: number;
  public auditStatus!: number;
  public auditRemark?: string;
  public auditTime?: Date;
  public auditorId?: number;
  
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

// 初始化模型
User.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
      comment: '用户ID'
    },
    username: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      comment: '用户名'
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
      comment: '密码'
    },
    email: {
      type: DataTypes.STRING(100),
      allowNull: true,
      comment: '邮箱'
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: true,
      comment: '手机号'
    },
    avatar: {
      type: DataTypes.STRING(255),
      allowNull: true,
      comment: '头像'
    },
    status: {
      type: DataTypes.TINYINT,
      allowNull: false,
      defaultValue: 1,
      comment: '状态 0-禁用 1-启用'
    },
    auditStatus: {
      type: DataTypes.TINYINT,
      allowNull: false,
      defaultValue: 0,
      comment: '审核状态 0-待审核 1-审核通过 2-审核拒绝'
    },
    auditRemark: {
      type: DataTypes.STRING(255),
      allowNull: true,
      comment: '审核备注'
    },
    auditTime: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: '审核时间'
    },
    auditorId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
      comment: '审核人ID'
    }
  },
  {
    sequelize,
    tableName: 'users',
    comment: '用户表'
  }
);

export default User;
