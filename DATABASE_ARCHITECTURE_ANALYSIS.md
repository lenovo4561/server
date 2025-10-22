# 积分墙系统 - 数据库架构分析与优化建议

## 📊 当前数据库架构概览

### 核心概念关系
```
谷歌广告积分墙系统的三层关系：
┌─────────────────────────────────────────────────┐
│                  【积分墙】                        │
│  (展示层 - Offerwall Configs)                    │
│  - 定义UI主题、颜色、布局                         │
│  - 配置虚拟货币兑换率                             │
│  - 设置展示位置(场景)                             │
└──────────────┬──────────────────────────────────┘
               │ 在哪些场景展示?
               ▼
┌─────────────────────────────────────────────────┐
│                  【场景】                         │
│  (Scene - 通过 positions JSON 字段定义)          │
│  - app_launch (应用启动)                         │
│  - main_menu (主菜单)                            │
│  - after_level (关卡后)                          │
│  - store (商店)                                  │
│  - settings (设置)                               │
└──────────────┬──────────────────────────────────┘
               │ 展示哪些任务?
               ▼
┌─────────────────────────────────────────────────┐
│                  【任务】                         │
│  (Task - Tasks Table)                           │
│  - 新手任务 (一次性)                             │
│  - 每日任务 (可重复)                             │
│  - 广告任务 (观看广告)                           │
│  - 视频任务 (里程碑奖励)                         │
│  - 阅读任务、互动任务等                          │
└─────────────────────────────────────────────────┘
```

---

## 🗄️ 现有表结构分析

### 1. **应用层**
- ✅ `apps` - 应用管理表
  - 支持多APP管理
  - 包含app_key/app_secret认证
  - 关联到client_id(用户)

### 2. **积分墙配置层**
- ✅ `offerwall_configs` - 积分墙Plus配置表
  - 44个字段，包含完整UI配置
  - `positions` (JSON) - **当前用于存储场景信息**
  - `type` - 区分积分墙Plus和弹窗
  - `status` - 0禁用/1启用/2锁定(已发布)
  - `app_id` - 外键关联到apps表

### 3. **任务层**
- ✅ `tasks` - 任务表
  - 关联 `task_types` (任务类型)
  - 关联 `app_id` (所属应用)
  - 支持里程碑奖励 (`task_milestones`)
  - 包含完成限制(daily_limit, total_limit)

### 4. **广告层**
- ✅ `ad_configs` - 广告配置表
  - 支持多平台(admob, unity等)
  - 支持多类型(video, banner, reward等)
  - 关联 `app_id`

### 5. **用户行为记录层**
- ✅ `user_task_records` - 用户任务记录
- ✅ `user_milestone_records` - 用户里程碑记录
- ✅ `user_ad_records` - 用户广告观看记录
- ✅ `user_signin_records` - 用户签到记录
- ✅ `points_logs` - 积分变动记录

---

## ⚠️ 当前架构存在的问题

### 问题1: **场景(Scene)概念缺失独立表**
**现状**: 
- 场景仅通过 `offerwall_configs.positions` JSON字段存储
- 格式: `["app_launch", "main_menu", "after_level"]`

**问题**:
1. ❌ 无法为每个场景单独配置显示的任务列表
2. ❌ 所有场景共享同一套积分墙配置
3. ❌ 无法统计不同场景的用户行为数据
4. ❌ 场景与任务的关系是隐式的，缺乏灵活性
5. ❌ 无法为不同场景设置不同的任务优先级

### 问题2: **积分墙与任务的关系不明确**
**现状**:
- 积分墙配置表 (`offerwall_configs`) 只定义UI
- 任务表 (`tasks`) 独立存在
- **缺少中间关联表**

**问题**:
1. ❌ 无法指定某个积分墙配置显示哪些任务
2. ❌ 所有任务对所有积分墙可见（除非通过status过滤）
3. ❌ 无法为同一任务在不同积分墙设置不同的排序
4. ❌ 无法为特定积分墙屏蔽某些任务

### 问题3: **场景与任务的关系完全缺失**
**现状**:
- 完全没有场景与任务的关联机制

**问题**:
1. ❌ 无法实现"应用启动场景只显示新手任务"
2. ❌ 无法实现"商店场景显示高奖励任务"
3. ❌ 无法实现"关卡后场景显示短视频任务"
4. ❌ 场景的个性化配置能力为零

---

## 🎯 优化建议

### 方案A: **最小改动方案**（保留JSON结构）

