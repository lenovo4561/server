# 快速开始指南

## 1. 环境准备

### 安装 MySQL
确保已安装 MySQL 5.7 或更高版本

### 创建数据库
```sql
CREATE DATABASE koa_admin CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

## 2. 配置项目

### 安装依赖
```bash
npm install
```

### 配置环境变量
编辑 `.env` 文件，修改数据库连接信息：

```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=koa_admin
DB_USER=root
DB_PASSWORD=你的数据库密码
```

## 3. 启动项目

### 开发模式启动
```bash
npm run dev
```

首次启动会自动：
- 创建数据表
- 初始化权限数据
- 创建默认角色
- 创建管理员账号

### 默认管理员账号
- 用户名: `admin`
- 密码: `admin123`

## 4. 测试接口

### 方法一：使用 REST Client（推荐）

1. 安装 VS Code 扩展: REST Client
2. 打开 `api-test.http` 文件
3. 点击 "Send Request" 测试接口

### 方法二：使用 curl

```bash
# 登录
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'

# 获取用户列表（替换 YOUR_TOKEN）
curl -X GET http://localhost:3000/api/users \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 方法三：使用 Postman

导入 Postman Collection 进行测试

## 5. 常见问题

### 数据库连接失败
- 检查 MySQL 服务是否启动
- 确认数据库配置正确
- 确保数据库已创建

### 端口被占用
修改 `.env` 中的 `PORT` 配置

### 忘记管理员密码
运行重置脚本：
```bash
npm run init
```

## 6. 下一步

- 阅读 [README.md](./README.md) 了解详细信息
- 查看 [API 文档](./README.md#-api-文档)
- 学习权限配置
- 开发自己的功能模块

## 7. 项目结构说明

```
src/
├── app.ts              # 应用入口，配置中间件和路由
├── config/             # 配置文件
├── controllers/        # 控制器，处理请求
├── models/            # 数据模型，定义数据结构
├── routes/            # 路由配置
├── services/          # 业务逻辑层
├── middleware/        # 中间件（认证、错误处理等）
└── utils/             # 工具函数
```

## 8. 开发建议

1. **理解 RBAC 模型**: 用户 -> 角色 -> 权限
2. **学习 Sequelize**: ORM 操作数据库
3. **掌握 JWT 认证**: Token 生成和验证
4. **熟悉 Koa 中间件**: 洋葱模型
5. **TypeScript 类型**: 提高代码质量

## 9. 生产部署

### 构建项目
```bash
npm run build
```

### 启动生产服务
```bash
NODE_ENV=production npm start
```

### 注意事项
- 修改 JWT_SECRET 为强密码
- 修改默认管理员密码
- 配置反向代理（Nginx）
- 启用 HTTPS
- 配置日志系统
- 数据库备份策略
