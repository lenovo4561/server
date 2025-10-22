# Koa 后台管理系统

> 基于 Koa + TypeScript + MySQL + Sequelize 开发的后台管理系统，适合新手学习 RBAC 权限管理。

## ✨ 特性

- 🚀 基于 Koa2 框架，轻量高效
- 💪 使用 TypeScript 开发，类型安全
- 🔐 完整的 RBAC 权限管理（角色-权限-用户）
- 🔑 JWT 身份认证
- 📦 Sequelize ORM，支持多种数据库
- 🎯 RESTful API 设计
- 📝 详细的代码注释，适合学习

## 🏗️ 技术栈

- **框架**: Koa2
- **语言**: TypeScript
- **数据库**: MySQL (可切换其他 Sequelize 支持的数据库)
- **ORM**: Sequelize
- **认证**: JWT (jsonwebtoken)
- **加密**: bcryptjs
- **路由**: koa-router

## 📦 项目结构

```
server/
├── src/
│   ├── app.ts                 # 应用入口
│   ├── config/                # 配置文件
│   │   ├── index.ts           # 主配置
│   │   └── database.ts        # 数据库配置
│   ├── controllers/           # 控制器
│   │   ├── auth.controller.ts
│   │   ├── user.controller.ts
│   │   ├── role.controller.ts
│   │   └── permission.controller.ts
│   ├── models/                # 数据模型
│   │   ├── index.ts           # 模型关联
│   │   ├── user.model.ts
│   │   ├── role.model.ts
│   │   └── permission.model.ts
│   ├── routes/                # 路由
│   │   ├── index.ts
│   │   ├── auth.routes.ts
│   │   ├── user.routes.ts
│   │   ├── role.routes.ts
│   │   └── permission.routes.ts
│   ├── services/              # 业务逻辑
│   │   ├── auth.service.ts
│   │   ├── user.service.ts
│   │   ├── role.service.ts
│   │   └── permission.service.ts
│   ├── middleware/            # 中间件
│   │   ├── auth.middleware.ts # 认证和授权
│   │   └── error.middleware.ts
│   ├── utils/                 # 工具函数
│   │   ├── jwt.ts
│   │   ├── response.ts
│   │   └── init.ts
│   └── scripts/               # 脚本
│       └── init-db.ts
├── .env                       # 环境变量
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

## 🚀 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `.env` 文件并修改数据库配置：

```env
# 服务器配置
PORT=3000
NODE_ENV=development

# 数据库配置
DB_HOST=localhost
DB_PORT=3306
DB_NAME=koa_admin
DB_USER=root
DB_PASSWORD=your_password

# JWT 配置
JWT_SECRET=your_jwt_secret_key_change_in_production
JWT_EXPIRES_IN=7d

# 管理员默认账号
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
```

### 3. 创建数据库

在 MySQL 中创建数据库：

```sql
CREATE DATABASE koa_admin CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 4. 启动项目

```bash
# 开发模式
npm run dev

# 初始化数据库（可选，首次运行会自动初始化）
npm run init
```

### 5. 访问接口

服务器默认运行在 `http://localhost:3000`

健康检查: `http://localhost:3000/health`

## 📚 API 文档

### 认证相关

#### 登录
```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "admin123"
}
```

#### 注册
```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "newuser",
  "password": "password123",
  "email": "user@example.com"
}
```

#### 获取用户信息
```http
GET /api/auth/userinfo
Authorization: Bearer <token>
```

### 用户管理

#### 获取用户列表
```http
GET /api/users?page=1&pageSize=10&keyword=admin
Authorization: Bearer <token>
```

#### 创建用户
```http
POST /api/users
Authorization: Bearer <token>
Content-Type: application/json

{
  "username": "testuser",
  "password": "123456",
  "email": "test@example.com",
  "roleIds": [1, 2]
}
```