#### 1. 扩展 `offerwall_configs.positions` 字段
```json
{
  "positions": [
    {
      "scene_code": "app_launch",
      "scene_name": "应用启动",
      "task_ids": [1, 2, 3],
      "display_count": 5,
      "sort_order": ["priority", "reward_points"]
    },
    {
      "scene_code": "main_menu", 
      "scene_name": "主菜单",
      "task_ids": [4, 5, 6, 7],
      "display_count": 10,
      "sort_order": ["created_at"]
    }
  ]
}
```

**优点**: 
- ✅ 不需要新建表
- ✅ 改动最小
- ✅ 快速实现

**缺点**:
- ❌ JSON查询性能差
- ❌ 不易维护
- ❌ 无法建立外键约束
- ❌ 统计困难

---

### 方案B: **推荐方案 - 规范化设计**（新增关系表）

#### 1. 新增场景定义表 `scenes`
```sql
CREATE TABLE `scenes` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '场景ID',
  `app_id` INT UNSIGNED NOT NULL COMMENT '所属应用ID',
  `code` VARCHAR(50) NOT NULL COMMENT '场景编码:app_launch|main_menu|after_level|store|settings',
  `name` VARCHAR(100) NOT NULL COMMENT '场景名称',
  `description` VARCHAR(255) DEFAULT NULL COMMENT '场景描述',
  `icon` VARCHAR(100) DEFAULT NULL COMMENT '场景图标',
  `trigger_condition` JSON DEFAULT NULL COMMENT '触发条件(如:level>=10)',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态:0-禁用 1-启用',
  `sort` INT NOT NULL DEFAULT 0 COMMENT '排序',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  UNIQUE KEY `uk_app_code` (`app_id`, `code`),
  INDEX `idx_app_id` (`app_id`),
  INDEX `idx_code` (`code`),
  FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='场景定义表';
```

#### 2. 新增积分墙-场景关系表 `offerwall_scene_relations`
```sql
CREATE TABLE `offerwall_scene_relations` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '关系ID',
  `offerwall_config_id` INT UNSIGNED NOT NULL COMMENT '积分墙配置ID',
  `scene_id` INT UNSIGNED NOT NULL COMMENT '场景ID',
  `display_count` INT NOT NULL DEFAULT 10 COMMENT '该场景显示任务数量',
  `auto_refresh` TINYINT NOT NULL DEFAULT 0 COMMENT '自动刷新:0-否 1-是',
  `refresh_interval` INT DEFAULT NULL COMMENT '刷新间隔(秒)',
  `sort` INT NOT NULL DEFAULT 0 COMMENT '排序',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态:0-禁用 1-启用',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  UNIQUE KEY `uk_offerwall_scene` (`offerwall_config_id`, `scene_id`),
  INDEX `idx_offerwall_id` (`offerwall_config_id`),
  INDEX `idx_scene_id` (`scene_id`),
  FOREIGN KEY (`offerwall_config_id`) REFERENCES `offerwall_configs`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`scene_id`) REFERENCES `scenes`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='积分墙-场景关系表';
```

#### 3. 新增场景-任务关系表 `scene_task_relations`
```sql
CREATE TABLE `scene_task_relations` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '关系ID',
  `scene_id` INT UNSIGNED NOT NULL COMMENT '场景ID',
  `task_id` INT UNSIGNED NOT NULL COMMENT '任务ID',
  `priority` INT NOT NULL DEFAULT 0 COMMENT '优先级(数字越大越靠前)',
  `weight` INT NOT NULL DEFAULT 1 COMMENT '权重(用于随机算法)',
  `position` INT DEFAULT NULL COMMENT '固定位置(NULL表示自动排序)',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态:0-禁用 1-启用',
  `valid_from` DATETIME DEFAULT NULL COMMENT '生效开始时间',
  `valid_to` DATETIME DEFAULT NULL COMMENT '生效结束时间',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  UNIQUE KEY `uk_scene_task` (`scene_id`, `task_id`),
  INDEX `idx_scene_id` (`scene_id`),
  INDEX `idx_task_id` (`task_id`),
  INDEX `idx_priority` (`priority`),
  FOREIGN KEY (`scene_id`) REFERENCES `scenes`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`task_id`) REFERENCES `tasks`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='场景-任务关系表';
```

#### 4. 新增用户场景行为表 `user_scene_records`
```sql
CREATE TABLE `user_scene_records` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '记录ID',
  `user_id` INT UNSIGNED NOT NULL COMMENT '用户ID',
  `scene_id` INT UNSIGNED NOT NULL COMMENT '场景ID',
  `offerwall_config_id` INT UNSIGNED DEFAULT NULL COMMENT '积分墙配置ID',
  `action_type` VARCHAR(50) NOT NULL COMMENT '行为类型:view-查看 click-点击 close-关闭',
  `stay_duration` INT DEFAULT NULL COMMENT '停留时长(秒)',
  `task_clicked` INT UNSIGNED DEFAULT NULL COMMENT '点击的任务ID',
  `date` DATE NOT NULL COMMENT '日期',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_scene_id` (`scene_id`),
  INDEX `idx_date` (`date`),
  INDEX `idx_action_type` (`action_type`),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`scene_id`) REFERENCES `scenes`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户场景行为记录表';
