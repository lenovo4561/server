# 广告收益数据管理系统

## 功能概述

本系统实现了谷歌广告收益数据的存储、查询和可视化展示功能，支持按任务、场景、国家等维度进行数据分析。

## 已实现功能

### 后端 (server)

1. **数据库表设计**

   - 表名：`ad_revenue`
   - 字段：日期、站点、国家、广告单元、任务 ID、场景 ID、展示量、点击量、请求量、匹配率、CTR、收益、eCPM 等
   - 位置：`server/migrations/create_ad_revenue_table.sql`

2. **数据模型**

   - 文件：`server/src/models/adRevenue.model.ts`
   - 使用 Sequelize ORM 定义数据模型
   - 支持日期、国家、任务、场景等维度索引

3. **业务服务**

   - 文件：`server/src/services/adRevenue.service.ts`
   - 功能：
     - `getRevenueData()`: 获取收益数据（支持按维度聚合）
     - `getRevenueTrend()`: 获取收益趋势
     - `getRevenueOverview()`: 获取统计概览
     - `importCSVData()`: 导入 CSV 数据

4. **API 路由**

   - 文件：`server/src/routes/adRevenue.routes.ts`
   - 接口：
     - `GET /api/ad-revenue`: 获取收益数据
     - `GET /api/ad-revenue/trend`: 获取趋势数据
     - `GET /api/ad-revenue/overview`: 获取概览统计
     - `POST /api/ad-revenue/import`: 导入 CSV 数据

5. **数据导入工具**
   - 文件：`server/import_ad_revenue_csv.js`
   - 功能：从 CSV 文件批量导入广告收益数据
   - 使用方法：`node import_ad_revenue_csv.js`

### 前端 (vue-ele-temp)

1. **API 封装**

   - 文件：`vue-ele-temp/src/api/adRevenue.js`
   - 封装了所有收益数据相关的 API 请求

2. **收益数据页面**
   - 文件：`vue-ele-temp/src/views/points/income/index.vue`
   - 功能：
     - 日期范围筛选
     - 维度切换（按日期/任务/场景/国家）
     - 统计概览卡片（总收益、展示量、点击量、平均 eCPM）
     - ECharts 趋势图表
     - 数据明细表格

## API 使用示例

### 1. 获取收益数据（按维度）

```http
GET /api/ad-revenue?startDate=2025-10-20&endDate=2025-10-27&dimension=date
```

**参数说明：**

- `startDate`: 开始日期 (YYYY-MM-DD)
- `endDate`: 结束日期 (YYYY-MM-DD)
- `dimension`: 维度 (`date`|`task`|`scene`|`country`)
- `taskId`: 任务 ID（可选）
- `sceneId`: 场景 ID（可选）
- `countryCode`: 国家代码（可选）

**响应示例：**

```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "date": "2025-10-27",
      "totalRevenue": "123.45",
      "totalImpressions": 144435,
      "totalClicks": 5405,
      "totalRequests": 200000,
      "avgCtr": "3.74",
      "avgEcpm": "0.85"
    }
  ]
}
```

### 2. 获取收益概览

```http
GET /api/ad-revenue/overview?startDate=2025-10-20&endDate=2025-10-27
```

