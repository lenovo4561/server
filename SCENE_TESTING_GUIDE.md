# 场景管理功能 - 完整测试指南

## 📋 功能概述

场景管理系统已完整实现,包括:
- ✅ 后端 API (Models + Services + Controllers + Routes)
- ✅ 前端管理界面 (Vue + Element UI)
- ✅ 完整的 CRUD 功能
- ✅ 场景-任务关联配置
- ✅ 客户端配置获取 API

## 🚀 快速开始

### 1. 启动后端服务器

```powershell
cd d:\Desktop\jifen\server
npm run dev
```

后端服务运行在: http://localhost:3000

### 2. 启动前端管理界面

```powershell
cd d:\Desktop\jifen\vue-admin-template
npm run dev
```

前端管理界面运行在: http://localhost:9528

### 3. 登录系统

访问 http://localhost:9528/login
- 使用现有的管理员账号登录

### 4. 访问场景管理页面

登录后,在左侧菜单中:
**积分墙管理 > 场景管理**

---

## 🧪 测试场景

### 场景 1: 查看预置场景

**步骤:**
1. 进入场景管理页面
2. 查看列表中的 6 个预置场景:
   - `app_launch` - 应用启动场景
   - `main_menu` - 主菜单场景
   - `after_level` - 关卡结束场景
   - `store` - 商店页面场景
   - `settings` - 设置页面场景
   - `before_exit` - 退出前场景

**预期结果:**
- ✅ 显示所有预置场景
- ✅ 显示场景的基本信息(ID、代码、名称、触发频率、展示类型、优先级、状态)

---

### 场景 2: 创建新场景

**步骤:**
1. 点击"新建场景"按钮
2. 填写表单:
   ```
   所属应用: 选择一个应用
   场景代码: custom_scene_1
   场景名称: 自定义测试场景
   场景描述: 这是一个测试场景
   触发条件: 用户完成特定操作时触发
   触发频率: 每天一次
   展示类型: 弹窗
   优先级: 150
   状态: 激活
   配置信息: {"showCloseButton": true, "autoClose": false}
   ```
3. 点击"确定"

**预期结果:**
- ✅ 创建成功提示
- ✅ 列表中显示新创建的场景
- ✅ 数据库中插入了新记录

**API 测试 (可选):**
```bash
# 使用 server/api-test-scenes.http 中的测试
POST http://localhost:3000/api/admin/scenes
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "appId": 1,
  "code": "custom_scene_1",
  "name": "自定义测试场景",
  "description": "这是一个测试场景",
  "triggerCondition": "用户完成特定操作时触发",
  "triggerFrequency": "daily",
  "displayType": "popup",
  "priority": 150,
  "status": "active",
  "config": {
    "showCloseButton": true,
    "autoClose": false
  }
}
```

---

### 场景 3: 编辑场景

**步骤:**
1. 在列表中找到刚创建的场景
2. 点击"编辑"按钮
3. 修改信息:
   ```
   场景名称: 自定义测试场景（已更新）
   优先级: 200
   ```
4. 点击"确定"

**预期结果:**
- ✅ 更新成功提示
- ✅ 列表中显示更新后的信息

---

### 场景 4: 为场景配置任务 ⭐核心功能

**步骤:**
1. 在列表中选择一个场景(例如: `app_launch`)
2. 点击"配置任务"按钮
3. 在弹出的对话框中:
   - 选择任务: 从下拉列表中选择一个任务
   - 设置优先级: 100
   - 设置位置: 1
   - 设置权重: 10
4. 点击"添加"按钮

**预期结果:**
- ✅ 添加成功提示
- ✅ 任务列表中显示新添加的任务
- ✅ 显示任务的详细信息(名称、奖励积分、优先级、位置、权重)

**继续添加更多任务:**
5. 重复步骤 3-4,添加 2-3 个任务
6. 观察任务列表的排序(按 position ASC, priority DESC)

---

### 场景 5: 调整任务优先级和位置

