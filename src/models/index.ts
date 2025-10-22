import User from './user.model';
import Role from './role.model';
import Permission from './permission.model';
import UserAudit from './userAudit.model';
// 积分墙相关模型
import App from './app.model';
import TaskType from './taskType.model';
import Task from './task.model';
import TaskMilestone from './taskMilestone.model';
import UserPoints from './userPoints.model';
import PointsLog from './pointsLog.model';
import UserTaskRecord from './userTaskRecord.model';
import UserMilestoneRecord from './userMilestoneRecord.model';
import SigninConfig from './signinConfig.model';
import UserSigninRecord from './userSigninRecord.model';
import AdConfig from './adConfig.model';
import UserAdRecord from './userAdRecord.model';
import TaskStatistic from './taskStatistic.model';
import Scene from './scene.model';
import OfferwallSceneRelation from './offerwallSceneRelation.model';
import SceneTaskRelation from './sceneTaskRelation.model';
import OfferwallConfig from './offerwallConfig.model';
import OfferwallTemplateStyle from './offerwallTemplateStyle.model';

import sequelize from '../config/database';
import { DataTypes } from 'sequelize';

// 用户-角色关联表 (多对多)
const UserRole = sequelize.define('user_roles', {
  id: {
    type: DataTypes.INTEGER.UNSIGNED,
    autoIncrement: true,
    primaryKey: true
  },
  userId: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
    comment: '用户ID'
  },
  roleId: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
    comment: '角色ID'
  }
}, {
  tableName: 'user_roles',
  comment: '用户角色关联表'
});

// 角色-权限关联表 (多对多)
const RolePermission = sequelize.define('role_permissions', {
  id: {
    type: DataTypes.INTEGER.UNSIGNED,
    autoIncrement: true,
    primaryKey: true
  },
  roleId: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
    comment: '角色ID'
  },
  permissionId: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
    comment: '权限ID'
  }
}, {
  tableName: 'role_permissions',
  comment: '角色权限关联表'
});

// ============ 原有关联关系 ============
// 用户和角色：多对多
User.belongsToMany(Role, { through: UserRole, foreignKey: 'userId', as: 'roles' });
Role.belongsToMany(User, { through: UserRole, foreignKey: 'roleId', as: 'users' });

// 角色和权限：多对多
Role.belongsToMany(Permission, { through: RolePermission, foreignKey: 'roleId', as: 'permissions' });
Permission.belongsToMany(Role, { through: RolePermission, foreignKey: 'permissionId', as: 'roles' });

// 用户和审核记录：一对多
User.hasMany(UserAudit, { foreignKey: 'userId', as: 'auditRecords' });
UserAudit.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// 审核人关联
UserAudit.belongsTo(User, { foreignKey: 'auditorId', as: 'auditor' });

// ============ 积分墙相关关联关系 ============
// 用户和应用：一对多
User.hasMany(App, { foreignKey: 'clientId', as: 'apps' });
App.belongsTo(User, { foreignKey: 'clientId', as: 'client' });

// 应用和任务：一对多
App.hasMany(Task, { foreignKey: 'appId', as: 'tasks' });
Task.belongsTo(App, { foreignKey: 'appId', as: 'app' });

// 应用和广告配置：一对多
App.hasMany(AdConfig, { foreignKey: 'appId', as: 'adConfigs' });
AdConfig.belongsTo(App, { foreignKey: 'appId', as: 'app' });

// 应用和签到配置：一对多
App.hasMany(SigninConfig, { foreignKey: 'appId', as: 'signinConfigs' });
SigninConfig.belongsTo(App, { foreignKey: 'appId', as: 'app' });

// 任务类型和任务：一对多
TaskType.hasMany(Task, { foreignKey: 'taskTypeId', as: 'tasks' });
Task.belongsTo(TaskType, { foreignKey: 'taskTypeId', as: 'taskType' });

// 任务和里程碑：一对多
Task.hasMany(TaskMilestone, { foreignKey: 'taskId', as: 'milestones' });
TaskMilestone.belongsTo(Task, { foreignKey: 'taskId', as: 'task' });

