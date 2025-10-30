# 广告收益 CSV 自动导入服务配置指南

## 🎯 功能概述

定时扫描 `server/public/csv` 目录下的 CSV 文件，自动导入广告收益数据到数据库。

## 📋 工作原理

1. **定时扫描**：按配置的 Cron 表达式定时扫描 CSV 目录
2. **智能识别**：自动识别未处理的新 CSV 文件
3. **批量导入**：解析 CSV 内容并批量写入数据库
4. **去重处理**：相同维度的数据自动更新，避免重复
5. **状态追踪**：记录已处理文件，避免重复导入

## 🔧 配置步骤

### 第 1 步：准备 CSV 文件

1. **创建 CSV 目录**（如果不存在）：

```powershell
mkdir server\public\csv
```

2. **CSV 文件格式要求**：

必须包含以下列名（从 Google AdSense/AdMob 导出）：

| 列名                                              | 说明           | 示例                 |
| ------------------------------------------------- | -------------- | -------------------- |
| `Dimension.DATE`                                  | 日期           | 2025-10-27           |
| `Dimension.SITE_NAME`                             | 站点名称       | 127.0.0.1            |
| `Dimension.COUNTRY_CODE`                          | 国家代码       | US                   |
| `Dimension.COUNTRY_NAME`                          | 国家名称       | United States        |
| `Ad unit ID 1`                                    | 广告单元 ID 1  | 23310246850          |
| `Ad unit ID 2`                                    | 广告单元 ID 2  | 23309542314          |
| `Ad unit 1`                                       | 广告单元名称 1 | test_app_1001        |
| `Ad unit 2`                                       | 广告单元名称 2 | test_app_1001_banner |
| `Column.AD_EXCHANGE_LINE_ITEM_LEVEL_IMPRESSIONS`  | 展示次数       | 10000                |
| `Column.AD_EXCHANGE_LINE_ITEM_LEVEL_CLICKS`       | 点击次数       | 500                  |
| `Column.AD_EXCHANGE_TOTAL_REQUESTS`               | 请求次数       | 15000                |
| `Column.AD_EXCHANGE_MATCH_RATE`                   | 匹配率         | 0.8                  |
| `Column.AD_EXCHANGE_LINE_ITEM_LEVEL_CTR`          | 点击率         | 5.0                  |
| `Column.AD_EXCHANGE_LINE_ITEM_LEVEL_REVENUE`      | 收益           | 50.23                |
| `Column.AD_EXCHANGE_LINE_ITEM_LEVEL_AVERAGE_ECPM` | eCPM           | 3.35                 |

### 第 2 步：环境变量配置

编辑 `server/.env` 文件：

```env
# ===== 同步服务配置 =====
# 是否启用自动同步
SYNC_ENABLED=true

# Cron 表达式（定时扫描频率）
# 每小时：0 * * * *
# 每30分钟：*/30 * * * *
# 每10分钟：*/10 * * * *
# 每天凌晨2点：0 2 * * *
SYNC_CRON_SCHEDULE=0 * * * *

# CSV 文件目录（可选，默认为 server/public/csv）
CSV_WATCH_DIR=C:\Users\Administrator\Desktop\积分墙项目\server\public\csv

# ===== 数据库配置 =====
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=jifen
```

### 第 3 步：启动服务

#### 方式 1：独立进程运行（推荐）

```powershell
cd server
node start_sync_service.js
```

输出示例：

```
🚀 启动广告收益数据同步服务
⏰ 同步计划: 0 * * * *
✅ 定时任务已启动

💡 提示：
   - 按 Ctrl+C 停止服务
   - 查看日志了解同步状态
```

#### 方式 2：集成到主服务器

修改 `server/src/app.ts`，在服务器启动后添加：

```typescript
// 启动 CSV 自动导入服务
if (process.env.SYNC_ENABLED === "true") {
  const AdRevenueSyncService = require("./services/adRevenueSync.service");
  const syncService = new AdRevenueSyncService();
  syncService.start();
  console.log("✅ CSV 自动导入服务已启动");
}
```

然后正常启动服务器：

```powershell
npm run dev
```

### 第 4 步：使用控制 API

通过 HTTP 请求控制同步服务（无需重启）：

#### 1. 启动自动同步

```bash
GET http://localhost:3000/api/sync-control/start
```

响应：

```json
{
  "code": 200,
  "message": "同步服务已启动",
  "data": {
    "enabled": true,
    "cronSchedule": "0 * * * *",
    "isRunning": false,
    "lastSyncTime": null
  }
}
```

#### 2. 停止自动同步

```bash
GET http://localhost:3000/api/sync-control/stop
```

#### 3. 手动触发一次同步

```bash
GET http://localhost:3000/api/sync-control/trigger
```

响应：

```json
{
  "code": 200,
  "message": "手动同步完成",
  "data": {
    "success": 3917,
    "failed": 0,
    "files": 1
  }
}
```

#### 4. 查看服务状态

```bash
GET http://localhost:3000/api/sync-control/status
```

## 🔍 验证和测试

### 1. 测试单个 CSV 文件导入

```powershell
cd server
node import_ad_revenue_csv.js
```

### 2. 查看同步日志

服务运行时会输出详细日志：

```
============================================================
📊 开始同步广告收益数据 - 2025/10/28 10:00:00
📂 CSV目录: C:\Users\Administrator\Desktop\积分墙项目\server\public\csv
============================================================

📁 找到 2 个新的 CSV 文件

📄 处理文件: 18_today_5019.csv
   ✅ 导入成功: 3917 条，跳过: 0 条

📄 处理文件: 19_yesterday_5020.csv
   ✅ 导入成功: 4251 条，跳过: 0 条

✅ 同步完成！
   - 处理文件数: 2
   - 成功导入: 8168 条
   - 失败跳过: 0 条
   - 耗时: 5.43秒
============================================================
```

