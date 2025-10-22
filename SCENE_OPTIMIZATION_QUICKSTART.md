# 场景化优化 - 快速实施指南

## 📋 现状分析

### 当前问题
```
积分墙 (offerwall_configs) 
  ↓ positions字段: ["app_launch", "main_menu"]  ❌ JSON字段,无法关联
任务 (tasks)  ❌ 完全独立,无场景概念
```

### 优化后
```
积分墙 (offerwall_configs)
  ↓ offerwall_scene_relations (关系表)
场景 (scenes) ✅ 独立表
  ↓ scene_task_relations (关系表)
任务 (tasks) ✅ 支持场景化展示
```

---

## 🚀 快速实施

### Step 1: 执行SQL迁移脚本
```bash
mysql -u root -p jifen < server/database/scene_optimization_migration.sql
```

### Step 2: 验证数据
```sql
-- 查看新创建的表
SHOW TABLES LIKE '%scene%';

-- 查看场景数据
SELECT * FROM scenes;

-- 查看场景-任务关系
SELECT 
  s.name AS 场景, 
  t.title AS 任务, 
  str.priority AS 优先级
FROM scene_task_relations str
JOIN scenes s ON str.scene_id = s.id
JOIN tasks t ON str.task_id = t.id;
```

### Step 3: 调整配置
```sql
-- 如果需要调整某个场景的任务列表
-- 示例: 为"应用启动"场景添加新任务
INSERT INTO scene_task_relations (scene_id, task_id, priority, status)
VALUES (
  (SELECT id FROM scenes WHERE code = 'app_launch' LIMIT 1),
  10,  -- 任务ID
  10,  -- 优先级
  1    -- 启用
);
```

---

## 🎯 核心业务场景

### 场景1: 客户端获取任务列表
```javascript
// 旧API (不推荐)
GET /api/client/tasks?app_id=1&platform=iOS

// 新API (推荐)
GET /api/client/scenes/{scene_code}/tasks?app_id=1&platform=iOS

// 响应示例
{
  "code": 200,
  "data": {
    "scene": {
      "code": "app_launch",
      "name": "应用启动",
      "display_type": "popup"
    },
    "offerwall_config": {
      "theme": "clean",
      "title_color": "#333333",
      "ad_button_color": "#999999"
      // ... 其他UI配置
    },
    "tasks": [
      {
        "id": 1,
        "title": "绑定邮箱",
        "reward_points": 20,
        "priority": 10
      },
      {
        "id": 2,
        "title": "账号登录", 
        "reward_points": 150,
        "priority": 9
      }
    ]
  }
}
```

### 场景2: 管理后台配置场景任务
```javascript
// 管理员为"商店场景"配置任务
POST /api/admin/scenes/{scene_id}/tasks

{
  "task_ids": [5, 8, 12, 15],  // 要显示的任务ID
  "priorities": [10, 8, 6, 4],  // 对应的优先级
  "positions": [1, null, null, null]  // 第一个任务固定在第1位
}
```

---

## 📊 数据表关系

### 新增的4张表

#### 1. scenes (场景表)
```sql
主键: id
外键: app_id → apps.id
核心字段:
  - code: 场景编码 (app_launch, main_menu等)
  - name: 场景名称
  - trigger_frequency: 触发频率 (always/once/daily)
  - display_type: 展示类型 (popup/embedded/fullscreen)
```

#### 2. offerwall_scene_relations (积分墙-场景关系表)
```sql
主键: id
外键: 
  - offerwall_config_id → offerwall_configs.id
  - scene_id → scenes.id
核心字段:
  - display_count: 显示任务数量
  - display_strategy: 展示策略 (priority/random/rotation)
```

#### 3. scene_task_relations (场景-任务关系表)
```sql
主键: id
外键:
  - scene_id → scenes.id
  - task_id → tasks.id
核心字段:
  - priority: 优先级 (数字越大越靠前)
  - position: 固定位置 (1-N, NULL表示自动排序)
  - weight: 权重 (用于随机展示)
```