**步骤:**
1. 在任务配置对话框中
2. 修改某个任务的优先级/位置/权重(直接在表格中修改)
3. 观察自动保存

**预期结果:**
- ✅ 修改后自动保存
- ✅ 显示更新成功提示
- ✅ 任务列表重新排序

---

### 场景 6: 从场景中移除任务

**步骤:**
1. 在任务配置对话框中
2. 点击某个任务的"移除"按钮
3. 确认删除

**预期结果:**
- ✅ 移除成功提示
- ✅ 任务从列表中消失

---

### 场景 7: 切换场景状态

**步骤:**
1. 在场景列表中
2. 点击某个场景的状态开关(激活/停用)

**预期结果:**
- ✅ 状态立即切换
- ✅ 显示更新成功提示
- ✅ 数据库中状态已更新

---

### 场景 8: 删除场景

**步骤:**
1. 在列表中选择之前创建的测试场景
2. 点击"删除"按钮
3. 确认删除

**预期结果:**
- ✅ 删除成功提示
- ✅ 场景从列表中消失
- ✅ 数据库中记录已删除

---

### 场景 9: 客户端 API 测试 ⭐⭐核心

**目的:** 测试客户端获取场景配置的 API (无需认证)

**步骤:**

#### 方法 1: 使用浏览器直接访问
```
http://localhost:3000/api/client/scenes/app_launch/config?appId=1
```

#### 方法 2: 使用 Node.js 测试脚本
```powershell
cd d:\Desktop\jifen\server
node test-scene-api.js
```

#### 方法 3: 使用 HTTP 文件测试
打开 `server/api-test-scenes.http`,执行:
```
GET http://localhost:3000/api/client/scenes/app_launch/config?appId=1
```

**预期响应:**
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "scene": {
      "id": 1,
      "code": "app_launch",
      "name": "应用启动场景",
      "description": "用户启动应用时展示积分墙",
      "displayType": "popup",
      "priority": 500,
      "config": {
        "showCloseButton": true,
        "autoClose": false
      }
    },
    "offerwallConfig": {
      "id": 1,
      "name": "默认积分墙",
      "platform": "ios",
      "uiConfig": { ... }
    },
    "tasks": [
      {
        "relationId": 1,
        "sceneId": 1,
        "taskId": 1,
        "priority": 100,
        "position": 1,
        "weight": 10,
        "task": {
          "id": 1,
          "title": "任务名称",
          "description": "任务描述",
          "icon": "...",
          "rewardPoints": 100,
          "taskTypeId": 1
        }
      }
    ]
  }
}
```

**测试所有预置场景:**
- `app_launch` - 应用启动
- `main_menu` - 主菜单
- `after_level` - 关卡结束
- `store` - 商店
- `settings` - 设置
- `before_exit` - 退出前

---

## 📊 数据验证

### 检查数据库

```sql
-- 查看所有场景
SELECT * FROM scenes;

-- 查看场景-任务关联
SELECT 
  str.id,
  s.name AS scene_name,
  t.title AS task_title,
  str.priority,
  str.position,
  str.weight
FROM scene_task_relations str
JOIN scenes s ON str.sceneId = s.id
JOIN tasks t ON str.taskId = t.id
ORDER BY str.sceneId, str.position, str.priority DESC;

-- 查看积分墙-场景关联
SELECT 
  osr.id,
  oc.name AS offerwall_name,
  s.name AS scene_name,
  osr.displayStrategy,
  osr.displayCount
