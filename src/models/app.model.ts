import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

// App属性接口
export interface AppAttributes {
  id: number;
  name: string;
  package_name: string;
  platform: 'android' | 'ios' | 'web';
  icon_url?: string;
  callback_url?: string;
  app_key: string;
  app_secret: string;
  client_id: number;
  status: number;
  
  // 积分墙配置
  enable_whitelist: number;
  ip_whitelist?: string;
  enable_statistics: number;
  default_language: string;
  default_region: string;
  
  // 其他配置
  extra_config?: any;
  remark?: string;
  
  created_at?: Date;
  updated_at?: Date;
}

// 创建时的可选属性
export interface AppCreationAttributes extends Optional<AppAttributes, 'id' | 'icon_url' | 'status' | 'enable_whitelist' | 'ip_whitelist' | 'enable_statistics' | 'default_language' | 'default_region' | 'extra_config' | 'remark' | 'created_at' | 'updated_at'> {}

// App模型类
class App extends Model<AppAttributes, AppCreationAttributes> implements AppAttributes {
  public id!: number;
  public name!: string;
  public package_name!: string;
  public platform!: 'android' | 'ios' | 'web';
  public icon_url?: string;
  public callback_url?: string;
  public app_key!: string;
  public app_secret!: string;
  public client_id!: number;
  public status!: number;
  
  public enable_whitelist!: number;
  public ip_whitelist?: string;
  public enable_statistics!: number;
  public default_language!: string;
  public default_region!: string;
  
  public extra_config?: any;
  public remark?: string;
  
  public readonly created_at?: Date;
  public readonly updated_at?: Date;
}

// 初始化模型
App.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
      comment: '应用ID'
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      comment: '应用名称'
    },
    package_name: {
      type: DataTypes.STRING(200),
      allowNull: false,
      comment: '包名(Android:com.xxx iOS:bundleId)'
    },
    platform: {
      type: DataTypes.STRING(20),
      allowNull: false,
      comment: '平台:android|ios|web'
    },
    icon_url: {
      type: DataTypes.STRING(500),
      allowNull: true,
      comment: '应用图标URL'
    },
    callback_url: {
      type: DataTypes.STRING(500),
      allowNull: true,
      comment: '回调地址，用于任务完成后通知应用'
    },
    app_key: {
      type: DataTypes.STRING(64),
      allowNull: false,
      unique: true,
      comment: 'APP密钥(用于API认证)'
    },
    app_secret: {
      type: DataTypes.STRING(128),
      allowNull: false,
      comment: 'APP秘钥'
    },
    client_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      comment: '所属客户ID',
      references: {
        model: 'users',
        key: 'id'
      }
    },
    status: {
      type: DataTypes.TINYINT,
      allowNull: false,
      defaultValue: 1,
      comment: '状态:0-禁用 1-启用'
    },
    enable_whitelist: {
      type: DataTypes.TINYINT,
      allowNull: false,
      defaultValue: 0,
      comment: '是否启用白名单'
    },
    ip_whitelist: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'IP白名单(逗号分隔)'
    },
    enable_statistics: {
      type: DataTypes.TINYINT,
      allowNull: false,
      defaultValue: 1,
      comment: '是否启用统计'
    },
    default_language: {
      type: DataTypes.STRING(10),
      allowNull: true,
      defaultValue: 'zh_CN',
      comment: '默认语言'
    },
    default_region: {
      type: DataTypes.STRING(10),
      allowNull: true,
      defaultValue: 'CN',
      comment: '默认地区'
    },
    extra_config: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: '额外配置(JSON格式)'
    },
    remark: {
      type: DataTypes.STRING(500),
      allowNull: true,
      comment: '备注'
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      comment: '创建时间'
    },
    updated_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      comment: '更新时间'
    }
  },
  {
    sequelize,
    tableName: 'apps',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      {
        name: 'idx_client_id',
        fields: ['client_id']
      },
      {
        name: 'idx_platform',
        fields: ['platform']
      },
      {
        name: 'idx_app_key',
        fields: ['app_key']
      },
      {
        name: 'idx_status',
        fields: ['status']
      }
    ]
  }
);

export default App;
