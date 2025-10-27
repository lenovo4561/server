import { DataTypes, Model, Optional } from "sequelize";
import sequelize from "../config/database";

// 任务属性接口
interface TaskAttributes {
  id: number;
  appId?: number;
  taskTypeId: number;
  title: string;
  description?: string;
  i18nContent?: string;
  icon?: string;
  jumpUrl?: string;
  pageDuration?: number;
  rewardPoints: number;
  targetCount: number;
  progress: number;
  dailyLimit?: number;
  totalLimit?: number;
  isNewbie: number;
  requireLogin: number;
  priority: number;
  startTime?: Date;
  endTime?: Date;
  status: number;
  sort: number;
  extraConfig?: any;
  createdAt?: Date;
  updatedAt?: Date;
}

interface TaskCreationAttributes
  extends Optional<
    TaskAttributes,
    | "id"
    | "status"
    | "sort"
    | "rewardPoints"
    | "targetCount"
    | "progress"
    | "isNewbie"
    | "requireLogin"
    | "priority"
  > {}

// 任务模型类
class Task
  extends Model<TaskAttributes, TaskCreationAttributes>
  implements TaskAttributes
{
  public id!: number;
  public appId?: number;
  public taskTypeId!: number;
  public title!: string;
  public description?: string;
  public i18nContent?: string;
  public icon?: string;
  public jumpUrl?: string;
  public pageDuration?: number;
  public rewardPoints!: number;
  public targetCount!: number;
  public progress!: number;
  public dailyLimit?: number;
  public totalLimit?: number;
  public isNewbie!: number;
  public requireLogin!: number;
  public priority!: number;
  public startTime?: Date;
  public endTime?: Date;
  public status!: number;
  public sort!: number;
  public extraConfig?: any;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

// 初始化模型
Task.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
      comment: "任务ID",
    },
    taskTypeId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      comment: "任务类型ID",
      field: "task_type_id",
    },
    appId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
      comment: "所属应用ID(NULL表示全局任务)",
      field: "app_id",
    },
    title: {
      type: DataTypes.STRING(100),
      allowNull: false,
      comment: "任务标题",
    },
    description: {
      type: DataTypes.STRING(500),
      allowNull: true,
      comment: "任务描述",
    },
    i18nContent: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: "国际化文案 JSON格式",
      field: "i18n_content",
    },
    icon: {
      type: DataTypes.STRING(100),
      allowNull: true,
      comment: "任务图标",
    },
    jumpUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
      comment: "跳转链接",
      field: "jump_url",
    },
    pageDuration: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
      comment: "页面停留时长(秒)，用于验证用户是否完成任务",
      field: "page_duration",
    },
    rewardPoints: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      comment: "奖励积分",
      field: "reward_points",
    },
    targetCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      comment: "目标完成次数",
      field: "target_count",
    },
    progress: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      comment: "任务当前进度",
    },
    dailyLimit: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: "每日完成次数限制",
      field: "daily_limit",
    },
    totalLimit: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: "总完成次数限制",
      field: "total_limit",
    },
    isNewbie: {
      type: DataTypes.TINYINT,
      allowNull: false,
      defaultValue: 0,
      comment: "是否新手任务 0-否 1-是",
      field: "is_newbie",
    },
    requireLogin: {
      type: DataTypes.TINYINT,
      allowNull: false,
      defaultValue: 0,
      comment: "是否需要登录 0-否 1-是",
      field: "require_login",
    },
    priority: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      comment: "优先级",
    },
    startTime: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: "开始时间",
      field: "start_time",
    },
    endTime: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: "结束时间",
      field: "end_time",
    },
    status: {
      type: DataTypes.TINYINT,
      allowNull: false,
      defaultValue: 1,
      comment: "状态 0-下架 1-上架",
    },
    sort: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      comment: "排序",
    },
    extraConfig: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: "额外配置",
      field: "extra_config",
    },
  },
  {
    sequelize,
    tableName: "tasks",
    comment: "任务表",
  }
);

export default Task;
