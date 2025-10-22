import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

// 积分墙-场景关系属性接口
export interface OfferwallSceneRelationAttributes {
  id: number;
  offerwallConfigId: number;
  sceneId: number;
  displayCount: number;
  displayStrategy: 'priority' | 'random' | 'rotation';
  autoRefresh: number;
  refreshInterval?: number;
  sort: number;
  status: number;
  validFrom?: Date;
  validTo?: Date;
  extraConfig?: object;
  createdAt?: Date;
  updatedAt?: Date;
}

// 创建时的可选属性
export interface OfferwallSceneRelationCreationAttributes extends Optional<OfferwallSceneRelationAttributes,
  'id' | 'refreshInterval' | 'validFrom' | 'validTo' | 'extraConfig' | 'createdAt' | 'updatedAt'> {}

// 模型类
class OfferwallSceneRelation extends Model<OfferwallSceneRelationAttributes, OfferwallSceneRelationCreationAttributes> 
  implements OfferwallSceneRelationAttributes {
  public id!: number;
  public offerwallConfigId!: number;
  public sceneId!: number;
  public displayCount!: number;
  public displayStrategy!: 'priority' | 'random' | 'rotation';
  public autoRefresh!: number;
  public refreshInterval?: number;
  public sort!: number;
  public status!: number;
  public validFrom?: Date;
  public validTo?: Date;
  public extraConfig?: object;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

// 初始化模型
OfferwallSceneRelation.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
      comment: '关系ID'
    },
    offerwallConfigId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: 'offerwall_config_id',
      comment: '积分墙配置ID'
    },
    sceneId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: 'scene_id',
      comment: '场景ID'
    },
    displayCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 10,
      field: 'display_count',
      comment: '该场景显示任务数量'
    },
    displayStrategy: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'priority',
      field: 'display_strategy',
      comment: '展示策略:priority-优先级 random-随机 rotation-轮播'
    },
    autoRefresh: {
      type: DataTypes.TINYINT,
      allowNull: false,
      defaultValue: 0,
      field: 'auto_refresh',
      comment: '自动刷新:0-否 1-是'
    },
    refreshInterval: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'refresh_interval',
      comment: '刷新间隔(秒)'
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
      comment: '状态:0-禁用 1-启用'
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
    tableName: 'offerwall_scene_relations',
    timestamps: true,
    underscored: true,
    comment: '积分墙-场景关系表'
  }
);

export default OfferwallSceneRelation;
