import { DataTypes, Model } from "sequelize";
import sequelize from "../config/database";

class AdRevenue extends Model {}

AdRevenue.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
      comment: "主键ID",
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      comment: "统计日期",
    },
    siteName: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: "site_name",
      comment: "站点名称",
    },
    countryCode: {
      type: DataTypes.STRING(10),
      allowNull: true,
      field: "country_code",
      comment: "国家代码",
    },
    countryName: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: "country_name",
      comment: "国家名称",
    },
    adUnitId1: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: "ad_unit_id_1",
      comment: "广告单元ID 1",
    },
    adUnitId2: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: "ad_unit_id_2",
      comment: "广告单元ID 2",
    },
    adUnitName1: {
      type: DataTypes.STRING(200),
      allowNull: true,
      field: "ad_unit_name_1",
      comment: "广告单元名称 1",
    },
    adUnitName2: {
      type: DataTypes.STRING(200),
      allowNull: true,
      field: "ad_unit_name_2",
      comment: "广告单元名称 2",
    },
    taskId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
      field: "task_id",
      comment: "关联任务ID",
    },
    sceneId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
      field: "scene_id",
      comment: "关联场景ID",
    },
    impressions: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      defaultValue: 0,
      comment: "展示量",
    },
    clicks: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      defaultValue: 0,
      comment: "点击量",
    },
    requests: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      defaultValue: 0,
      comment: "请求量",
    },
    matchRate: {
      type: DataTypes.DECIMAL(10, 4),
      allowNull: false,
      defaultValue: 0,
      field: "match_rate",
      comment: "匹配率",
    },
    ctr: {
      type: DataTypes.DECIMAL(10, 4),
      allowNull: false,
      defaultValue: 0,
      comment: "点击率",
    },
    revenue: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
      comment: "收益(美元)",
    },
    ecpm: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
      comment: "eCPM",
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: "created_at",
      comment: "创建时间",
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: "updated_at",
      comment: "更新时间",
    },
  },
  {
    sequelize,
    tableName: "ad_revenue",
    timestamps: true,
    indexes: [
      { fields: ["date"] },
      { fields: ["country_code"] },
      { fields: ["task_id"] },
      { fields: ["scene_id"] },
      { fields: ["ad_unit_id_1"] },
      { fields: ["ad_unit_id_2"] },
    ],
  }
);

export default AdRevenue;
