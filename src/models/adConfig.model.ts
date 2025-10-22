import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

// 广告配置属性接口
interface AdConfigAttributes {
  id: number;
  appId?: number;
  name: string;
  platform: string;
  adType: string;
  adUnitId?: string;
  rewardPoints: number;
  dailyLimit?: number;
  priority: number;
  status: number;
  extraConfig?: any;
  createdAt?: Date;
  updatedAt?: Date;
}

interface AdConfigCreationAttributes extends Optional<AdConfigAttributes, 'id' | 'rewardPoints' | 'priority' | 'status'> {}

// 广告配置模型类
class AdConfig extends Model<AdConfigAttributes, AdConfigCreationAttributes> implements AdConfigAttributes {
  public id!: number;
  public appId?: number;
  public name!: string;
  public platform!: string;
  public adType!: string;
  public adUnitId?: string;
  public rewardPoints!: number;
  public dailyLimit?: number;
  public priority!: number;
  public status!: number;
  public extraConfig?: any;
  
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

// 初始化模型
AdConfig.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
      comment: '广告ID'
    },
    appId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
      comment: '所属应用ID(NULL表示全局广告)',
      field: 'app_id'
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      comment: '广告名称'
    },
    platform: {
      type: DataTypes.STRING(50),
      allowNull: false,
      comment: '广告平台'
    },
    adType: {
      type: DataTypes.STRING(50),
      allowNull: false,
      comment: '广告类型 video-视频 banner-横幅 interstitial-插屏 reward-激励',
      field: 'ad_type'
    },
    adUnitId: {
      type: DataTypes.STRING(255),
      allowNull: true,
      comment: '广告单元ID',
      field: 'ad_unit_id'
    },
    rewardPoints: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      comment: '观看奖励积分',
      field: 'reward_points'
    },
    dailyLimit: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: '每日观看次数限制',
      field: 'daily_limit'
    },
    priority: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      comment: '优先级'
    },
    status: {
      type: DataTypes.TINYINT,
      allowNull: false,
      defaultValue: 1,
      comment: '状态 0-禁用 1-启用'
    },
    extraConfig: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: '额外配置',
      field: 'extra_config'
    }
  },
  {
    sequelize,
    tableName: 'ad_configs',
    comment: '广告配置表'
  }
);

export default AdConfig;
