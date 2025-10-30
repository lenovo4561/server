# 任务开始次数统计功能

## 问题描述

之前的统计逻辑中，"开始次数"显示为 0，但"完成次数"有数据。这是因为：

- 用户打开 H5 页面但停留时间不足 15 秒时，系统没有记录这次打开行为
- 只有停留时间 >= 15 秒的访问才会被记录到 `analytics_page_views` 表
- 导致"开始次数"统计不准确

## 解决方案

### 1. 前端改进 (`H5/analytics.js`)

**修改前**：

```javascript
// 页面加载完成后才追踪
window.addEventListener("load", () => {
  this.trackPageView();
});
```

**修改后**：

```javascript
// 立即追踪页面浏览（不等待 load 事件）
this.trackPageView();

// 页面加载完成后记录加载完成事件
window.addEventListener("load", () => {
  this.track("page_loaded", {
    loadCompleteTime: Date.now() - this.pageLoadTime,
  });
});
```

**改进点**：

- 页面初始化时立即记录 `page_view`，确保每次打开都被统计
- 即使用户在页面加载前离开，也能记录这次访问

### 2. 后端改进 (`server/src/services/taskToken.service.ts`)

**修改内容**：

在 `verifyAndCompleteTask` 方法中，当时间不足 15 秒时：

```typescript
// 4. 验证时间差是否大于15秒
if (timeDiff < 15) {
  console.log(`[TaskToken] 时间不足: 需要15秒，当前${timeDiff}秒`);

  // ✅ 新增：记录任务开始行为到 analytics_page_views
  await this.recordTaskStart(userId, taskId, timeDiff);

  return {
    success: false,
    waiting: true,
    message: "任务未完成",
    remainingTime: 15 - timeDiff,
    userId: userId.toString(),
    taskId: taskId.toString(),
  };
}
```

**新增方法** `recordTaskStart`：

```typescript
/**
 * 记录任务开始行为（用于统计"开始次数"）
 * 当用户打开H5页面但停留时间不足15秒时，记录此次打开行为
 */
private async recordTaskStart(
  userId: string,
  taskId: number,
  stayDuration: number
): Promise<void> {
  // 生成会话ID
  const sessionId = `task_start_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  // 记录到 analytics_page_views 表
  // stay_duration < 15000 表示未完成，用于统计"开始次数"
  const sql = `
    INSERT INTO analytics_page_views (
      session_id, task_id, user_id, app_key,
      page_url, page_pathname, page_title,
      device_type, os_type, browser_type,
      stay_duration, view_time, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
  `;

  const params = [
    sessionId,
    taskId,
    userId,
    'TASK_START_RECORD', // 特殊标记
    '',
    '/task/start',
    '任务开始',
    'unknown',
    'unknown',
    'unknown',
    stayDuration * 1000, // 转换为毫秒
    Date.now(),
  ];

  await connection.query(sql, params);
}
```

## 统计逻辑

### 开始次数（总访问数）

```sql
SELECT COUNT(*) as total_visits
FROM analytics_page_views
WHERE task_id = ?
```

**说明**：所有记录都算作"开始次数"，包括停留时间不足 15 秒的

### 完成次数（停留 15 秒以上）

```sql
SELECT COUNT(*) as completed_count
FROM analytics_page_views
WHERE task_id = ?
  AND stay_duration >= 15000
```

**说明**：只统计停留时间 >= 15 秒的记录

### 完成率

```javascript
completion_rate = (completed_count / total_visits) * 100;
```

## 数据流程

### 场景 1：用户打开页面但未达到 15 秒

1. 用户点击任务 → 生成 token → 跳转 H5
2. H5 页面初始化时，`analytics.js` 立即上报 `page_view` 事件
3. 服务端记录到 `analytics_page_views` 表（此时 `stay_duration` 可能为 0 或很小）
4. 用户 < 15 秒离开 → 调用 `verifyAndCompleteTask` 验证 token
5. **✅ 新逻辑**：`recordTaskStart` 再次记录一条数据（`stay_duration < 15000`）
6. 返回 `waiting: true`，不发放奖励

**统计结果**：

- 开始次数：+1（记录了访问）
- 完成次数：+0（未达到 15 秒）

### 场景 2：用户完成任务（停留 >= 15 秒）

1. 用户点击任务 → 生成 token → 跳转 H5
2. H5 页面初始化时，`analytics.js` 立即上报 `page_view` 事件
3. 服务端记录到 `analytics_page_views` 表
4. 用户停留 >= 15 秒 → 调用 `verifyAndCompleteTask` 验证 token
5. 验证通过 → 更新 `user_task_records` → 发放奖励 → 回调 `film_api`
6. H5 页面离开时，`analytics.js` 上报 `page_leave` 事件，更新 `stay_duration`

**统计结果**：

- 开始次数：+1
- 完成次数：+1

## 关键改进点

1. **前端即时上报**：不等待 `window.load` 事件，页面初始化就上报
2. **后端补充记录**：时间不足 15 秒时，也记录一次打开行为
3. **双重保障**：确保每次打开都被统计到"开始次数"
4. **不影响奖励**：只是增加统计记录，不影响原有的奖励发放逻辑

## 测试验证

### 测试步骤

1. 启动 server 服务：`npm run dev`
2. 打开 H5 任务页面
3. 在 < 15 秒内离开
4. 查询 `analytics_page_views` 表，应该有新记录
5. 检查仪表盘，"开始次数"应该增加

### SQL 查询

```sql
-- 查看某个任务的所有访问记录
SELECT
  id,
  session_id,
  task_id,
  user_id,
  stay_duration,
  CASE
    WHEN stay_duration >= 15000 THEN '已完成'
    ELSE '未完成'
  END as status,
  created_at
FROM analytics_page_views
WHERE task_id = 17
ORDER BY created_at DESC
LIMIT 10;

-- 统计开始次数和完成次数
SELECT
  task_id,
  COUNT(*) as start_count,
  SUM(CASE WHEN stay_duration >= 15000 THEN 1 ELSE 0 END) as complete_count,
  CONCAT(
    ROUND(
      SUM(CASE WHEN stay_duration >= 15000 THEN 1 ELSE 0 END) * 100.0 / COUNT(*),
      2
    ),
    '%'
  ) as completion_rate
FROM analytics_page_views
WHERE task_id = 17
GROUP BY task_id;
```

## 注意事项

1. **去重问题**：同一用户可能多次打开页面，每次都会被记录
2. **session_id**：使用唯一的 session_id 来区分不同的访问
3. **app_key 标记**：使用 `TASK_START_RECORD` 作为特殊标记，方便识别这类记录
4. **错误处理**：`recordTaskStart` 方法不抛出错误，避免影响主流程

## 相关文件

- `H5/analytics.js` - 前端埋点 SDK
- `server/src/services/taskToken.service.ts` - 任务验证服务
- `server/src/services/analytics.service.ts` - 数据分析服务
- `vue-ele-temp/src/views/points/dashboard/index.vue` - 仪表盘页面
