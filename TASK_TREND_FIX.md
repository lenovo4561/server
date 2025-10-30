# 任务趋势统计修复说明

## 问题原因

图表显示"开始次数"为 0 的根本原因：

1. ✅ **数据记录正常**：`analytics_page_views` 表中有正确的数据

   - 包括 < 15 秒的未完成记录
   - 包括 >= 15 秒的已完成记录

2. ❌ **统计表未更新**：`task_statistics` 表的 `start_count` 字段全是 0

   - 该表是聚合统计表，需要定时任务更新
   - 但定时任务可能未运行或逻辑有问题

3. ❌ **API 查询错误的表**：`getTaskTrend` API 查询的是 `task_statistics` 表
   - 而不是查询实时的 `analytics_page_views` 表
   - 导致返回的开始次数都是 0

## 解决方案

### 修改 `statistics.service.ts` 的 `getTaskTrend` 方法

**修改前**：查询 `task_statistics` 表（聚合表，数据可能不准确）

```typescript
const statistics = await TaskStatistic.findAll({
  where,
  attributes: [
    "date",
    [sequelize.fn("SUM", sequelize.col("start_count")), "starts"],
    [sequelize.fn("SUM", sequelize.col("complete_count")), "completes"],
    // ...
  ],
  group: ["date"],
  order: [["date", "ASC"]],
  raw: true,
});
```

**修改后**：直接查询 `analytics_page_views` 表（实时数据，准确）

```typescript
// ✅ 直接从 analytics_page_views 表查询实时数据
const connection = await pool.getConnection();

try {
  let sql = `
    SELECT 
      DATE(created_at) as date,
      ${taskId ? "task_id," : ""}
      COUNT(*) as start_count,
      SUM(CASE WHEN stay_duration >= 15000 THEN 1 ELSE 0 END) as complete_count
    FROM analytics_page_views
    WHERE task_id IS NOT NULL
      AND created_at >= ?
      AND created_at <= ?
      ${taskId ? "AND task_id = ?" : ""}
    GROUP BY DATE(created_at) ${taskId ? ", task_id" : ""}
    ORDER BY date ASC
  `;

  const sqlParams = [startDate, endDate];
  if (taskId) sqlParams.push(taskId);

  const [statistics]: any = await connection.query(sql, sqlParams);

  // 转换为前端需要的格式
  const dates: string[] = [];
  const startCounts: number[] = [];
  const completeCounts: number[] = [];

  statistics.forEach((stat: any) => {
    dates.push(stat.date);
    startCounts.push(parseInt(stat.start_count) || 0);
    completeCounts.push(parseInt(stat.complete_count) || 0);
  });

  return {
    dates,
    startCounts,
    completeCounts,
  };
} catch (error) {
  console.error("[StatisticsService] 获取任务趋势失败:", error);
  throw error;
} finally {
  connection.release();
}
```

### 添加必要的导入

在文件顶部添加：

```typescript
import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

// 创建MySQL连接池（用于原生SQL查询）
const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: parseInt(process.env.DB_PORT || "3306"),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "13249709366",
  database: process.env.DB_NAME || "jifen",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});
```

## 数据验证

### 1. 检查 analytics_page_views 表

```sql
SELECT
  DATE(created_at) as date,
  task_id,
  COUNT(*) as start_count,
  SUM(CASE WHEN stay_duration >= 15000 THEN 1 ELSE 0 END) as complete_count
FROM analytics_page_views
WHERE task_id IS NOT NULL
  AND created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
GROUP BY DATE(created_at), task_id
ORDER BY date DESC, task_id;
```

### 2. 对比 task_statistics 表

```sql
SELECT
  date,
  task_id,
  start_count,
  complete_count
FROM task_statistics
WHERE date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
ORDER BY date DESC, task_id;
```

## 测试结果

运行测试脚本验证：

```bash
cd server
node test_task_trend_api.js
```

**预期输出**：

```
=== 直接查询数据库验证 ===

数据库查询结果：

Mon Oct 27 2025:
  开始次数: 3
  完成次数: 2
---
Wed Oct 29 2025:
  开始次数: 12
  完成次数: 6
---
```

## 修复的完整流程

### 1. H5 页面打开时立即记录

**修改**：`H5/analytics.js`

- 页面初始化时立即调用 `trackPageView()`
- 不等待 `window.load` 事件

### 2. Redis 验证时记录未完成的打开

**修改**：`server/src/services/taskToken.service.ts`

- 在 `verifyAndCompleteTask` 方法中
- 当时间 < 15 秒时，调用 `recordTaskStart()`
- 记录到 `analytics_page_views` 表

### 3. 统计 API 直接查询实时数据

**修改**：`server/src/services/statistics.service.ts`

- `getTaskTrend` 方法改为直接查询 `analytics_page_views`
- 不再依赖 `task_statistics` 聚合表

## 优势

1. **实时性**：直接查询 `analytics_page_views` 表，数据实时准确
2. **简化维护**：不需要维护定时任务来更新 `task_statistics`
3. **数据一致**：避免聚合表与原始表数据不一致的问题
4. **灵活性**：可以随时调整统计规则（如修改完成时间阈值）

## 注意事项

1. **性能考虑**：`analytics_page_views` 表数据量大时，查询可能较慢

   - 建议：在 `(task_id, created_at)` 上创建索引
   - 或者：只查询最近一定时间范围的数据

2. **task_statistics 表**：仍然可以保留用于其他统计需求
   - 但需要修复其数据更新逻辑
   - 或者作为历史数据归档表

## 相关文件

- ✅ `server/src/services/statistics.service.ts` - 修改统计查询逻辑
- ✅ `server/src/services/taskToken.service.ts` - 记录任务开始行为
- ✅ `H5/analytics.js` - 前端即时上报
- 📝 `server/check_task_start_records.js` - 验证脚本
- 📝 `server/check_task_statistics.js` - 对比脚本
- 📝 `server/test_task_trend_api.js` - API 测试脚本