// 用户和积分：一对一
User.hasOne(UserPoints, { foreignKey: 'userId', as: 'points' });
UserPoints.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// 用户和积分日志：一对多
User.hasMany(PointsLog, { foreignKey: 'userId', as: 'pointsLogs' });
PointsLog.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// 用户和任务记录：一对多
User.hasMany(UserTaskRecord, { foreignKey: 'userId', as: 'taskRecords' });
UserTaskRecord.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// 任务和任务记录：一对多
Task.hasMany(UserTaskRecord, { foreignKey: 'taskId', as: 'userRecords' });
UserTaskRecord.belongsTo(Task, { foreignKey: 'taskId', as: 'task' });

// 任务记录和里程碑记录：一对多
UserTaskRecord.hasMany(UserMilestoneRecord, { foreignKey: 'userTaskRecordId', as: 'milestoneRecords' });
UserMilestoneRecord.belongsTo(UserTaskRecord, { foreignKey: 'userTaskRecordId', as: 'taskRecord' });

// 里程碑和里程碑记录：一对多
TaskMilestone.hasMany(UserMilestoneRecord, { foreignKey: 'milestoneId', as: 'userRecords' });
UserMilestoneRecord.belongsTo(TaskMilestone, { foreignKey: 'milestoneId', as: 'milestone' });

// 用户和签到记录：一对多
User.hasMany(UserSigninRecord, { foreignKey: 'userId', as: 'signinRecords' });
UserSigninRecord.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// 用户和广告记录：一对多
User.hasMany(UserAdRecord, { foreignKey: 'userId', as: 'adRecords' });
UserAdRecord.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// 广告配置和广告记录：一对多
AdConfig.hasMany(UserAdRecord, { foreignKey: 'adConfigId', as: 'userRecords' });
UserAdRecord.belongsTo(AdConfig, { foreignKey: 'adConfigId', as: 'adConfig' });

// 任务和统计：一对多
Task.hasMany(TaskStatistic, { foreignKey: 'taskId', as: 'statistics' });
TaskStatistic.belongsTo(Task, { foreignKey: 'taskId', as: 'task' });

// ============ 积分墙配置关联关系 ============
// 应用和积分墙配置：一对多
App.hasMany(OfferwallConfig, { foreignKey: 'app_id', as: 'offerwallConfigs' });
OfferwallConfig.belongsTo(App, { foreignKey: 'app_id', as: 'app' });

// ============ 场景相关关联关系 ============
// 应用和场景：一对多
App.hasMany(Scene, { foreignKey: 'appId', as: 'scenes' });
Scene.belongsTo(App, { foreignKey: 'appId', as: 'app' });

// 场景和任务：多对多（通过 scene_task_relations）
Scene.belongsToMany(Task, { 
  through: SceneTaskRelation, 
  foreignKey: 'sceneId', 
  otherKey: 'taskId',
  as: 'tasks' 
});
Task.belongsToMany(Scene, { 
  through: SceneTaskRelation, 
  foreignKey: 'taskId', 
  otherKey: 'sceneId',
  as: 'scenes' 
});

// 直接访问关联表（用于管理优先级等）
Scene.hasMany(SceneTaskRelation, { foreignKey: 'sceneId', as: 'sceneTaskRelations' });
SceneTaskRelation.belongsTo(Scene, { foreignKey: 'sceneId', as: 'scene' });
Task.hasMany(SceneTaskRelation, { foreignKey: 'taskId', as: 'sceneTaskRelations' });
SceneTaskRelation.belongsTo(Task, { foreignKey: 'taskId', as: 'task' });

export {
  // 原有模型
  User,
  Role,
  Permission,
  UserRole,
  RolePermission,
  UserAudit,
  // 积分墙模型
  App,
  TaskType,
  Task,
  TaskMilestone,
  UserPoints,
  PointsLog,
  UserTaskRecord,
  UserMilestoneRecord,
  SigninConfig,
  UserSigninRecord,
  AdConfig,
  UserAdRecord,
  TaskStatistic,
  OfferwallConfig,
  OfferwallTemplateStyle,
  // 场景相关模型
  Scene,
  OfferwallSceneRelation,
  SceneTaskRelation
};

export default sequelize;
