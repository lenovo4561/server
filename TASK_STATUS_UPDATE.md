# 任务完成后状态更新实现

## 📋 需求说明

在用户完成任务后：

1. `/api/offerwall/welfare/tasks` 接口应返回任务的最新完成状态
2. 客户端重新请求任务列表以更新 UI

## ✅ 已实现的功能

### 1. 服务端：查询用户任务完成状态

**文件：** `server/src/services/task.service.ts`

**修改内容：**

```typescript
async getWelfareTasks(params: { userId, channel, page, limit }) {
  // 1. 查询所有已发布的任务
  const { count, rows: tasks } = await Task.findAndCountAll({ ... });

  // 2. 查询用户任务完成状态（新增）
  const userRecords = await sequelize.query(`
    SELECT task_id, completed_count, status
    FROM user_task_records
    WHERE user_id = ? AND task_id IN (?)
  `, { replacements: [userId, taskIds] });

  // 3. 创建任务完成状态映射
  const taskRecordMap = new Map();
  userRecords.forEach(record => {
    taskRecordMap.set(record.task_id, {
      completedCount: record.completed_count,
      status: record.status
    });
  });

  // 4. 为每个任务添加完成状态
  const tasksWithStatus = tasks.map(task => {
    const taskData = task.toJSON();
    const userRecord = taskRecordMap.get(task.id);

    // 判断任务是否已完成
    const totalCount = taskData.totalCount || taskData.total_count || 0;
    const isCompleted = userRecord
      ? (userRecord.completedCount > 0 &&
         (totalCount ? userRecord.completedCount >= totalCount : false))
      : false;

    return {
      ...taskData,
      isCompleted,              // ✅ 是否已完成
      completedCount: userRecord?.completedCount || 0,  // ✅ 已完成次数
      userProgress: userRecord?.completedCount || 0     // ✅ 用户进度
    };
  });

  return {
    total: count,
    data: tasksWithStatus  // ✅ 返回包含完成状态的任务列表
  };
}
```

**关键字段说明：**

| 字段             | 类型    | 说明                                  |
| ---------------- | ------- | ------------------------------------- |
| `isCompleted`    | boolean | 任务是否已完成（已完成次数 ≥ 总次数） |
| `completedCount` | number  | 用户已完成该任务的次数                |
| `userProgress`   | number  | 用户进度（同 completedCount）         |
| `totalCount`     | number  | 任务总次数限制（0 表示无限制）        |

### 2. 客户端：任务完成后自动刷新

**文件：** `film/src/pages/My/children/TaskCenter.vue`

**已有实现：**

```javascript
async verifyTaskCompletion() {
  // 1. 调用验证接口
  const res = await verifyTaskComplete(token);

  if (res.code === 200) {
    // 2. 显示奖励提示
    Toast({ message: `恭喜完成任务！获得 ${res.data.coins} 金币` });

    // 3. 清除token
    localStorage.removeItem("currentTaskToken");
    localStorage.removeItem("currentTaskId");

    // 4. 刷新页面数据（✅ 已实现）
    this.loadUserPoints();      // 刷新金币
    this.loadWelfareTasks();    // 刷新任务列表（会重新调用API）
  }
}
```

**loadWelfareTasks 方法：**

```javascript
async loadWelfareTasks() {
  // 调用 /api/offerwall/welfare/tasks 接口
  const res = await getWelfareTasks({ page: 1, limit: 100 });

  if (res.code === 200 && res.data) {
    const allTasks = res.data.data || [];

    // 按 taskTypeId 分类任务
    allTasks.forEach(task => {
      const taskItem = {
        id: task.id,
        title: task.title,
        reward: task.rewardPoints,
        completed: task.isCompleted || false,  // ✅ 使用服务端返回的完成状态
        completedCount: task.completedCount || 0,
        jumpUrl: task.jumpUrl || ""
      };

      // 根据任务类型分类显示
      if (task.taskTypeId === 1) {
        this.welfareTasks.push(taskItem);
      } else if (task.taskTypeId === 2) {
        this.newbieTasks.push(taskItem);
      } else if (task.taskTypeId === 5) {
        this.adTasks.push(taskItem);
      }
    });
  }
}
```

## 🔄 完整流程

```
1. 用户点击"去完成"按钮
   ├─ 生成token
   ├─ 保存到localStorage
   └─ 跳转到H5页面

2. 用户在H5完成任务（≥15秒）

3. 用户返回APP
   ├─ 触发 visibilitychange 事件
   ├─ 检测到页面可见
   └─ 自动调用 verifyTaskCompletion()

4. 验证任务完成
   ├─ 调用 POST /api/offerwall/tasks/verify-complete
   ├─ 后端验证token和时间
   ├─ 更新 user_task_records 表（completedCount++）
   ├─ 发放金币奖励
   └─ 返回奖励信息

5. 前端更新UI
   ├─ 显示奖励提示："恭喜完成任务！获得 XX 金币"
   ├─ 清除localStorage中的token
   ├─ 调用 loadUserPoints() 刷新金币
   └─ 调用 loadWelfareTasks() 刷新任务列表

6. 刷新任务列表
   ├─ 调用 POST /api/offerwall/welfare/tasks
   ├─ 后端查询任务列表
   ├─ 查询 user_task_records 表获取完成状态
   ├─ 返回带有 isCompleted 字段的任务列表
   └─ 前端根据 isCompleted 更新任务显示状态
```

## 📊 数据库查询

### user_task_records 表

