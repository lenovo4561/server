# 场景优化 - 手动执行SQL指南

## 方式1: 使用MySQL Workbench (推荐)

### 步骤:
1. 打开 MySQL Workbench
2. 连接到数据库 `jifen`
3. 打开文件: `d:\Desktop\jifen\server\database\scene_optimization_migration.sql`
4. 点击 ⚡ 闪电图标执行整个脚本
5. 查看执行结果

---

## 方式2: 使用命令行

### 如果MySQL有密码:
```powershell
# 进入server目录
cd d:\Desktop\jifen\server

# 执行SQL文件
mysql -u root -p jifen < database/scene_optimization_migration.sql

# 输入密码后回车
```

### 如果MySQL无密码:
```powershell
# 进入server目录
cd d:\Desktop\jifen\server

# 执行SQL文件
mysql -u root jifen < database/scene_optimization_migration.sql
```

---

## 方式3: 复制粘贴执行 (最简单)

### 步骤:
1. 打开 MySQL Workbench
2. 连接到数据库
3. 创建新的SQL Tab
4. 复制以下关键SQL语句
5. 分段执行

### 核心SQL (最小版本):

```sql
USE jifen;

-- =============================================
-- 1. 创建场景表
-- =============================================
DROP TABLE IF EXISTS `scenes`;
CREATE TABLE `scenes` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '场景ID',
  `app_id` INT UNSIGNED NOT NULL COMMENT '所属应用ID',
  `code` VARCHAR(50) NOT NULL COMMENT '场景编码',
  `name` VARCHAR(100) NOT NULL COMMENT '场景名称',
  `description` VARCHAR(255) DEFAULT NULL COMMENT '场景描述',
  `trigger_frequency` VARCHAR(50) DEFAULT 'always' COMMENT '触发频率',
  `display_type` VARCHAR(50) DEFAULT 'popup' COMMENT '展示类型',
  `priority` INT NOT NULL DEFAULT 0 COMMENT '优先级',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态:0-禁用 1-启用',
  `sort` INT NOT NULL DEFAULT 0 COMMENT '排序',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uk_app_code` (`app_id`, `code`),
  INDEX `idx_app_id` (`app_id`),
  FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='场景定义表';

-- =============================================
-- 2. 创建积分墙-场景关系表
-- =============================================
DROP TABLE IF EXISTS `offerwall_scene_relations`;
CREATE TABLE `offerwall_scene_relations` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `offerwall_config_id` INT UNSIGNED NOT NULL,
  `scene_id` INT UNSIGNED NOT NULL,
  `display_count` INT NOT NULL DEFAULT 10,
  `status` TINYINT NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uk_offerwall_scene` (`offerwall_config_id`, `scene_id`),
  FOREIGN KEY (`offerwall_config_id`) REFERENCES `offerwall_configs`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`scene_id`) REFERENCES `scenes`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='积分墙-场景关系表';

-- =============================================
-- 3. 创建场景-任务关系表
-- =============================================
DROP TABLE IF EXISTS `scene_task_relations`;
CREATE TABLE `scene_task_relations` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `scene_id` INT UNSIGNED NOT NULL,
  `task_id` INT UNSIGNED NOT NULL,
  `priority` INT NOT NULL DEFAULT 0,
  `position` INT DEFAULT NULL,
  `status` TINYINT NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uk_scene_task` (`scene_id`, `task_id`),
  INDEX `idx_scene_id` (`scene_id`),
  INDEX `idx_task_id` (`task_id`),
  FOREIGN KEY (`scene_id`) REFERENCES `scenes`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`task_id`) REFERENCES `tasks`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='场景-任务关系表';

-- =============================================
-- 4. 创建用户场景行为表
-- =============================================
DROP TABLE IF EXISTS `user_scene_records`;
CREATE TABLE `user_scene_records` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT UNSIGNED NOT NULL,
  `scene_id` INT UNSIGNED NOT NULL,
  `action_type` VARCHAR(50) NOT NULL,
  `stay_duration` INT DEFAULT NULL,
  `task_clicked` INT UNSIGNED DEFAULT NULL,
  `date` DATE NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_scene_id` (`scene_id`),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`scene_id`) REFERENCES `scenes`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户场景行为记录表';

-- =============================================
-- 5. 初始化场景数据 (假设app_id=1存在)
-- =============================================
INSERT INTO `scenes` (`app_id`, `code`, `name`, `description`, `display_type`, `trigger_frequency`, `priority`, `status`, `sort`) 
SELECT 1, 'app_launch', '应用启动', '用户打开APP时展示积分墙', 'popup', 'daily', 10, 1, 1
FROM DUAL
WHERE EXISTS (SELECT 1 FROM apps WHERE id = 1);

INSERT INTO `scenes` (`app_id`, `code`, `name`, `description`, `display_type`, `trigger_frequency`, `priority`, `status`, `sort`)
SELECT 1, 'main_menu', '主菜单', '主界面菜单中展示积分墙', 'embedded', 'always', 8, 1, 2
FROM DUAL
WHERE EXISTS (SELECT 1 FROM apps WHERE id = 1);

INSERT INTO `scenes` (`app_id`, `code`, `name`, `description`, `display_type`, `trigger_frequency`, `priority`, `status`, `sort`)
SELECT 1, 'after_level', '关卡后', '完成游戏关卡后展示积分墙', 'popup', 'always', 9, 1, 3
FROM DUAL
WHERE EXISTS (SELECT 1 FROM apps WHERE id = 1);

INSERT INTO `scenes` (`app_id`, `code`, `name`, `description`, `display_type`, `trigger_frequency`, `priority`, `status`, `sort`)
SELECT 1, 'store', '商店', '虚拟商店页面展示积分墙', 'embedded', 'always', 7, 1, 4
FROM DUAL
WHERE EXISTS (SELECT 1 FROM apps WHERE id = 1);

-- =============================================
-- 6. 验证
-- =============================================
SELECT '场景表创建成功!' AS message, COUNT(*) AS scene_count FROM scenes;
SELECT '关系表创建成功!' AS message FROM offerwall_scene_relations LIMIT 1;
```

---

## 验证执行结果

执行完成后,运行以下查询验证:

```sql
-- 查看新创建的表
SHOW TABLES LIKE '%scene%';

-- 查看场景数据
SELECT * FROM scenes;

-- 查看表结构
DESC scenes;
DESC offerwall_scene_relations;
DESC scene_task_relations;
DESC user_scene_records;
```

---

## 如果遇到错误

### 错误1: apps表不存在
```sql
-- 先创建apps表
-- 参考: server/database/apps_migration.sql
```

### 错误2: app_id=1不存在
```sql
-- 查看现有app
SELECT * FROM apps;

-- 修改INSERT语句中的app_id
-- 将所有 app_id = 1 改为实际存在的ID
```

### 错误3: 外键约束错误
```sql
-- 检查相关表是否存在
SHOW TABLES;

-- 检查offerwall_configs表
SELECT * FROM offerwall_configs LIMIT 1;

-- 检查tasks表
SELECT * FROM tasks LIMIT 1;
```

---

## 完成后的下一步

1. ✅ 重启后端服务 (nodemon会自动重启)
2. ✅ 查看文档: `SCENE_OPTIMIZATION_QUICKSTART.md`
3. ✅ 开始开发Scene相关的Model/Service/Controller

---

**创建时间**: 2025-10-19  
**执行时间**: 约2-5分钟
