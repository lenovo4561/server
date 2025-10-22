import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database';

interface TemplateStyleAttributes {
  id: number;
  templateId?: number;
  channel: string;
  templateName?: string;
  
  // 板块样式
  sectionTitle?: string;
  sectionSubtitle?: string;
  sectionBackgroundColor?: string;
  sectionBorderColor?: string;
  sectionBorderWidth?: string;
  sectionBorderRadius?: string;
  
  // 任务卡片样式
  taskCardBackground?: string;
  taskCardBorderRadius?: string;
  taskCardPadding?: string;
  taskCardMargin?: string;
  
  // 任务标题样式
  taskTitleColor?: string;
  taskTitleFontSize?: string;
  taskTitleFontWeight?: string;
  
  // 奖励样式
  rewardColor?: string;
  rewardFontSize?: string;
  rewardIcon?: string;
  
  // 按钮样式
  buttonBackground?: string;
  buttonTextColor?: string;
  buttonBorderRadius?: string;
  buttonPadding?: string;
  buttonText?: string;
  buttonCompletedText?: string;
  buttonCompletedBackground?: string;
  
  // 进度条样式
  progressBarHeight?: string;
  progressBarBackground?: string;
  progressBarFillColor?: string;
  progressBarBorderRadius?: string;
  
  // 图标样式
  taskIconSize?: string;
  taskIconBorderRadius?: string;
  
  // 其他
  textSecondaryColor?: string;
  dividerColor?: string;
  
  status: number;
  createdAt?: Date;
  updatedAt?: Date;
}

class OfferwallTemplateStyle extends Model<TemplateStyleAttributes> implements TemplateStyleAttributes {
  public id!: number;
  public templateId?: number;
  public channel!: string;
  public templateName?: string;
  
  public sectionTitle?: string;
  public sectionSubtitle?: string;
  public sectionBackgroundColor?: string;
  public sectionBorderColor?: string;
  public sectionBorderWidth?: string;
  public sectionBorderRadius?: string;
  
  public taskCardBackground?: string;
  public taskCardBorderRadius?: string;
  public taskCardPadding?: string;
  public taskCardMargin?: string;
  
  public taskTitleColor?: string;
  public taskTitleFontSize?: string;
  public taskTitleFontWeight?: string;
  
  public rewardColor?: string;
  public rewardFontSize?: string;
  public rewardIcon?: string;
  
  public buttonBackground?: string;
  public buttonTextColor?: string;
  public buttonBorderRadius?: string;
  public buttonPadding?: string;
  public buttonText?: string;
  public buttonCompletedText?: string;
  public buttonCompletedBackground?: string;
  
  public progressBarHeight?: string;
  public progressBarBackground?: string;
  public progressBarFillColor?: string;
  public progressBarBorderRadius?: string;
  
  public taskIconSize?: string;
  public taskIconBorderRadius?: string;
  
  public textSecondaryColor?: string;
  public dividerColor?: string;
  
  public status!: number;
  
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

OfferwallTemplateStyle.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true
    },
    templateId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
      field: 'template_id'
    },
    channel: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    templateName: {
      type: DataTypes.STRING(100),
      field: 'template_name'
    },
    sectionTitle: {
      type: DataTypes.STRING(100),
      field: 'section_title'
    },
    sectionSubtitle: {
      type: DataTypes.STRING(200),
      field: 'section_subtitle'
    },
    sectionBackgroundColor: {
      type: DataTypes.STRING(50),
      field: 'section_background_color'
    },
    sectionBorderColor: {
      type: DataTypes.STRING(50),
      field: 'section_border_color'
    },
    sectionBorderWidth: {
      type: DataTypes.STRING(20),
      field: 'section_border_width'
    },
    sectionBorderRadius: {
      type: DataTypes.STRING(20),
      field: 'section_border_radius'
    },
    taskCardBackground: {
      type: DataTypes.STRING(100),
      field: 'task_card_background'
    },
    taskCardBorderRadius: {
      type: DataTypes.STRING(20),
      field: 'task_card_border_radius'
    },
    taskCardPadding: {
      type: DataTypes.STRING(50),
      field: 'task_card_padding'
    },
    taskCardMargin: {
      type: DataTypes.STRING(50),
      field: 'task_card_margin'
    },
    taskTitleColor: {
      type: DataTypes.STRING(50),
      field: 'task_title_color'
    },
    taskTitleFontSize: {
      type: DataTypes.STRING(20),
      field: 'task_title_font_size'
    },
    taskTitleFontWeight: {
      type: DataTypes.STRING(20),
      field: 'task_title_font_weight'
    },
    rewardColor: {
      type: DataTypes.STRING(50),
      field: 'reward_color'
    },
    rewardFontSize: {
      type: DataTypes.STRING(20),
      field: 'reward_font_size'
    },
    rewardIcon: {
      type: DataTypes.STRING(50),
      field: 'reward_icon'
    },
    buttonBackground: {
      type: DataTypes.STRING(100),
      field: 'button_background'
    },
    buttonTextColor: {
      type: DataTypes.STRING(50),
      field: 'button_text_color'
    },
    buttonBorderRadius: {
      type: DataTypes.STRING(20),
      field: 'button_border_radius'
    },
    buttonPadding: {
      type: DataTypes.STRING(50),
      field: 'button_padding'
    },
    buttonText: {
      type: DataTypes.STRING(50),
      field: 'button_text'
    },
    buttonCompletedText: {
      type: DataTypes.STRING(50),
      field: 'button_completed_text'
    },
    buttonCompletedBackground: {
      type: DataTypes.STRING(100),
      field: 'button_completed_background'
    },
    progressBarHeight: {
      type: DataTypes.STRING(20),
      field: 'progress_bar_height'
    },
    progressBarBackground: {
      type: DataTypes.STRING(50),
      field: 'progress_bar_background'
    },
    progressBarFillColor: {
      type: DataTypes.STRING(100),
      field: 'progress_bar_fill_color'
    },
    progressBarBorderRadius: {
      type: DataTypes.STRING(20),
      field: 'progress_bar_border_radius'
    },
    taskIconSize: {
      type: DataTypes.STRING(20),
      field: 'task_icon_size'
    },
    taskIconBorderRadius: {
      type: DataTypes.STRING(20),
      field: 'task_icon_border_radius'
    },
    textSecondaryColor: {
      type: DataTypes.STRING(50),
      field: 'text_secondary_color'
    },
    dividerColor: {
      type: DataTypes.STRING(50),
      field: 'divider_color'
    },
    status: {
      type: DataTypes.TINYINT,
      allowNull: false,
      defaultValue: 1
    }
  },
  {
    sequelize,
    tableName: 'offerwall_template_styles',
    underscored: true
  }
);

export default OfferwallTemplateStyle;