#### 4. user_scene_records (用户场景行为表)
```sql
主键: id
外键:
  - user_id → users.id
  - scene_id → scenes.id
  - task_clicked → tasks.id
核心字段:
  - action_type: 行为类型 (view/click/close/complete)
  - stay_duration: 停留时长(秒)
```

---

## 🔍 常用查询

### 查询1: 获取场景的任务列表(按优先级排序)
```sql
SELECT 
  t.id,
  t.title,
  t.reward_points,
  str.priority,
  str.position
FROM scene_task_relations str
JOIN tasks t ON str.task_id = t.id
WHERE str.scene_id = ?
  AND str.status = 1
  AND t.status = 1
ORDER BY 
  str.position ASC,  -- 固定位置优先
  str.priority DESC,  -- 然后按优先级
  t.reward_points DESC  -- 最后按奖励积分
LIMIT 10;
```

### 查询2: 获取积分墙配置及其场景
```sql
SELECT 
  oc.id AS offerwall_id,
  oc.name AS offerwall_name,
  oc.theme,
  s.code AS scene_code,
  s.name AS scene_name,
  osr.display_count
FROM offerwall_configs oc
JOIN offerwall_scene_relations osr ON oc.id = osr.offerwall_config_id
JOIN scenes s ON osr.scene_id = s.id
WHERE oc.app_id = ?
  AND oc.status = 2  -- 已锁定(发布)
  AND osr.status = 1
  AND s.status = 1;
```

### 查询3: 统计场景转化率
```sql
SELECT 
  s.name AS 场景名称,
  COUNT(DISTINCT CASE WHEN usr.action_type = 'view' THEN usr.user_id END) AS 浏览用户数,
  COUNT(DISTINCT CASE WHEN usr.action_type = 'click' THEN usr.user_id END) AS 点击用户数,
  COUNT(DISTINCT CASE WHEN usr.action_type = 'complete' THEN usr.user_id END) AS 完成用户数,
  ROUND(
    COUNT(DISTINCT CASE WHEN usr.action_type = 'click' THEN usr.user_id END) * 100.0 / 
    NULLIF(COUNT(DISTINCT CASE WHEN usr.action_type = 'view' THEN usr.user_id END), 0),
    2
  ) AS 点击率,
  ROUND(
    COUNT(DISTINCT CASE WHEN usr.action_type = 'complete' THEN usr.user_id END) * 100.0 / 
    NULLIF(COUNT(DISTINCT CASE WHEN usr.action_type = 'click' THEN usr.user_id END), 0),
    2
  ) AS 完成率
FROM scenes s
LEFT JOIN user_scene_records usr ON s.id = usr.scene_id
WHERE s.app_id = ?
  AND usr.date >= CURDATE() - INTERVAL 7 DAY
GROUP BY s.id, s.name
ORDER BY 点击率 DESC;
```

---

## ⚙️ 后端开发要点

### 需要新增的API

#### 1. 场景管理API
```typescript
// GET /api/admin/scenes - 获取场景列表
// POST /api/admin/scenes - 创建场景
// PUT /api/admin/scenes/:id - 更新场景
// DELETE /api/admin/scenes/:id - 删除场景
```

#### 2. 积分墙-场景关系API
```typescript
// POST /api/admin/offerwall-configs/:id/scenes - 关联场景
// DELETE /api/admin/offerwall-configs/:id/scenes/:sceneId - 取消关联
```

#### 3. 场景-任务关系API
```typescript
// POST /api/admin/scenes/:id/tasks - 批量添加任务
// PUT /api/admin/scenes/:id/tasks/:taskId - 更新任务优先级
// DELETE /api/admin/scenes/:id/tasks/:taskId - 移除任务
```

#### 4. 客户端场景API (最重要)
```typescript
// GET /api/client/scenes/:sceneCode/config - 获取场景配置和任务列表
interface Response {
  scene: Scene;
  offerwall_config: OfferwallConfig;
  tasks: Task[];
}
```

#### 5. 场景行为追踪API
```typescript
// POST /api/client/scenes/:sceneCode/track - 记录用户行为
{
  action_type: 'view' | 'click' | 'close' | 'complete',
  task_id?: number,
  stay_duration?: number
}
```

