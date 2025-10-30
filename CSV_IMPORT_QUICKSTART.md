# CSV 自动导入服务 - 快速使用指南

## ✅ 已完成改造

原来的 Google Ad Manager API 自动拉取方式已改为**读取 server\public\csv 目录下的 CSV 文件**。

## 🚀 快速开始

### 1. 启动服务

```powershell
cd server
node start_sync_service.js
```

输出示例：

```
🚀 启动广告收益数据同步服务
⏰ 同步计划: 0 * * * *
✅ 定时任务已启动
```

### 2. 放置 CSV 文件

将从 Google AdSense/AdMob 导出的 CSV 文件放到：

```
server\public\csv\
```

支持的文件：

- ✅ 任意 `.csv` 后缀的文件
- ✅ 自动识别新文件（已处理的不会重复导入）
- ✅ 支持批量导入多个文件

### 3. 查看导入结果

服务会自动扫描并输出日志：

```
📁 找到 2 个新的 CSV 文件

📄 处理文件: 18_today_5019.csv
   ✅ 导入成功: 3917 条，跳过: 0 条

📄 处理文件: 19_yesterday_5020.csv
   ✅ 导入成功: 4251 条，跳过: 0 条

✅ 同步完成！
   - 处理文件数: 2
   - 成功导入: 8168 条
   - 耗时: 5.43秒
```

## 🎛️ 控制 API

### 手动触发导入（无需等待定时任务）

```bash
curl http://localhost:3000/api/sync-control/trigger
```

### 查看服务状态

```bash
curl http://localhost:3000/api/sync-control/status
```

### 启动/停止服务

```bash
# 启动
curl http://localhost:3000/api/sync-control/start

# 停止
curl http://localhost:3000/api/sync-control/stop
```

## ⚙️ 配置说明

编辑 `server\.env`：

```env
# 是否启用自动同步
SYNC_ENABLED=true

# 扫描频率（Cron 表达式）
# 每小时：0 * * * *
# 每10分钟：*/10 * * * *
# 每天凌晨2点：0 2 * * *
SYNC_CRON_SCHEDULE=0 * * * *
```

## 📁 CSV 文件格式

必须包含以下列名（从 Google 控制台导出时自动生成）：

| 必需列名                                          | 说明           |
| ------------------------------------------------- | -------------- |
| `Dimension.DATE`                                  | 日期           |
| `Dimension.SITE_NAME`                             | 站点           |
| `Dimension.COUNTRY_CODE`                          | 国家代码       |
| `Dimension.COUNTRY_NAME`                          | 国家名称       |
| `Ad unit ID 1`                                    | 广告单元 ID 1  |
| `Ad unit ID 2`                                    | 广告单元 ID 2  |
| `Ad unit 1`                                       | 广告单元名称 1 |
| `Ad unit 2`                                       | 广告单元名称 2 |
| `Column.AD_EXCHANGE_LINE_ITEM_LEVEL_IMPRESSIONS`  | 展示           |
| `Column.AD_EXCHANGE_LINE_ITEM_LEVEL_CLICKS`       | 点击           |
| `Column.AD_EXCHANGE_TOTAL_REQUESTS`               | 请求           |
| `Column.AD_EXCHANGE_MATCH_RATE`                   | 匹配率         |
| `Column.AD_EXCHANGE_LINE_ITEM_LEVEL_CTR`          | CTR            |
| `Column.AD_EXCHANGE_LINE_ITEM_LEVEL_REVENUE`      | 收益           |
| `Column.AD_EXCHANGE_LINE_ITEM_LEVEL_AVERAGE_ECPM` | eCPM           |

## 🔍 验证导入

### 查询数据库

```sql
-- 查看最新导入的数据
SELECT * FROM ad_revenue
ORDER BY created_at DESC
LIMIT 10;

-- 统计导入的记录数
SELECT COUNT(*) as total FROM ad_revenue;

-- 按日期统计
SELECT date, COUNT(*) as records, SUM(revenue) as total_revenue
FROM ad_revenue
GROUP BY date
ORDER BY date DESC;
```

### 查看前端页面

访问：http://localhost:8080/#/points/income

可以看到：

- 📊 收益趋势图
- 📈 数据统计卡片
- 📋 详细数据表格

## 📝 工作流程示例

### 每日导入流程

1. **上午**：从 Google 控制台导出昨日数据
2. **下载**：保存 CSV 文件到 `server\public\csv\`
3. **自动**：服务在整点自动扫描并导入
4. **查看**：前端页面实时展示最新数据

### 文件命名建议

```
server\public\csv\
  ├── 20251027_revenue.csv     # 10月27日数据
  ├── 20251028_revenue.csv     # 10月28日数据
  └── weekly_report.csv        # 周报数据
```

## ❓ 常见问题

### Q: 文件导入后会被删除吗？

A: 不会。文件保留在原位置，但会被标记为"已处理"，不会重复导入。

### Q: 如何重新导入已处理的文件？

A: 重启服务后，处理记录会清空，所有文件会被重新扫描。或者重命名文件。

### Q: 支持子目录吗？

A: 当前只扫描 `public\csv\` 根目录，不包括子目录。

### Q: 导入失败怎么办？

A: 查看控制台错误日志，通常是 CSV 格式或数据类型问题。修复后重新触发导入。

## 📚 更多文档

详细配置和故障排查请查看：

- **`CSV_AUTO_IMPORT_GUIDE.md`** - 完整配置指南
- **`AD_REVENUE_SYSTEM.md`** - 系统架构文档

---

**版本**: v1.0  
**更新**: 2025-10-28
