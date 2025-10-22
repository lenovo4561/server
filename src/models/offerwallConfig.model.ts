import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

// 积分墙配置属性接口
export interface OfferwallConfigAttributes {
  id: number;
  app_id: number;
  name: string;
  type: 'offerwall_plus' | 'popup';
  platform: 'iOS' | 'android' | 'web';
  icon_url?: string;
  status: 0 | 1 | 2; // 0-禁用 1-启用 2-锁定
  is_test: 0 | 1;

  // VC Reward 配置
  currency_type?: string;
  exchange_rate_type?: string;
  exchange_rate_value?: number;
  currency_icon?: string;
  currency_icon_name?: string;

  // 主题配置
  theme: string;

  // 标题图像
  default_image?: string;
  default_image_name?: string;
  promo_image?: string;
  promo_image_name?: string;

  // 标题信息颜色
  title_text?: string;
  title_color?: string;
  title_bg?: string;

  // 广告文本颜色
  ad_text?: string;
  ad_text_color?: string;
  ad_content?: string;
  ad_content_color?: string;

  // 广告图片颜色
  ad_bg?: string;
  ad_bg_color?: string;
  ad_inner_bg?: string;
  ad_inner_bg_color?: string;
  
  // 任务条目背景色
  task_item_bg?: string;

  // 广告按钮颜色
  ad_button_text?: string;
  ad_button_text_color?: string;
  ad_button_bg?: string;
  ad_button_color?: string;

  // VC Reward颜色
  vc_reward_text?: string;
  vc_reward_color?: string;
  vc_reward_bg?: string;

  // 底部背景色
  background?: string;
  background_color?: string;

  // 展示位置
  positions?: string[];

  // 高级设置
  auto_refresh: 0 | 1;
  display_count: number;

  // 额外配置
  extra_config?: any;
  remark?: string;

  created_at: Date;
  updated_at: Date;
}

// 创建时的可选属性
interface OfferwallConfigCreationAttributes
  extends Optional<
    OfferwallConfigAttributes,
    | 'id'
    | 'icon_url'
    | 'is_test'
    | 'currency_type'
    | 'exchange_rate_type'
    | 'exchange_rate_value'
    | 'currency_icon'
    | 'currency_icon_name'
    | 'default_image'
    | 'default_image_name'
    | 'promo_image'
    | 'promo_image_name'
    | 'title_text'
    | 'title_color'
    | 'title_bg'
    | 'ad_text'
    | 'ad_text_color'
    | 'ad_content'
    | 'ad_content_color'
    | 'ad_bg'
    | 'ad_bg_color'
    | 'ad_inner_bg'
    | 'ad_inner_bg_color'
    | 'ad_button_text'
    | 'ad_button_text_color'
    | 'ad_button_bg'
    | 'ad_button_color'
    | 'vc_reward_text'
    | 'vc_reward_color'
    | 'vc_reward_bg'
    | 'background'
    | 'background_color'
    | 'positions'
    | 'extra_config'
    | 'remark'
    | 'created_at'
    | 'updated_at'
  > {}

