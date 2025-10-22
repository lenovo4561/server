# 积分墙配置列表接口文档

## 📋 概述

服务端已经完整实现了积分墙配置的列表数据接口，前端可以直接调用。

## ✅ 已完成的功能

### 1. 后端接口实现

#### **模型 (Model)**
- 文件：`server/src/models/offerwallConfig.model.ts`
- 表名：`offerwall_configs`
- 包含完整的积分墙配置字段定义

#### **服务层 (Service)**
- 文件：`server/src/services/offerwallConfig.service.ts`
- 方法：
  - ✅ `getConfigList()` - 获取配置列表（分页、筛选、关联查询）
  - ✅ `getConfigById()` - 获取配置详情（包含应用信息）
  - ✅ `createConfig()` - 创建配置
  - ✅ `updateConfig()` - 更新配置
  - ✅ `deleteConfig()` - 删除配置
  - ✅ `batchDeleteConfigs()` - 批量删除
  - ✅ `toggleConfigLock()` - 锁定/解锁配置
  - ✅ `duplicateConfig()` - 复制配置
  - ✅ `getClientConfig()` - 客户端获取配置

#### **控制器 (Controller)**
- 文件：`server/src/controllers/offerwallConfig.controller.ts`
- 所有 HTTP 请求处理已实现

#### **路由 (Routes)**
- 文件：`server/src/routes/offerwallConfig.routes.ts`
- 前缀：`/api/offerwall-configs`
- 已在主路由中注册

#### **模型关联**
- 文件：`server/src/models/index.ts`
- ✅ 已添加 `App` 和 `OfferwallConfig` 的关联关系
- ✅ `getConfigList()` 自动包含应用信息（id, name, platform, icon_url）

## 🔌 API 接口说明

### **1. 获取积分墙列表**

```http
GET /api/offerwall-configs
Authorization: Bearer {token}
```

**查询参数：**
- `page` - 页码（默认：1）
- `pageSize` - 每页数量（默认：10）
- `app_id` - 应用ID（可选）
- `type` - 类型：offerwall_plus | popup（可选）
- `platform` - 平台：iOS | android | web（可选）
- `status` - 状态：0-禁用 | 1-启用 | 2-锁定（可选）
- `keyword` - 关键字搜索（模糊匹配 name 字段）

**响应示例：**
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "list": [
      {
        "id": 1,
        "app_id": 1,
        "name": "主页积分墙",
        "type": "offerwall_plus",
        "platform": "ios",
        "status": 1,
        "theme": "clean",
        "positions": ["app_launch", "main_menu"],
        "display_count": 10,
        "created_at": "2025-10-19T10:00:00.000Z",
        "updated_at": "2025-10-19T10:00:00.000Z",
        "app": {
          "id": 1,
          "name": "测试应用",
          "platform": "ios",
          "icon_url": "https://example.com/icon.png"
        }
      }
    ],
    "total": 10,
    "page": 1,
    "pageSize": 10
  }
}
```

### **2. 获取配置详情**

```http
GET /api/offerwall-configs/:id
Authorization: Bearer {token}
```

**响应：** 包含完整配置信息和关联的应用信息

### **3. 创建配置**

```http
POST /api/offerwall-configs
Authorization: Bearer {token}
Content-Type: application/json
```

**请求体：**
```json
{
  "app_id": 1,
  "name": "新积分墙",
  "type": "offerwall_plus",
  "platform": "ios",
  "status": 1,
  "theme": "clean",
  "positions": ["app_launch"],
  "display_count": 10
}
```

### **4. 更新配置**

```http
PUT /api/offerwall-configs/:id
Authorization: Bearer {token}
```

### **5. 删除配置**

```http
DELETE /api/offerwall-configs/:id
Authorization: Bearer {token}
```

### **6. 锁定配置（发布到客户端）**

```http
POST /api/offerwall-configs/:id/lock
Authorization: Bearer {token}
```

### **7. 解锁配置**

```http
POST /api/offerwall-configs/:id/unlock
Authorization: Bearer {token}
```

### **8. 复制配置**

```http
POST /api/offerwall-configs/:id/duplicate
Authorization: Bearer {token}
```

### **9. 批量删除**

```http
POST /api/offerwall-configs/batch-delete
Authorization: Bearer {token}
Content-Type: application/json

{
  "ids": [1, 2, 3]
}
```

### **10. 客户端获取配置（无需认证）**

```http
GET /api/client/offerwall-configs?app_id=1&platform=ios
```

## 🎯 前端调用示例

前端 API 文件已存在：`vue-admin-template/src/api/offerwallConfig.js`

**使用示例：**
```javascript
import { getOfferwallConfigList } from '@/api/offerwallConfig'

// 获取列表
const response = await getOfferwallConfigList({
  page: 1,
  pageSize: 10,
  app_id: 1,
  platform: 'ios',
  status: 1,
  keyword: '积分墙'
})

// 响应数据
const { list, total, page, pageSize } = response.data.data

// list 中每个项目都包含 app 信息
list.forEach(config => {
  console.log(config.name)           // 积分墙名称
  console.log(config.app.name)       // 所属应用名称
  console.log(config.platform)       // 平台
  console.log(config.status)         // 状态
})
```

## 🔍 数据表结构

### **offerwall_configs 表**

主要字段：
- `id` - 配置ID
- `app_id` - 所属应用ID（外键）
- `name` - 内容名称
- `type` - 类型（offerwall_plus | popup）
- `platform` - 平台（iOS | android | web）
- `status` - 状态（0-禁用 | 1-启用 | 2-锁定）
- `theme` - 主题（clean | bw | deep_blue | tappy | tapout）
- `positions` - 展示位置（JSON 数组）
- `display_count` - 显示数量
- `auto_refresh` - 自动刷新（0-否 | 1-是）
- 颜色配置字段（title_color, ad_text_color 等）
- `created_at` - 创建时间
- `updated_at` - 更新时间

## 📝 注意事项

1. **认证要求**：除了客户端接口，所有管理接口都需要 JWT Token 认证
2. **外键约束**：`app_id` 必须存在于 `apps` 表中
3. **状态说明**：
   - 0 = 禁用（不显示）
   - 1 = 启用（可编辑）
   - 2 = 锁定（已发布到客户端，不可编辑）
4. **关联查询**：列表和详情接口自动包含关联的应用信息
5. **字段命名**：数据库使用下划线命名（app_id），前端可能需要转换为驼峰命名

## 🧪 测试

测试文件：`server/api-test-offerwall.http`

使用步骤：
1. 替换 `@token` 为真实的认证 Token
2. 确保数据库中有测试应用数据
3. 运行各个测试用例

## ✅ 集成状态

- ✅ 后端接口完整实现
- ✅ 数据库模型已定义
- ✅ 路由已注册
- ✅ 关联查询已配置
- ✅ 前端 API 文件已存在
- ✅ 前端列表页面已创建
- ✅ 前端路由已注册

**结论：后端积分墙列表接口已完整实现，前端可以直接调用！** 🎉
