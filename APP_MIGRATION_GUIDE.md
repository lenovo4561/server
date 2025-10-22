# 多APP应用管理功能 - 数据库迁移指南

## 📋 迁移概述

本次迁移为积分墙系统添加多APP应用管理功能,支持一个客户管理多个应用,每个应用拥有独立的任务、广告和签到配置。

## 🎯 迁移内容

### 1. 新增表
- **apps** - 应用管理表

### 2. 修改表
在以下表中添加 `app_id` 字段:
- **tasks** - 任务表
- **ad_configs** - 广告配置表  
- **signin_configs** - 签到配置表

## 🚀 执行迁移

### 方法一: 使用批处理脚本 (推荐)

1. **配置MySQL路径**
   
   编辑 `migrate-apps.bat`,修改 MYSQL_PATH 变量:
   ```batch
   set MYSQL_PATH=C:\Program Files\MySQL\MySQL Server 8.0\bin
   ```

2. **配置数据库信息**
   
   如果不是默认配置,请修改以下变量:
   ```batch
   set DB_HOST=localhost
   set DB_PORT=3306
   set DB_USER=root
   set DB_PASS=
   set DB_NAME=jifen
   ```

3. **运行迁移**
   
   双击 `migrate-apps.bat` 或在命令行执行:
   ```bash
   cd server
   migrate-apps.bat
   ```

### 方法二: 手动执行SQL

使用MySQL客户端或Navicat等工具:

```sql
-- 切换到jifen数据库
USE jifen;

-- 执行迁移SQL
SOURCE database/apps_migration.sql;
```

或使用命令行:

```bash
mysql -h localhost -u root -p jifen < database/apps_migration.sql
```

## ✅ 验证迁移

执行以下SQL验证迁移是否成功:

```sql
-- 检查apps表是否创建
SHOW TABLES LIKE 'apps';

-- 检查表结构
DESC apps;
DESC tasks;
DESC ad_configs;
DESC signin_configs;

-- 验证app_id字段
SHOW COLUMNS FROM tasks LIKE 'app_id';
SHOW COLUMNS FROM ad_configs LIKE 'app_id';
SHOW COLUMNS FROM signin_configs LIKE 'app_id';
```

## 📝 数据兼容性说明

### 现有数据
- 所有现有的任务、广告、签到配置的 `app_id` 默认为 `NULL`
- `NULL` 表示**全局配置**,对所有应用生效
- 现有功能不受影响,系统向下兼容

### 新数据
- 创建新应用后,可以为该应用配置专属的任务和广告
- 新创建的任务/广告可以选择关联到特定APP,也可以设置为全局

### 数据迁移示例

如果需要将现有任务关联到特定APP:

```sql
-- 假设已创建ID为1的APP
-- 将前3个任务关联到该APP
UPDATE tasks SET app_id = 1 WHERE id IN (1, 2, 3);

-- 将某个广告关联到APP
UPDATE ad_configs SET app_id = 1 WHERE id = 1;

-- 将签到配置关联到APP
UPDATE signin_configs SET app_id = 1;
```

## 🔄 回滚方案

如果迁移后出现问题,可以回滚:

```sql
-- 删除外键约束
ALTER TABLE tasks DROP FOREIGN KEY fk_tasks_app_id;
ALTER TABLE ad_configs DROP FOREIGN KEY fk_ad_configs_app_id;
ALTER TABLE signin_configs DROP FOREIGN KEY fk_signin_configs_app_id;

-- 删除索引
ALTER TABLE tasks DROP INDEX idx_app_id;
ALTER TABLE ad_configs DROP INDEX idx_app_id;
ALTER TABLE signin_configs DROP INDEX idx_app_id;

-- 删除字段
ALTER TABLE tasks DROP COLUMN app_id;
ALTER TABLE ad_configs DROP COLUMN app_id;
ALTER TABLE signin_configs DROP COLUMN app_id;

-- 删除apps表
DROP TABLE IF EXISTS apps;
```

## 🎨 新功能使用说明

### 1. 创建应用

访问后台管理 → 积分墙管理 → APP管理 → 新建应用

填写:
- 应用名称
- 包名 (Android: com.xxx, iOS: bundleId)
- 平台 (android/ios/web)
- 应用图标
- 所属客户

### 2. 配置积分墙

点击应用的"配置"按钮,可以设置:
- IP白名单
- 是否启用统计
- 默认语言和地区

### 3. 为应用添加任务

在任务管理页面,选择应用后创建任务:
- 选择应用 (或选择"全局"对所有应用生效)
- 填写任务信息
- 保存

### 4. 客户端集成

客户端调用API时需要传递 `app_key`:

```javascript
// 获取任务列表
GET /api/client/tasks?app_key=xxx

// 获取广告配置
GET /api/client/ads?app_key=xxx
```

## 🔧 故障排除

### 问题1: 迁移脚本执行失败

**可能原因:**
- MySQL服务未启动
- MySQL路径配置错误
- 数据库用户权限不足

**解决方案:**
1. 启动MySQL服务
2. 检查并修改 `migrate-apps.bat` 中的 MYSQL_PATH
3. 确保用户有 ALTER TABLE 和 CREATE TABLE 权限

### 问题2: 外键约束冲突

**可能原因:**
- apps表中没有对应的记录

**解决方案:**
- 先创建APP记录,再关联任务
- 或者先不指定app_id (保持NULL)

### 问题3: TypeScript编译错误

**可能原因:**
- Model定义与数据库结构不匹配

**解决方案:**
```bash
cd server
npm run build
```

如果有错误,检查模型文件是否正确定义了 `appId` 字段。

## 📞 技术支持

如有问题,请检查:
1. `server/database/apps_migration.sql` - SQL脚本
2. `server/src/models/app.model.ts` - App模型
3. `server/src/services/app.service.ts` - App服务
4. `vue-admin-template/src/views/points/app/index.vue` - APP管理页面

## 📅 更新日志

### 2025-10-18
- ✅ 创建apps表
- ✅ 为tasks, ad_configs, signin_configs添加app_id字段
- ✅ 创建App Model/Service/Controller/Routes
- ✅ 创建后台APP管理页面
- ✅ 添加路由和菜单