// 积分墙配置模型类
class OfferwallConfig
  extends Model<OfferwallConfigAttributes, OfferwallConfigCreationAttributes>
  implements OfferwallConfigAttributes
{
  public id!: number;
  public app_id!: number;
  public name!: string;
  public type!: 'offerwall_plus' | 'popup';
  public platform!: 'iOS' | 'android' | 'web';
  public icon_url?: string;
  public status!: 0 | 1 | 2;
  public is_test!: 0 | 1;

  public currency_type?: string;
  public exchange_rate_type?: string;
  public exchange_rate_value?: number;
  public currency_icon?: string;
  public currency_icon_name?: string;

  public theme!: string;

  public default_image?: string;
  public default_image_name?: string;
  public promo_image?: string;
  public promo_image_name?: string;

  public title_text?: string;
  public title_color?: string;
  public title_bg?: string;

  public ad_text?: string;
  public ad_text_color?: string;
  public ad_content?: string;
  public ad_content_color?: string;

  public ad_bg?: string;
  public ad_bg_color?: string;
  public ad_inner_bg?: string;
  public ad_inner_bg_color?: string;
  
  public task_item_bg?: string;

  public ad_button_text?: string;
  public ad_button_text_color?: string;
  public ad_button_bg?: string;
  public ad_button_color?: string;

  public vc_reward_text?: string;
  public vc_reward_color?: string;
  public vc_reward_bg?: string;

  public background?: string;
  public background_color?: string;

  public positions?: string[];

  public auto_refresh!: 0 | 1;
  public display_count!: number;

  public extra_config?: any;
  public remark?: string;

  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

// 初始化模型
OfferwallConfig.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
      comment: '配置ID'
    },
    app_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      comment: '所属应用ID'
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      comment: '内容名称'
    },
    type: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'offerwall_plus',
      comment: '类型:offerwall_plus-积分墙Plus popup-弹窗信息'
    },
    platform: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'iOS',
      comment: '平台:iOS|android|web'
    },
    icon_url: {
      type: DataTypes.STRING(500),
      allowNull: true,
      comment: '图标URL'
    },
    status: {
      type: DataTypes.TINYINT,
      allowNull: false,
      defaultValue: 1,
      comment: '状态:0-禁用 1-启用 2-锁定'
    },
    is_test: {
      type: DataTypes.TINYINT,
      allowNull: false,
      defaultValue: 0,
      comment: '是否测试模式:0-否 1-是'
    },
    currency_type: {
      type: DataTypes.STRING(50),
      allowNull: true,
      comment: '虚拟货币类型:coin-金币 points-积分 diamond-钻石'
    },
    exchange_rate_type: {
      type: DataTypes.STRING(20),
      allowNull: true,
      defaultValue: 'default',
      comment: '汇率类型:default-默认 custom-自定义 tiered-分级 percentage-百分比'
    },
    exchange_rate_value: {
      type: DataTypes.DECIMAL(10, 4),
      allowNull: true,
      defaultValue: 1.0,
      comment: '汇率值'
    },
    currency_icon: {
      type: DataTypes.STRING(500),
      allowNull: true,
      comment: '货币图标URL'
    },
    currency_icon_name: {
      type: DataTypes.STRING(200),
      allowNull: true,
      comment: '货币图标文件名'
    },
    theme: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'clean',
      comment: '主题:clean|bw|deep_blue|tappy|tapout'
    },
    default_image: {
      type: DataTypes.STRING(500),
      allowNull: true,
      comment: '默认图片URL'
    },
    default_image_name: {
      type: DataTypes.STRING(200),
      allowNull: true,
      comment: '默认图片文件名'
    },
    promo_image: {
      type: DataTypes.STRING(500),
      allowNull: true,
      comment: '促销图片URL'
    },
    promo_image_name: {
      type: DataTypes.STRING(200),
      allowNull: true,
      comment: '促销图片文件名'
    },
    title_text: {
      type: DataTypes.STRING(100),
      allowNull: true,
      defaultValue: '文本',
      comment: '标题文本标签'
    },
    title_color: {
      type: DataTypes.STRING(20),
      allowNull: true,
      defaultValue: '#333333',
      comment: '标题文字颜色'
    },
    title_bg: {
      type: DataTypes.STRING(20),
      allowNull: true,
      defaultValue: '#ffffff',
      comment: '标题背景颜色'
    },
    ad_text: {
      type: DataTypes.STRING(100),
      allowNull: true,
      defaultValue: '标题',
      comment: '广告文本标签'
    },
    ad_text_color: {
      type: DataTypes.STRING(20),
      allowNull: true,
      defaultValue: '#333333',
      comment: '广告标题颜色'
    },
    ad_content: {
      type: DataTypes.STRING(100),
      allowNull: true,
      defaultValue: '内容',
      comment: '广告内容标签'
    },
    ad_content_color: {
      type: DataTypes.STRING(20),
      allowNull: true,
      defaultValue: '#666666',
      comment: '广告内容颜色'
    },
    ad_bg: {
      type: DataTypes.STRING(100),
      allowNull: true,
      defaultValue: '边缘',
      comment: '广告边缘标签'
    },
    ad_bg_color: {
      type: DataTypes.STRING(20),
      allowNull: true,
      defaultValue: '#eaeaea',
      comment: '广告边缘颜色(border-bottom)'
    },
    ad_inner_bg: {
      type: DataTypes.STRING(100),
      allowNull: true,
      defaultValue: '背景',
      comment: '广告背景标签'
    },
    ad_inner_bg_color: {
      type: DataTypes.STRING(20),
      allowNull: true,
      defaultValue: '#f9f9f9',
      comment: '广告图片背景颜色(整体背景)'
    },
    task_item_bg: {
      type: DataTypes.STRING(20),
      allowNull: true,
      defaultValue: '#16213e',
      comment: '任务条目背景色(广告背景)'
    },
    ad_button_text: {
      type: DataTypes.STRING(100),
      allowNull: true,
      defaultValue: '文本',
      comment: '按钮文本标签'
    },
    ad_button_text_color: {
      type: DataTypes.STRING(20),
      allowNull: true,
      defaultValue: '#ffffff',
      comment: '按钮文字颜色'
    },
    ad_button_bg: {
      type: DataTypes.STRING(100),
      allowNull: true,
      defaultValue: '背景',
      comment: '按钮背景标签'
    },
    ad_button_color: {
      type: DataTypes.STRING(20),
      allowNull: true,
      defaultValue: '#999999',
      comment: '按钮背景颜色'
    },
    vc_reward_text: {
      type: DataTypes.STRING(100),
      allowNull: true,
      defaultValue: '文本',
      comment: 'VC奖励文本标签'
    },
    vc_reward_color: {
      type: DataTypes.STRING(20),
      allowNull: true,
      defaultValue: '#808080',
      comment: 'VC奖励文字颜色'
    },
    vc_reward_bg: {
      type: DataTypes.STRING(20),
      allowNull: true,
      defaultValue: '#f0f0f0',
      comment: 'VC奖励背景颜色'
    },
    background: {
      type: DataTypes.STRING(100),
      allowNull: true,
      defaultValue: '背景',
      comment: '底部背景标签'
    },
    background_color: {
      type: DataTypes.STRING(20),
      allowNull: true,
      defaultValue: '#d2d2d2',
      comment: '底部背景颜色(任务项背景)'
    },
    positions: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: '展示位置:["app_launch","main_menu","after_level","store","settings"]'
    },
    auto_refresh: {
      type: DataTypes.TINYINT,
      allowNull: false,
      defaultValue: 0,
      comment: '自动刷新:0-否 1-是'
    },
    display_count: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 10,
      comment: '显示数量'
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
    tableName: 'offerwall_configs',
    timestamps: true,
    underscored: true,
    comment: '积分墙Plus配置表'
  }
);

export default OfferwallConfig;