#### 更新用户
```http
PUT /api/users/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "email": "newemail@example.com",
  "status": 1,
  "roleIds": [1]
}
```

#### 删除用户
```http
DELETE /api/users/:id
Authorization: Bearer <token>
```

### 角色管理

#### 获取角色列表
```http
GET /api/roles?page=1&pageSize=10
Authorization: Bearer <token>
```

#### 获取所有角色（不分页）
```http
GET /api/roles/all
Authorization: Bearer <token>
```

#### 创建角色
```http
POST /api/roles
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "编辑",
  "code": "editor",
  "description": "编辑角色",
  "permissionIds": [1, 2, 3]
}
```

#### 分配权限
```http
POST /api/roles/:id/permissions
Authorization: Bearer <token>
Content-Type: application/json

{
  "permissionIds": [1, 2, 3, 4, 5]
}
```

### 权限管理

#### 获取权限树
```http
GET /api/permissions/tree
Authorization: Bearer <token>
```

#### 获取权限列表
```http
GET /api/permissions?type=menu
Authorization: Bearer <token>
```

#### 创建权限
```http
POST /api/permissions
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "用户管理",
  "code": "user:manage",
  "type": "menu",
  "path": "/users",
  "icon": "user",
  "sort": 1
}
```

## 🔐 权限说明

### RBAC 模型

本系统采用基于角色的访问控制(RBAC)：

- **用户(User)**: 系统使用者
- **角色(Role)**: 权限的集合
- **权限(Permission)**: 具体的操作权限

### 权限类型

- **menu**: 菜单权限，用于前端路由和菜单显示
- **button**: 按钮权限，用于页面按钮的显示控制
- **api**: 接口权限，用于后端接口的访问控制

### 默认权限

系统初始化时会创建以下权限：

- 用户管理: `user:manage`, `user:list`, `user:view`, `user:create`, `user:update`, `user:delete`
- 角色管理: `role:manage`, `role:list`, `role:view`, `role:create`, `role:update`, `role:delete`, `role:assign`
- 权限管理: `permission:manage`, `permission:list`, `permission:view`, `permission:create`, `permission:update`, `permission:delete`

### 默认账号

- 用户名: `admin`
- 密码: `admin123`
- 角色: 超级管理员（拥有所有权限）

## 🛠️ 开发指南

### 添加新的模块

1. 在 `models/` 创建数据模型
2. 在 `services/` 创建业务逻辑
3. 在 `controllers/` 创建控制器
4. 在 `routes/` 创建路由
5. 在 `routes/index.ts` 注册路由

### 使用权限控制

```typescript
import { authenticate, authorize } from '../middleware/auth.middleware';

// 只需要登录
router.get('/api/data', authenticate, controller.getData);

// 需要特定权限
router.post('/api/data', authenticate, authorize('data:create'), controller.createData);
```

## 📝 学习要点

### 1. Koa 中间件机制
- 洋葱模型的理解
- 错误处理中间件
- 认证授权中间件

### 2. TypeScript 应用
- 接口定义
- 类型安全
- 模型设计

### 3. Sequelize ORM
- 模型定义
- 关联关系（多对多）
- 查询操作

### 4. JWT 认证
- Token 生成与验证
- 认证中间件实现
- 权限控制

### 5. RBAC 权限设计
- 用户-角色-权限关系
- 权限检查逻辑
- 动态权限分配

## 🔧 常见问题

### 数据库连接失败
- 检查 MySQL 服务是否启动
- 检查 `.env` 中的数据库配置
- 确保数据库已创建

### Token 验证失败
- 检查 JWT_SECRET 配置
- 确保 Token 格式正确: `Bearer <token>`
- Token 可能已过期，重新登录获取

### 权限验证失败
- 确保用户已分配角色
- 检查角色是否已分配相应权限
- 查看权限编码是否正确

## 📄 License

MIT

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📮 联系方式

如有问题，欢迎交流学习！
