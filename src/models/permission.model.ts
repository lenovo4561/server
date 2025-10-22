import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

// 权限属性接口
interface PermissionAttributes {
  id: number;
  name: string;
  code: string;
  type: string; // menu-菜单 button-按钮 api-接口
  parentId?: number;
  path?: string;
  method?: string;
  icon?: string;
  sort: number;
  status: number;
  createdAt?: Date;
  updatedAt?: Date;
}

interface PermissionCreationAttributes extends Optional<PermissionAttributes, 'id' | 'status' | 'sort'> {}

class Permission extends Model<PermissionAttributes, PermissionCreationAttributes> implements PermissionAttributes {
  public id!: number;
  public name!: string;
  public code!: string;
  public type!: string;
  public parentId?: number;
  public path?: string;
  public method?: string;
  public icon?: string;
  public sort!: number;
  public status!: number;
  
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Permission.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
      comment: '权限ID'
    },
    name: {
      type: DataTypes.STRING(50),
      allowNull: false,
      comment: '权限名称'
    },
    code: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      comment: '权限编码'
    },
    type: {
      type: DataTypes.STRING(20),
      allowNull: false,
      comment: '权限类型 menu-菜单 button-按钮 api-接口'
    },
    parentId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
      comment: '父级权限ID'
    },
    path: {
      type: DataTypes.STRING(255),
      allowNull: true,
      comment: '路径/接口地址'
    },
    method: {
      type: DataTypes.STRING(10),
      allowNull: true,
      comment: 'HTTP方法'
    },
    icon: {
      type: DataTypes.STRING(50),
      allowNull: true,
      comment: '图标'
    },
    sort: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      comment: '排序'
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
    tableName: 'permissions',
    comment: '权限表'
  }
);

export default Permission;