```

#### 5. 修改现有表
```sql
-- 5.1 修改 offerwall_configs 表
ALTER TABLE `offerwall_configs` 
MODIFY COLUMN `positions` JSON DEFAULT NULL COMMENT '【已废弃】改用offerwall_scene_relations表';

-- 或者直接删除positions字段(推荐)
-- ALTER TABLE `offerwall_configs` DROP COLUMN `positions`;

-- 5.2 修改 tasks 表 - 添加默认场景字段
ALTER TABLE `tasks` 
ADD COLUMN `default_scenes` JSON DEFAULT NULL COMMENT '默认关联场景["app_launch","main_menu"]' AFTER `app_id`;
```

---

## 📐 优化后的数据流程

### 完整的关系链路
```
APP (应用)
  ↓ 包含多个
SCENES (场景)
  ↓ 关联到
OFFERWALL_CONFIGS (积分墙配置)
  ↓ 通过 offerwall_scene_relations 关联
SCENES (场景)
  ↓ 通过 scene_task_relations 关联
TASKS (任务)
  ↓ 可以是
AD_CONFIGS (广告任务) 或 其他类型任务
```

### 数据查询流程示例

#### 场景1: 客户端请求"应用启动"场景的任务列表
```sql
-- 1. 获取场景ID
SELECT id FROM scenes 
WHERE app_id = ? AND code = 'app_launch' AND status = 1;

-- 2. 获取该场景关联的积分墙配置
SELECT oc.* 
FROM offerwall_configs oc
JOIN offerwall_scene_relations osr ON oc.id = osr.offerwall_config_id
WHERE osr.scene_id = ? AND oc.status = 2 AND osr.status = 1;

-- 3. 获取该场景的任务列表
SELECT t.*, str.priority, str.position
FROM tasks t
JOIN scene_task_relations str ON t.id = str.task_id
WHERE str.scene_id = ? 
  AND str.status = 1
  AND t.status = 1
  AND (str.valid_from IS NULL OR str.valid_from <= NOW())
  AND (str.valid_to IS NULL OR str.valid_to >= NOW())
ORDER BY str.position ASC, str.priority DESC, t.reward_points DESC
LIMIT 10;
```

#### 场景2: 管理后台配置"商店场景"显示的任务
```sql
-- 插入场景-任务关系
INSERT INTO scene_task_relations (scene_id, task_id, priority, position, status)
VALUES 
  (?, 5, 10, 1, 1),  -- 任务5显示在第1位
  (?, 8, 8, 2, 1),   -- 任务8显示在第2位
  (?, 12, 5, NULL, 1); -- 任务12自动排序
```

---

## 🎨 方案对比

| 维度 | 方案A (JSON) | 方案B (关系表) ⭐ |
|------|-------------|------------------|
| **开发成本** | 低 (1天) | 中 (3-5天) |
| **维护性** | ❌ 差 | ✅ 优秀 |
| **查询性能** | ❌ 差 (无法索引) | ✅ 优秀 (有索引) |
| **扩展性** | ❌ 差 | ✅ 优秀 |
| **数据完整性** | ❌ 无约束 | ✅ 外键约束 |
| **统计分析** | ❌ 困难 | ✅ 简单 |
| **场景个性化** | ⚠️ 有限 | ✅ 强大 |
| **任务复用** | ⚠️ 有限 | ✅ 灵活 |
| **数据一致性** | ❌ 难保证 | ✅ 有保证 |
| **适合规模** | 小型 | 中大型 |

---

## 🚀 实施建议

### 推荐: **方案B - 规范化设计**

#### 理由
1. ✅ **符合数据库设计范式** - 第三范式(3NF)
2. ✅ **支持复杂业务需求** - 场景个性化、任务复用、A/B测试
3. ✅ **便于数据分析** - 可统计每个场景的转化率、任务点击率
4. ✅ **易于维护和扩展** - 新增场景或任务无需修改JSON
5. ✅ **性能优越** - 索引优化、关联查询效率高

#### 实施步骤

**Phase 1: 基础表创建** (第1天)
1. 创建 `scenes` 表
2. 创建 `offerwall_scene_relations` 表
3. 创建 `scene_task_relations` 表
4. 初始化基础场景数据

**Phase 2: 数据迁移** (第2天)
1. 将 `offerwall_configs.positions` JSON数据迁移到新表
2. 建立默认的场景-任务关系
3. 验证数据完整性

**Phase 3: API开发** (第3-4天)
1. 开发场景管理API (CRUD)
2. 开发积分墙-场景关系API
3. 开发场景-任务关系API
4. 修改客户端获取任务列表API

**Phase 4: 前端集成** (第5天)
1. 管理后台添加场景管理页面
2. 积分墙配置页面集成场景选择
3. 任务配置页面添加场景关联

**Phase 5: 行为追踪** (可选)
1. 创建 `user_scene_records` 表
2. 开发用户行为追踪API
3. 数据分析Dashboard

---

## 📊 优化后的优势

### 业务层面
1. ✅ **精准场景营销** - 不同场景推荐不同任务
2. ✅ **提升用户体验** - 千人千面，个性化推荐
3. ✅ **提高转化率** - 在合适的场景展示合适的任务
4. ✅ **灵活运营策略** - 支持A/B测试、限时活动

### 技术层面
1. ✅ **数据规范化** - 符合数据库设计最佳实践
2. ✅ **高性能查询** - 索引优化，查询速度快
3. ✅ **易于扩展** - 新增场景/任务无需改表结构
4. ✅ **数据分析友好** - 可做详细的BI分析

### 运营层面
1. ✅ **场景转化分析** - 哪个场景转化率高?
2. ✅ **任务效果评估** - 哪个任务在哪个场景表现好?
3. ✅ **用户行为洞察** - 用户偏好哪些场景和任务?
4. ✅ **动态优化** - 基于数据调整场景和任务配置

---

## 🎯 最终建议

**立即实施方案B (规范化设计)**

### 核心表结构
```
apps (应用)
  ↓
