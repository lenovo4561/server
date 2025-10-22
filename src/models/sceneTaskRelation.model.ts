import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

// 场景-任务关系属性接口
export interface SceneTaskRelationAttributes {
  id: number;
  sceneId: number;
  taskId: number;
  priority: number;
  weight: number;
  position?: number;
  displayCondition?: object;
  maxDisplayTimes?: number;
  status: number;
  validFrom?: Date;
  validTo?: Date;
  extraConfig?: object;
  remark?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

// 创建时的可选属性
export interface SceneTaskRelationCreationAttributes extends Optional<SceneTaskRelationAttributes,
  'id' | 'position' | 'displayCondition' | 'maxDisplayTimes' | 'validFrom' | 'validTo' | 
  'extraConfig' | 'remark' | 'createdAt' | 'updatedAt'> {}

// 模型类
class SceneTaskRelation extends Model<SceneTaskRelationAttributes, SceneTaskRelationCreationAttributes> 
  implements SceneTaskRelationAttributes {
  public id!: number;
  public sceneId!: number;
  public taskId!: number;
  public priority!: number;
  public weight!: number;
  public position?: number;
  public displayCondition?: object;
  public maxDisplayTimes?: number;
  public status!: number;
  public validFrom?: Date;
  public validTo?: Date;
  public extraConfig?: object;
  public remark?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

// 初始化模型
SceneTaskRelation.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
      comment: '关系ID'
    },
    sceneId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: 'scene_id',
      comment: '场景ID'
    },
    taskId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: 'task_id',
      comment: '任务ID'
    },
    priority: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      comment: '优先级(数字越大越靠前)'
    },
    weight: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      comment: '权重(用于随机展示算法,1-100)'
    },
    position: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: '固定位置(1-N,NULL表示自动排序)'
    },
    displayCondition: {
      type: DataTypes.JSON,
      allowNull: true,
      field: 'display_condition',
      comment: '展示条件(JSON格式)'
    },
    maxDisplayTimes: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'max_display_times',
      comment: '最大展示次数(NULL表示不限制)'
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
    remark: {
      type: DataTypes.STRING(255),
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
    tableName: 'scene_task_relations',
    timestamps: true,
    underscored: true,
    comment: '场景-任务关系表'
  }
);

export default SceneTaskRelation;
