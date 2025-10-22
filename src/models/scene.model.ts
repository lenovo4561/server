import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

// 场景属性接口
export interface SceneAttributes {
  id: number;
  appId: number;
  code: string;
  name: string;
  description?: string;
  icon?: string;
  triggerCondition?: object;
  triggerFrequency: 'always' | 'once' | 'daily';
  displayType: 'popup' | 'embedded' | 'fullscreen';
  autoCloseDelay?: number;
  priority: number;
  status: number;
  sort: number;
  validFrom?: Date;
  validTo?: Date;
  extraConfig?: object;
  remark?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

// 创建场景时的可选属性
export interface SceneCreationAttributes extends Optional<SceneAttributes, 
  'id' | 'description' | 'icon' | 'triggerCondition' | 'autoCloseDelay' | 
  'validFrom' | 'validTo' | 'extraConfig' | 'remark' | 'createdAt' | 'updatedAt'> {}

// Scene模型类
class Scene extends Model<SceneAttributes, SceneCreationAttributes> implements SceneAttributes {
  public id!: number;
  public appId!: number;
  public code!: string;
  public name!: string;
  public description?: string;
  public icon?: string;
  public triggerCondition?: object;
  public triggerFrequency!: 'always' | 'once' | 'daily';
  public displayType!: 'popup' | 'embedded' | 'fullscreen';
  public autoCloseDelay?: number;
  public priority!: number;
  public status!: number;
  public sort!: number;
  public validFrom?: Date;
  public validTo?: Date;
  public extraConfig?: object;
  public remark?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

// 初始化Scene模型
Scene.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
      comment: '场景ID'
    },
    appId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: 'app_id',
      comment: '所属应用ID'
    },
    code: {
      type: DataTypes.STRING(50),
      allowNull: false,
      comment: '场景编码:app_launch|main_menu|after_level|store|settings|custom'
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      comment: '场景名称'
    },
    description: {
      type: DataTypes.STRING(255),
      allowNull: true,
      comment: '场景描述'
    },
    icon: {
      type: DataTypes.STRING(100),
      allowNull: true,
      comment: '场景图标'
    },
    triggerCondition: {
      type: DataTypes.JSON,
      allowNull: true,
      field: 'trigger_condition',
      comment: '触发条件(JSON格式)'
    },
    triggerFrequency: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'always',
      field: 'trigger_frequency',
      comment: '触发频率:always-每次 once-仅一次 daily-每日一次'
    },
    displayType: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'popup',
      field: 'display_type',
      comment: '展示类型:popup-弹窗 embedded-嵌入 fullscreen-全屏'
    },
    autoCloseDelay: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'auto_close_delay',
      comment: '自动关闭延迟(秒,NULL表示不自动关闭)'
    },
    priority: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      comment: '优先级(数字越大优先级越高)'
    },
    status: {
      type: DataTypes.TINYINT,
      allowNull: false,
      defaultValue: 1,
      comment: '状态:0-禁用 1-启用'
    },
    sort: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      comment: '排序'
    },
    validFrom: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'valid_from',
      comment: '生效开始时间'
    },
    validTo: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'valid_to',
      comment: '生效结束时间'
    },
    extraConfig: {
      type: DataTypes.JSON,
      allowNull: true,
      field: 'extra_config',
      comment: '额外配置(JSON格式)'
    },
    remark: {
      type: DataTypes.STRING(500),
      allowNull: true,
      comment: '备注'
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: 'created_at',
      comment: '创建时间'
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: 'updated_at',
      comment: '更新时间'
    }
  },
  {
    sequelize,
    tableName: 'scenes',
    timestamps: true,
    underscored: true,
    comment: '场景定义表'
  }
);

export default Scene;