scenes (场景) ← offerwall_scene_relations → offerwall_configs (积分墙)
  ↓
scene_task_relations (场景-任务关系)
  ↓
tasks (任务) ← task_milestones (里程碑)
  ↓
user_task_records (用户任务记录)
```

### 新增表清单
1. ✅ `scenes` - 场景定义表
2. ✅ `offerwall_scene_relations` - 积分墙-场景关系表
3. ✅ `scene_task_relations` - 场景-任务关系表
4. ✅ `user_scene_records` - 用户场景行为表 (可选)

### 修改表清单
1. ⚠️ `offerwall_configs` - 废弃positions字段
2. ✅ `tasks` - 添加default_scenes字段(可选)

---

## 📝 示例数据

### 场景数据
```sql
INSERT INTO scenes (app_id, code, name, description, sort) VALUES
(1, 'app_launch', '应用启动', '用户打开APP时展示', 1),
(1, 'main_menu', '主菜单', '主界面菜单展示', 2),
(1, 'after_level', '关卡后', '完成关卡后展示', 3),
(1, 'store', '商店', '虚拟商店页面', 4),
(1, 'settings', '设置', '设置页面', 5);
```

### 积分墙-场景关系
```sql
INSERT INTO offerwall_scene_relations 
(offerwall_config_id, scene_id, display_count, sort) VALUES
(1, 1, 3, 1),  -- 积分墙1在"应用启动"显示3个任务
(1, 2, 10, 2), -- 积分墙1在"主菜单"显示10个任务
(1, 3, 5, 3);  -- 积分墙1在"关卡后"显示5个任务
```

### 场景-任务关系
```sql
INSERT INTO scene_task_relations 
(scene_id, task_id, priority, position, status) VALUES
-- 应用启动场景 - 显示新手任务
(1, 1, 10, 1, 1), -- 绑定邮箱
(1, 2, 9, 2, 1),  -- 账号登录
(1, 3, 8, 3, 1),  -- 开启推送

-- 主菜单场景 - 显示每日任务
(2, 4, 10, NULL, 1), -- 看广告
(2, 5, 8, NULL, 1),  -- 阅读内容
(2, 9, 9, NULL, 1),  -- 看短剧

-- 关卡后场景 - 显示短视频任务
(3, 9, 10, 1, 1);    -- 看短剧(固定第一位)
```

---

## 🔍 总结

当前架构**缺少场景(Scene)这一核心概念**，导致：
- ❌ 积分墙、场景、任务三者的关系不清晰
- ❌ 无法实现场景化营销
- ❌ 运营策略灵活性差

**强烈建议**采用方案B，新增4张关系表，实现：
- ✅ 清晰的三层关系: 积分墙 → 场景 → 任务
- ✅ 灵活的场景化配置
- ✅ 完善的数据统计分析
- ✅ 高性能的查询优化

**预计开发周期**: 5个工作日
**预计收益**: 转化率提升20%+，用户体验显著改善

---

**创建时间**: 2025-10-19  
**文档版本**: v1.0  
**建议优先级**: ⭐⭐⭐⭐⭐ 高优先级