---

## 🎨 前端开发要点

### 新增页面

#### 1. 场景管理页面
```
路径: /points/scenes
功能:
  - 场景列表展示
  - 创建/编辑场景
  - 配置场景触发条件
  - 预览场景效果
```

#### 2. 积分墙-场景配置页面
```
路径: /points/offerwall/:id/scenes
功能:
  - 选择关联的场景
  - 配置每个场景显示的任务数量
  - 设置展示策略(优先级/随机)
```

#### 3. 场景-任务配置页面
```
路径: /points/scenes/:id/tasks
功能:
  - 从任务池选择任务
  - 拖拽调整任务顺序
  - 设置任务优先级
  - 固定任务位置
```

#### 4. 场景数据分析页面
```
路径: /points/scenes/analytics
功能:
  - 场景浏览量/点击率/转化率
  - 不同场景的任务表现对比
  - 用户行为热力图
```

---

## 📈 运营策略示例

### 策略1: 新手引导
```sql
-- 应用启动场景 - 只显示新手任务
UPDATE scene_task_relations SET status = 0 
WHERE scene_id = (SELECT id FROM scenes WHERE code = 'app_launch');

INSERT INTO scene_task_relations (scene_id, task_id, priority, position, status)
SELECT 
  (SELECT id FROM scenes WHERE code = 'app_launch'),
  id,
  10,
  ROW_NUMBER() OVER (ORDER BY reward_points DESC),
  1
FROM tasks WHERE is_newbie = 1;
```

### 策略2: 高转化场景
```sql
-- 关卡后场景 - 显示高奖励视频任务
INSERT INTO scene_task_relations (scene_id, task_id, priority, position)
VALUES (
  (SELECT id FROM scenes WHERE code = 'after_level'),
  (SELECT id FROM tasks WHERE task_type_id = (SELECT id FROM task_types WHERE code = 'video') LIMIT 1),
  10,
  1  -- 固定在第1位
);
```

### 策略3: A/B测试
```sql
-- 创建两个商店场景变体
INSERT INTO scenes (app_id, code, name, description)
VALUES 
  (1, 'store_variant_a', '商店-变体A', '高积分任务'),
  (1, 'store_variant_b', '商店-变体B', '多任务类型');

-- 分别配置不同的任务列表
-- ...

-- 通过用户行为数据对比转化率
```

---

## ✅ 验收标准

### 数据层
- [x] 4张新表创建成功
- [x] 外键约束正确
- [x] 索引创建完成
- [x] 基础场景数据初始化

### 业务层
- [ ] 场景CRUD API实现
- [ ] 积分墙-场景关系API实现
- [ ] 场景-任务关系API实现
- [ ] 客户端场景API实现
- [ ] 用户行为追踪API实现

### 前端层
- [ ] 场景管理页面完成
- [ ] 积分墙配置集成场景选择
- [ ] 场景任务配置页面完成
- [ ] 场景数据分析Dashboard

### 测试层
- [ ] 单元测试覆盖率 > 80%
- [ ] API集成测试通过
- [ ] 端到端测试通过
- [ ] 性能测试: 查询响应 < 100ms

---

## 🎯 下一步行动

### 立即执行
```bash
# 1. 执行SQL迁移
cd d:\Desktop\jifen\server
mysql -u root -p jifen < database/scene_optimization_migration.sql

# 2. 验证数据
mysql -u root -p jifen -e "SELECT COUNT(*) FROM scenes;"

# 3. 重启后端服务
npm run dev
```

### 后续开发
1. **Day 1-2**: 创建Scene相关Model, Service, Controller
2. **Day 3-4**: 开发场景管理API和关系表API
3. **Day 5**: 修改客户端API,集成场景逻辑
4. **Day 6-7**: 前端页面开发
5. **Day 8**: 测试和优化

---

**文档版本**: v1.0  
**创建时间**: 2025-10-19  
**预计工期**: 8个工作日  
**优先级**: ⭐⭐⭐⭐⭐
