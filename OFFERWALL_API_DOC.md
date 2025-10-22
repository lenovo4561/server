# 积分墙Plus配置系统 - API文档

## 概述
本系统提供了完整的积分墙Plus配置管理功能，支持创建、编辑、锁定配置，并将配置发布到客户端供任务中心页面渲染使用。

## 数据库设计

### 表名：`offerwall_configs`

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | INT | 配置ID（主键） |
| app_id | INT | 所属应用ID |
| name | VARCHAR(100) | 内容名称 |
| type | VARCHAR(20) | 类型：offerwall_plus/popup |
| platform | VARCHAR(20) | 平台：iOS/android/web |
| status | TINYINT | 状态：0-禁用 1-启用 2-锁定 |
| theme | VARCHAR(50) | 主题：clean/bw/deep_blue/tappy/tapout |
| title_color | VARCHAR(20) | 标题文字颜色 |
| title_bg | VARCHAR(20) | 标题背景颜色 |
| ad_text_color | VARCHAR(20) | 广告标题颜色 |
| ad_content_color | VARCHAR(20) | 广告内容颜色 |
| ad_bg_color | VARCHAR(20) | 广告边缘颜色(border-bottom) |
| ad_inner_bg_color | VARCHAR(20) | 广告背景颜色(整体背景) |
| ad_button_text_color | VARCHAR(20) | 按钮文字颜色 |
| ad_button_color | VARCHAR(20) | 按钮背景颜色 |
| background_color | VARCHAR(20) | 底部背景颜色(任务项背景) |
| positions | JSON | 展示位置数组 |
| auto_refresh | TINYINT | 自动刷新：0-否 1-是 |
| display_count | INT | 显示数量 |
| ... | ... | 更多字段见数据库迁移文件 |

## API接口

### 1. 创建积分墙配置
**接口**: `POST /api/offerwall-configs`

**请求参数**:
```json
{
  "app_id": 1,
  "name": "默认积分墙Plus",
  "type": "offerwall_plus",
  "platform": "iOS",
  "theme": "clean",
  "title_color": "#333333",
  "title_bg": "#ffffff",
  "ad_text_color": "#333333",
  "ad_content_color": "#666666",
  "ad_bg_color": "#eaeaea",
  "ad_inner_bg_color": "#f9f9f9",
  "ad_button_text_color": "#ffffff",
  "ad_button_color": "#999999",
  "background_color": "#d2d2d2",
  "positions": ["app_launch"],
  "auto_refresh": false,
  "display_count": 10
}
```

**响应**:
```json
{
  "code": 200,
  "message": "创建成功",
  "data": {
    "id": 1,
    "app_id": 1,
    "name": "默认积分墙Plus",
    "status": 1,
    ...
  }
}
```

### 2. 获取配置列表
**接口**: `GET /api/offerwall-configs`

**查询参数**:
- `page`: 页码（默认1）
- `pageSize`: 每页数量（默认10）
- `app_id`: 应用ID
- `type`: 类型（offerwall_plus/popup）
- `platform`: 平台（iOS/android/web）
- `status`: 状态（0/1/2）
- `keyword`: 搜索关键字

**响应**:
```json
{
  "code": 200,
  "message": "查询成功",
  "data": {
    "list": [...],
    "total": 100,
    "page": 1,
    "pageSize": 10
  }
}
```

### 3. 获取配置详情
**接口**: `GET /api/offerwall-configs/:id`

**响应**:
```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "id": 1,
    "app_id": 1,
    "name": "默认积分墙Plus",
    ...
  }
}
```

### 4. 更新配置
**接口**: `PUT /api/offerwall-configs/:id`

**请求参数**: 与创建接口相同（可部分更新）

### 5. 删除配置
**接口**: `DELETE /api/offerwall-configs/:id`

### 6. 批量删除配置
**接口**: `POST /api/offerwall-configs/batch-delete`

**请求参数**:
```json
{
  "ids": [1, 2, 3]
}
```

### 7. 锁定配置（发布到客户端）⭐
**接口**: `POST /api/offerwall-configs/:id/lock`

**功能**: 将配置状态设置为"锁定"（status=2），锁定后的配置会被客户端API读取，用于渲染任务中心页面。

**响应**:
```json
{
  "code": 200,
  "message": "配置已锁定并发布到客户端",
  "data": {
    "id": 1,
    "status": 2,
    ...
  }
}
```

### 8. 解锁配置
**接口**: `POST /api/offerwall-configs/:id/unlock`

**功能**: 将配置状态恢复为"启用"（status=1）

### 9. 复制配置
**接口**: `POST /api/offerwall-configs/:id/duplicate`

**功能**: 复制现有配置，创建一个副本

### 10. 获取客户端配置（客户端调用）⭐⭐
**接口**: `GET /api/client/offerwall-configs`