### 3. 验证数据库数据

```sql
-- 查看最新导入的数据
SELECT * FROM ad_revenue
ORDER BY created_at DESC
LIMIT 10;

-- 统计每日数据量
SELECT DATE(created_at) as import_date, COUNT(*) as count
FROM ad_revenue
GROUP BY DATE(created_at)
ORDER BY import_date DESC;

-- 统计总收益
SELECT
  COUNT(*) as total_records,
  SUM(impressions) as total_impressions,
  SUM(clicks) as total_clicks,
  SUM(revenue) as total_revenue
FROM ad_revenue;
```

## 📊 数据流程

```
┌─────────────────────────────────────────┐
│  Google AdSense/AdMob 控制台            │
│  - 导出收益报告为 CSV                   │
└────────────────┬────────────────────────┘
                 │ 手动下载
                 ↓
┌─────────────────────────────────────────┐
│  server/public/csv/ 目录                │
│  - 18_today_5019.csv                    │
│  - 19_yesterday_5020.csv                │
└────────────────┬────────────────────────┘
                 │ 定时扫描
                 ↓
┌─────────────────────────────────────────┐
│  AdRevenueSyncService (Cron)            │
│  - 识别新文件                            │
│  - 解析 CSV 内容                         │
│  - 批量插入数据库                        │
└────────────────┬────────────────────────┘
                 │ INSERT...ON DUPLICATE KEY UPDATE
                 ↓
┌─────────────────────────────────────────┐
│  MySQL Database (ad_revenue)            │
│  - 自动去重                              │
│  - 索引优化                              │
└────────────────┬────────────────────────┘
                 │ API 查询
                 ↓
┌─────────────────────────────────────────┐
│  Frontend Dashboard                     │
│  - 收益数据展示                          │
│  - 图表可视化                            │
└─────────────────────────────────────────┘
```

## ⚠️ 注意事项

### 文件命名规则

- 系统会自动识别所有 `.csv` 文件
- 建议使用有意义的命名，如：`YYYYMMDD_report.csv`
- 已处理的文件会被记录，不会重复导入

### 数据去重策略

使用唯一索引：`UNIQUE KEY (date, site_name, country_code, ad_unit_id_1, ad_unit_id_2)`

如果导入相同维度的数据：

- 自动更新现有记录（ON DUPLICATE KEY UPDATE）
- `updated_at` 字段更新为最新时间

### 错误处理

1. **CSV 格式错误**：记录错误日志，跳过该文件，继续处理其他文件
2. **数据库连接失败**：重试 3 次，仍失败则等待下次定时任务
3. **数据类型错误**：单条数据失败不影响整批导入
4. **文件读取失败**：记录错误，下次扫描时重试

### 性能优化

- 批量插入：每批 100 条记录
- 事务处理：单个文件的数据在一个事务中
- 内存控制：流式读取 CSV，避免大文件占用内存

## 🚀 使用场景

### 场景 1：每日自动导入

```env
# 每天凌晨 2 点自动扫描并导入
SYNC_CRON_SCHEDULE=0 2 * * *
SYNC_ENABLED=true
```

工作流程：

1. 每天从 Google 控制台导出昨日数据
2. 下载 CSV 文件到 `server/public/csv/`
3. 凌晨 2 点自动导入

### 场景 2：实时监控（每 10 分钟）

```env
# 每 10 分钟扫描一次
SYNC_CRON_SCHEDULE=*/10 * * * *
SYNC_ENABLED=true
```

适合需要频繁更新数据的场景。

### 场景 3：手动控制

```env
# 关闭自动同步，只通过 API 手动触发
SYNC_ENABLED=false
```

需要导入时调用：

```bash
curl http://localhost:3000/api/sync-control/trigger
```

## 🛠️ 故障排查

### 问题 1：服务无法启动

**检查项**：

- 环境变量 `SYNC_ENABLED` 是否设置为 `true`
- Cron 表达式格式是否正确
- 数据库连接配置是否正确

**解决方法**：

```powershell
# 测试数据库连接
node -e "require('dotenv').config(); console.log(process.env.DB_HOST)"

# 验证 Cron 表达式
node -e "const cron = require('node-cron'); console.log(cron.validate('0 * * * *'))"
```

### 问题 2：CSV 文件未被导入

**检查项**：

- CSV 文件是否在正确的目录
- 文件扩展名是否为 `.csv`
- CSV 文件是否已被处理过

**解决方法**：

```powershell
# 检查 CSV 目录
dir server\public\csv\*.csv

# 手动触发同步
curl http://localhost:3000/api/sync-control/trigger
```

### 问题 3：数据导入失败

**检查项**：

- CSV 列名是否完全匹配
- 数据类型是否正确（如收益必须是数字）
- 数据库表是否存在

**解决方法**：

```sql
-- 检查表结构
DESC ad_revenue;

-- 检查最近的错误记录
SELECT * FROM ad_revenue
WHERE created_at > DATE_SUB(NOW(), INTERVAL 1 HOUR);
```

## 📞 技术支持

如遇问题，请检查：

1. **日志输出**：查看控制台日志了解详细错误信息
2. **环境变量**：确认 `.env` 配置正确
3. **CSV 格式**：确保列名与要求一致
4. **数据库状态**：确认数据库连接正常

---

**文档版本**: 1.0  
**最后更新**: 2025-10-28  
**维护者**: 开发团队