**响应示例：**

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "totalRevenue": "856.23",
    "totalImpressions": 1000000,
    "totalClicks": 35000,
    "totalRequests": 1200000,
    "avgCtr": "3.50",
    "avgEcpm": "0.86",
    "totalDays": 7
  }
}
```

## 数据导入

### 从 CSV 文件导入

1. 将 CSV 文件放置在 `server/public/csv/` 目录
2. CSV 文件格式参考：`18_today_5019.csv`
3. 运行导入命令：

```bash
cd server
node import_ad_revenue_csv.js
```

### CSV 字段映射

| CSV 字段                                        | 数据库字段     | 说明           |
| ----------------------------------------------- | -------------- | -------------- |
| Dimension.DATE                                  | date           | 日期           |
| Dimension.SITE_NAME                             | site_name      | 站点名称       |
| Dimension.COUNTRY_CODE                          | country_code   | 国家代码       |
| Dimension.COUNTRY_NAME                          | country_name   | 国家名称       |
| Ad unit ID 1                                    | ad_unit_id_1   | 广告单元 ID 1  |
| Ad unit ID 2                                    | ad_unit_id_2   | 广告单元 ID 2  |
| Ad unit 1                                       | ad_unit_name_1 | 广告单元名称 1 |
| Ad unit 2                                       | ad_unit_name_2 | 广告单元名称 2 |
| Column.AD_EXCHANGE_LINE_ITEM_LEVEL_IMPRESSIONS  | impressions    | 展示量         |
| Column.AD_EXCHANGE_LINE_ITEM_LEVEL_CLICKS       | clicks         | 点击量         |
| Column.AD_EXCHANGE_TOTAL_REQUESTS               | requests       | 请求量         |
| Column.AD_EXCHANGE_MATCH_RATE                   | match_rate     | 匹配率         |
| Column.AD_EXCHANGE_LINE_ITEM_LEVEL_CTR          | ctr            | 点击率         |
| Column.AD_EXCHANGE_LINE_ITEM_LEVEL_REVENUE      | revenue        | 收益           |
| Column.AD_EXCHANGE_LINE_ITEM_LEVEL_AVERAGE_ECPM | ecpm           | eCPM           |

## 前端页面使用

1. 访问路径：`/points/income`
2. 功能说明：
   - **日期范围选择**：默认显示最近 7 天数据
   - **维度切换**：支持按日期、任务、场景、国家查看数据
   - **统计卡片**：实时显示总收益、展示量、点击量、平均 eCPM
   - **趋势图表**：双 Y 轴展示收益和展示/点击量的趋势
   - **数据表格**：详细展示每个维度的数据明细

## 注意事项

1. **数据精度**：

   - 收益金额精度：小数点后 2 位
   - 比率精度：小数点后 4 位

2. **性能优化**：

   - 使用索引优化查询性能
   - 批量导入数据时分批处理

3. **数据关联**：

   - `task_id` 和 `scene_id` 字段用于关联任务和场景
   - 目前导入时这两个字段为空，需要根据业务逻辑填充

4. **错误处理**：
   - CSV 导入时会跳过超出范围的数值
   - 建议定期检查导入日志

## 后续优化建议

1. **自动化数据导入**：

   - 定时从 Google AdSense API 获取数据
   - 自动匹配 task_id 和 scene_id

2. **更多维度分析**：

   - 添加广告位维度
   - 添加设备类型维度
   - 添加时段分析

3. **数据导出**：

   - 支持 Excel 导出
   - 支持报表生成

4. **权限控制**：
   - 添加数据访问权限
   - 敏感数据脱敏

## 技术栈

- 后端：Node.js + Koa + TypeScript + Sequelize
- 前端：Vue.js + Element-UI + ECharts
- 数据库：MySQL 8.0
- 数据解析：csv-parser

## 文件清单

### 后端文件

- `server/migrations/create_ad_revenue_table.sql` - 建表 SQL
- `server/create_ad_revenue_table.js` - 建表脚本
- `server/import_ad_revenue_csv.js` - CSV 导入脚本
- `server/src/models/adRevenue.model.ts` - 数据模型
- `server/src/services/adRevenue.service.ts` - 业务服务
- `server/src/routes/adRevenue.routes.ts` - API 路由
- `server/src/app.ts` - 路由注册（已更新）

### 前端文件

- `vue-ele-temp/src/api/adRevenue.js` - API 封装
- `vue-ele-temp/src/views/points/income/index.vue` - 收益数据页面
- `vue-ele-temp/src/router/index.js` - 路由配置（已存在）

## 部署说明

1. **数据库初始化**：

```bash
cd server
node create_ad_revenue_table.js
```

2. **导入示例数据**：

```bash
node import_ad_revenue_csv.js
```

3. **启动后端服务**：

```bash
npm run dev
```

4. **启动前端服务**：

```bash
cd ../vue-ele-temp
npm run dev
```

5. **访问页面**：
   打开浏览器访问：http://localhost:9528/points/income

## 常见问题

**Q: 数据导入失败怎么办？**
A: 检查数据库连接配置和 CSV 文件格式，查看错误日志定位问题。

**Q: 如何关联任务和场景？**
A: 需要根据广告单元名称或其他标识，手动或编写脚本更新 task_id 和 scene_id 字段。

**Q: 图表不显示怎么办？**
A: 检查 ECharts 是否正确加载，确认 API 返回数据格式正确。

**Q: 如何添加新的维度？**
A: 在 AdRevenueService 中添加对应的聚合逻辑，并在前端页面添加维度选项。