FROM offerwall_scene_relations osr
JOIN offerwall_configs oc ON osr.offerwallConfigId = oc.id
JOIN scenes s ON osr.sceneId = s.id;
```

---

## 🐛 常见问题排查

### 问题 1: 前端页面空白
**解决方案:**
1. 检查浏览器控制台是否有错误
2. 确认后端服务已启动
3. 检查 API 路径是否正确

### 问题 2: 获取不到应用列表
**解决方案:**
1. 确认数据库中有应用数据: `SELECT * FROM apps;`
2. 检查 `/api/points/app.js` 文件是否存在

### 问题 3: 添加任务时没有任务可选
**解决方案:**
1. 确认数据库中有任务数据: `SELECT * FROM tasks WHERE status = 1;`
2. 在任务管理页面创建一些任务

### 问题 4: 客户端 API 返回空数据
**解决方案:**
1. 检查场景是否已配置任务
2. 检查积分墙是否已关联到场景
3. 使用 SQL 验证数据:
```sql
-- 检查场景配置
SELECT * FROM scenes WHERE code = 'app_launch';

-- 检查场景任务
SELECT * FROM scene_task_relations WHERE sceneId = 1;

-- 检查积分墙关联
SELECT * FROM offerwall_scene_relations WHERE sceneId = 1;
```

---

## ✅ 测试检查清单

- [ ] 查看场景列表
- [ ] 创建新场景
- [ ] 编辑场景
- [ ] 删除场景
- [ ] 切换场景状态
- [ ] 为场景添加单个任务
- [ ] 为场景批量添加任务
- [ ] 调整任务优先级
- [ ] 从场景移除任务
- [ ] 客户端获取场景配置 API (app_launch)
- [ ] 客户端获取场景配置 API (main_menu)
- [ ] 客户端获取场景配置 API (after_level)
- [ ] 验证任务排序逻辑 (position ASC, priority DESC)
- [ ] 验证数据库数据一致性

---

## 🎯 核心功能验证

### 最关键的测试: 客户端场景配置 API

这是整个场景系统最核心的功能,移动客户端将使用这个 API 来获取特定场景下应该展示的任务列表。

**测试步骤:**
1. 为 `app_launch` 场景配置 3-5 个任务
2. 设置不同的优先级和位置
3. 调用客户端 API: `GET /api/client/scenes/app_launch/config?appId=1`
4. 验证返回的任务列表:
   - 是否按照正确的顺序排列(position ASC NULLS LAST, priority DESC)
   - 是否包含任务的完整信息
   - 是否包含积分墙的 UI 配置

**预期行为:**
- 客户端通过这个 API 可以获得:
  1. 场景的基本信息和展示配置
  2. 关联的积分墙 UI 配置
  3. 该场景下按优先级排序的任务列表
- 客户端根据返回的数据:
  1. 显示积分墙界面(使用 offerwallConfig.uiConfig)
  2. 展示任务列表(按照优先级和位置排序)
  3. 根据场景的 displayType 决定展示方式(弹窗/嵌入/全屏)

---

## 📝 API 端点总结

### 管理端 API (需要认证)

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/admin/scenes | 获取场景列表 |
| POST | /api/admin/scenes | 创建场景 |
| GET | /api/admin/scenes/:id | 获取场景详情 |
| PUT | /api/admin/scenes/:id | 更新场景 |
| DELETE | /api/admin/scenes/:id | 删除场景 |
| GET | /api/admin/scenes/:id/tasks | 获取场景任务列表 |
| POST | /api/admin/scenes/:id/tasks | 添加任务到场景 |
| PUT | /api/admin/scenes/:id/tasks/:taskId | 更新场景任务配置 |
| DELETE | /api/admin/scenes/:id/tasks/:taskId | 从场景移除任务 |
| GET | /api/admin/offerwalls/:id/scenes | 获取积分墙的场景列表 |
| POST | /api/admin/offerwalls/:id/scenes | 关联场景到积分墙 |
| DELETE | /api/admin/offerwalls/:id/scenes/:sceneId | 取消场景关联 |

### 客户端 API (无需认证)

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/client/scenes/:sceneCode/config | 获取场景配置和任务列表 |

---

## 🎉 完成标准

所有功能测试通过后,场景管理系统即可投入使用。移动客户端可以通过客户端 API 获取不同场景下的任务配置,实现精细化的任务推荐和展示。