**查询参数**:
- `app_id`: 应用ID（必填）
- `type`: 类型（默认offerwall_plus）
- `platform`: 平台（iOS/android/web）

**功能**: 客户端调用此接口获取已锁定的配置，用于渲染任务中心页面。

**响应**:
```json
{
  "code": 200,
  "message": "操作成功",
  "data": [
    {
      "id": 1,
      "name": "默认积分墙Plus",
      "theme": "clean",
      "title_color": "#333333",
      "title_bg": "#ffffff",
      "ad_text_color": "#333333",
      "ad_content_color": "#666666",
      "ad_bg_color": "#eaeaea",
      "ad_inner_bg_color": "#f9f9f9",
      "ad_button_text_color": "#ffffff",
      "ad_button_color": "#999999",
      "background_color": "#d2d2d2",
      "positions": ["app_launch"],
      "display_count": 10,
      ...
    }
  ]
}
```

## 前端使用

### 1. 创建并锁定配置
```javascript
import { createOfferwallConfig, lockOfferwallConfig } from '@/api/offerwallConfig'

// 创建配置
const response = await createOfferwallConfig(formData)
const configId = response.data.id

// 锁定配置（发布到客户端）
await lockOfferwallConfig(configId)
```

### 2. 获取配置列表
```javascript
import { getOfferwallConfigList } from '@/api/offerwallConfig'

const result = await getOfferwallConfigList({
  page: 1,
  pageSize: 10,
  app_id: 1,
  status: 2 // 只获取已锁定的配置
})
```

## 客户端使用示例

客户端（iOS/Android/Web）在任务中心页面调用客户端配置接口：

```javascript
// 客户端请求示例
GET /api/client/offerwall-configs?app_id=1&platform=iOS

// 响应数据包含所有已锁定的配置
// 客户端根据配置渲染任务中心页面:
// - 应用主题颜色
// - 显示任务列表
// - 应用按钮样式
// - 展示位置控制等
```

## 工作流程

1. **管理员创建配置**: 在后台填写积分墙Plus配置信息
2. **预览效果**: 实时预览配置效果
3. **点击"锁住"按钮**: 
   - 调用创建接口保存配置
   - 调用锁定接口将配置状态设为"锁定"（status=2）
4. **客户端读取**: 
   - 客户端调用 `/api/client/offerwall-configs` 接口
   - 只返回 status=2（已锁定）的配置
   - 客户端根据配置渲染任务中心页面

## 颜色配置映射关系

| 表单字段 | 数据库字段 | 预览效果 |
|---------|-----------|---------|
| 标题信息-文本 | title_color | 标题文字颜色 |
| 标题信息-背景 | title_bg | 标题背景颜色 |
| 广告文本-标题 | ad_text_color | 任务标题颜色 |
| 广告文本-内容 | ad_content_color | 任务副标题颜色 |
| 广告图片-边缘 | ad_bg_color | 任务项底部边框颜色 |
| 广告图片-背景 | ad_inner_bg_color | 整体内容区背景色 |
| 广告按钮-文本 | ad_button_text_color | 按钮文字颜色 |
| 广告按钮-背景 | ad_button_color | 按钮背景颜色 |
| 底部-背景 | background_color | 任务项背景颜色 |

## 文件清单

### 后端文件
- `server/database/offerwall_migration.sql` - 数据库迁移文件
- `server/src/models/offerwallConfig.model.ts` - 数据模型
- `server/src/services/offerwallConfig.service.ts` - 业务逻辑层
- `server/src/controllers/offerwallConfig.controller.ts` - 控制器层
- `server/src/routes/offerwallConfig.routes.ts` - 路由定义
- `server/src/routes/index.ts` - 路由注册

### 前端文件
- `vue-admin-template/src/api/offerwallConfig.js` - API接口封装
- `vue-admin-template/src/views/points/offerwall/create.vue` - 创建页面
- `vue-admin-template/src/views/points/offerwall/components/ThemeSelector.vue` - 主题选择器组件

## 部署步骤

1. **执行数据库迁移**:
```bash
mysql -u root -p jifen < server/database/offerwall_migration.sql
```

2. **重启后端服务**:
```bash
cd server
npm run dev
```

3. **前端无需额外操作**，API已自动生效

## 注意事项

1. 锁定后的配置（status=2）才会被客户端读取
2. 一个APP可以有多个已锁定的配置
3. 客户端应该根据 `positions` 字段控制展示位置
4. 建议在客户端实现配置缓存机制，减少API调用
5. 颜色配置支持十六进制颜色值（如 #333333）

## 测试建议

1. 使用Postman测试所有API接口
2. 创建测试配置并锁定
3. 调用客户端配置接口验证数据
4. 在客户端集成并渲染任务中心页面