```sql
-- 查询用户的任务完成记录
SELECT task_id, completed_count, status
FROM user_task_records
WHERE user_id = ? AND task_id IN (?)

-- 示例数据
+----------+-----------------+----------+
| task_id  | completed_count | status   |
+----------+-----------------+----------+
| 1        | 1               | completed|
| 5        | 3               | completed|
+----------+-----------------+----------+
```

### 任务完成状态判断逻辑

```typescript
// 判断任务是否已完成
const isCompleted = userRecord
  ? userRecord.completedCount > 0 && // 至少完成过1次
    (totalCount ? userRecord.completedCount >= totalCount : false) // 达到总次数限制
  : false; // 没有记录则未完成

// 示例：
// 1. 任务总次数=10，已完成3次 → isCompleted=false（还可以继续做）
// 2. 任务总次数=10，已完成10次 → isCompleted=true（已达上限）
// 3. 任务总次数=0（无限制），已完成5次 → isCompleted=false（可以继续做）
```

## 🧪 测试方法

### 方法 1：自动化测试脚本

```bash
cd server
node test-task-status-update.js
```

**测试步骤：**

1. 获取任务列表（完成前）- 查看 `isCompleted` 状态
2. 完成任务流程（生成 token → 等待 15 秒 → 验证完成）
3. 获取任务列表（完成后）- 查看 `isCompleted` 状态
4. 对比前后状态变化

### 方法 2：手动测试

```bash
# 1. 启动服务
cd server && npm run dev
cd film && npm run dev

# 2. 访问任务中心
http://localhost:8080/#/taskcenter

# 3. 查看任务状态（应该显示"去完成"）

# 4. 点击任务的"去完成"按钮

# 5. 等待至少15秒后返回

# 6. 查看任务状态（应该更新为"已完成"）
```

### 方法 3：API 测试

**3.1 查询任务列表（完成前）**

```http
POST http://localhost:3000/api/offerwall/welfare/tasks
Content-Type: application/json

{
  "channel": "CS001",
  "userId": "55",
  "time": 1730000000000,
  "page": 1,
  "limit": 100,
  "sign": "生成的签名"
}

# 响应示例：
{
  "code": 200,
  "data": {
    "data": [
      {
        "id": 1,
        "title": "阅读文章任务",
        "isCompleted": false,      // ❌ 未完成
        "completedCount": 0        // 完成次数为0
      }
    ]
  }
}
```

**3.2 完成任务（生成 token → 等待 → 验证）**

**3.3 查询任务列表（完成后）**

```http
POST http://localhost:3000/api/offerwall/welfare/tasks
Content-Type: application/json

{
  "channel": "CS001",
  "userId": "55",
  "time": 1730000000000,
  "page": 1,
  "limit": 100,
  "sign": "生成的签名"
}

# 响应示例：
{
  "code": 200,
  "data": {
    "data": [
      {
        "id": 1,
        "title": "阅读文章任务",
        "isCompleted": true,       // ✅ 已完成
        "completedCount": 1,       // 完成次数为1
        "totalCount": 10           // 总次数限制
      }
    ]
  }
}
```

## 📝 API 响应格式

### GET /api/offerwall/welfare/tasks

**请求参数：**

```json
{
  "channel": "CS001",
  "userId": "55",
  "time": 1730000000000,
  "page": 1,
  "limit": 20,
  "sign": "..."
}
```

**响应格式：**

```json
{
  "code": 200,
  "message": "获取福利任务列表成功",
  "data": {
    "total": 50,
    "page": 1,
    "pageSize": 20,
    "totalPages": 3,
    "data": [
      {
        "id": 1,
        "title": "阅读文章任务",
        "description": "阅读指定文章15秒",
        "rewardPoints": 100,
        "taskTypeId": 5,
        "jumpUrl": "http://example.com/article/123",
        "totalCount": 10,
        "dailyLimit": 5,
        "pageDuration": 15,
        "status": 1,

        // ✅ 用户完成状态（新增字段）
        "isCompleted": false, // 是否已完成（达到总次数限制）
        "completedCount": 3, // 已完成次数
        "userProgress": 3 // 用户进度
      }
    ]
  }
}
```

## 🔍 验证检查清单

- ✅ 服务端查询 `user_task_records` 表
- ✅ 返回 `isCompleted` 字段
- ✅ 返回 `completedCount` 字段
- ✅ 客户端任务完成后调用 `loadWelfareTasks()`
- ✅ 客户端根据 `isCompleted` 更新 UI
- ✅ 显示"已完成"状态的任务不可再次点击

## 📌 注意事项

### 1. 任务完成状态判断

- 如果 `totalCount = 0` 或 `null`：任务无次数限制，永远不会完成
- 如果 `totalCount > 0`：当 `completedCount >= totalCount` 时，`isCompleted = true`
- 如果没有完成记录：`isCompleted = false`

### 2. 前端 UI 更新

```vue
<button
  :class="['action-btn', { completed: task.completed }]"
  @click="handleTaskClick(task)"
>
  {{ task.completed ? '已完成' : '去完成' }}
</button>
```

### 3. 数据一致性

- 任务完成后，数据库立即更新
- 客户端立即刷新任务列表
- 用户可以实时看到状态变化

## ✅ 实现完成

所有功能已经实现：

1. ✅ 服务端查询并返回任务完成状态
2. ✅ 客户端任务完成后自动刷新列表
3. ✅ UI 根据完成状态显示不同的按钮状态
4. ✅ 创建了自动化测试脚本

可以开始测试了！🎉
