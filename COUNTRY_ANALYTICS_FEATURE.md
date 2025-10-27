# 埋点国家分布功能实现文档

## 📋 功能概述

根据用户访问 H5 时的 IP 地址，自动识别并记录用户所在国家，在后台管理系统中展示国家分布饼图，用于分析流量来源。

## 🔧 实现步骤

### 1. 数据库修改

添加了国家相关字段到 `analytics_page_views` 表：

```sql
ALTER TABLE analytics_page_views
ADD COLUMN country VARCHAR(100) DEFAULT NULL COMMENT '国家' AFTER ip_address,
ADD COLUMN country_code VARCHAR(10) DEFAULT NULL COMMENT '国家代码(ISO 3166-1 alpha-2)' AFTER country;

-- 添加索引优化查询
ALTER TABLE analytics_page_views
ADD INDEX idx_country (country),
ADD INDEX idx_country_code (country_code);
```

### 2. 后端实现

#### 安装依赖

```bash
npm install geoip-lite
npm install --save-dev @types/geoip-lite
```

#### IP 地理位置解析

在 `analytics.service.ts` 中：

1. **导入库**：

```typescript
import geoip from "geoip-lite";
```

2. **埋点数据上报时解析国家**：

```typescript
// 解析IP地理位置信息
let country = null;
let countryCode = null;
if (eventData.ip) {
  const geo = geoip.lookup(eventData.ip);
  if (geo) {
    countryCode = geo.country; // 如 'CN', 'US'
    country = countryNames[countryCode] || countryCode;
  }
}
```

3. **国家代码映射**：

```typescript
const countryNames = {
  CN: "中国",
  US: "美国",
  JP: "日本",
  KR: "韩国",
  GB: "英国",
  FR: "法国",
  DE: "德国",
  CA: "加拿大",
  AU: "澳大利亚",
  // ... 更多国家
};
```

#### 统计查询

在 `getTaskAnalytics` 方法中添加国家分布统计：

```typescript
// 国家分布
const [countryStats] = await connection.query(
  `
  SELECT 
    country,
    country_code,
    COUNT(*) as count,
    COUNT(DISTINCT session_id) as unique_users
  FROM analytics_page_views 
  WHERE task_id = ? ${dateCondition}
  GROUP BY country, country_code
  ORDER BY count DESC
`,
  params
);
```

返回数据结构：

```json
{
  "distribution": {
    "countries": [
      {
        "country": "中国",
        "country_code": "CN",
        "count": 150,
        "unique_users": 45
      },
      {
        "country": "美国",
        "country_code": "US",
        "count": 30,
        "unique_users": 12
      }
    ]
  }
}
```

### 3. 前端实现

#### Dashboard.vue 修改

1. **添加图表实例**：

```javascript
charts: {
  country: null,  // 新增
  // ...
}
```

2. **渲染国家分布饼图**：

```javascript
renderCountryChart() {
  const data = this.analytics.distribution.countries || [];
  const chartData = data.map((item) => ({
    name: item.country || item.country_code || "Unknown",
    value: item.count,
  }));

  const option = {
    title: {
      text: "访问用户国家分布",
      left: "center",
    },
    tooltip: {
      trigger: "item",
      formatter: function(params) {
        const item = data[params.dataIndex];
        return `${params.name}<br/>访问次数: ${params.value}<br/>独立用户: ${item.unique_users || 0}`;
      },
    },
    series: [{
      name: "国家分布",
      type: "pie",
      radius: ["40%", "70%"],
      data: chartData,
    }],
  };

  this.charts.country.setOption(option);
}
```

3. **添加 HTML 容器**：

```html
<el-row :gutter="20" style="margin-top: 20px">
  <el-col :span="24">
    <el-card>
      <div slot="header">
        <span>🌍 用户国家分布（流量源头分析）</span>
      </div>
      <div ref="countryChart" style="height: 400px"></div>
    </el-card>
  </el-col>
</el-row>
```

## 📊 数据展示

### 饼图特性

1. **环形饼图**：使用 `radius: ["40%", "70%"]` 创建环形效果
2. **Tooltip 提示**：显示国家名称、访问次数、独立用户数
3. **百分比显示**：标签显示国家名称和占比
4. **交互高亮**：鼠标悬停时放大显示

### 展示数据

- **国家名称**：中文显示（如"中国"、"美国"）
- **访问次数**：该国家的总访问次数
- **独立用户数**：该国家的独立设备数
- **占比**：该国家访问量占总访问量的百分比

## 🧪 测试

### 测试 IP 解析

```bash
node test_geoip.js
```

### 测试流程

1. 用户从不同国家访问 H5 页面
2. analytics.js 自动上报埋点数据（包含 IP）
3. 后端解析 IP 获取国家信息
4. 存储到数据库
5. Dashboard 查询并展示国家分布

### 示例数据

```json
{
  "country": "中国",
  "country_code": "CN",
  "count": 150,
  "unique_users": 45
}
```

## 📝 注意事项

1. **内网 IP**：192.168.x.x、127.0.0.1 等无法解析国家
2. **数据库更新**：需要执行 `add_country_field.js` 添加字段
3. **历史数据**：旧数据的 country 字段为 NULL
4. **国家名称**：可在 countryNames 中添加更多国家映射

## 🚀 使用场景

1. **流量分析**：了解主要用户来自哪些国家
2. **推广效果**：评估不同地区的推广效果
3. **内容优化**：针对主要国家优化内容和体验
4. **时区调整**：根据国家分布调整服务时间

## ✅ 完成标志

- ✅ 数据库添加国家字段
- ✅ 后端集成 geoip-lite
- ✅ 埋点自动解析国家
- ✅ API 返回国家统计
- ✅ Dashboard 展示国家饼图
- ✅ 测试 IP 解析功能

## 🎉 效果预览

访问 `http://localhost:8081/analytics/dashboard` 查看国家分布饼图！
