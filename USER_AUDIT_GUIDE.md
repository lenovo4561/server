# 用户注册审核系统 - 完整文档

## 📋 项目概述

本项目实现了一个完整的用户注册审核系统，主要功能包括：

- ✅ 用户注册（注册后进入待审核状态）
- ✅ 用户登录（只有审核通过的用户才能登录）
- ✅ 管理员审核（通过/拒绝）
- ✅ 批量审核
- ✅ 审核记录查询
- ✅ 审核统计

## 🗄️ 数据库设计

### 用户表 (users)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT UNSIGNED | 用户ID（主键） |
| username | VARCHAR(50) | 用户名（唯一） |
| password | VARCHAR(255) | 密码（bcrypt 加密） |
| email | VARCHAR(100) | 邮箱 |
| phone | VARCHAR(20) | 手机号 |
| avatar | VARCHAR(255) | 头像URL |
| status | TINYINT | 账号状态：0-禁用 1-启用 |
| **audit_status** | TINYINT | **审核状态：0-待审核 1-审核通过 2-审核拒绝** |
| **audit_remark** | VARCHAR(255) | **审核备注** |
| **audit_time** | DATETIME | **审核时间** |
| **auditor_id** | INT UNSIGNED | **审核人ID** |
| created_at | DATETIME | 创建时间 |
| updated_at | DATETIME | 更新时间 |

### 用户审核记录表 (user_audits)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT UNSIGNED | 记录ID（主键） |
| user_id | INT UNSIGNED | 用户ID（外键） |
| audit_status | TINYINT | 审核状态：1-通过 2-拒绝 |
| audit_remark | VARCHAR(255) | 审核备注 |
| auditor_id | INT UNSIGNED | 审核人ID |
| audit_time | DATETIME | 审核时间 |
| created_at | DATETIME | 创建时间 |
| updated_at | DATETIME | 更新时间 |

## 🔄 业务流程

### 1. 用户注册流程

```
用户填写注册信息
    ↓
验证信息格式
    ↓
检查用户名/邮箱是否已存在
    ↓
密码加密（bcrypt）
    ↓
创建用户（audit_status = 0）
    ↓
返回注册成功，提示等待审核
```

### 2. 用户登录流程

```
用户输入账号密码
    ↓
查询用户信息
    ↓
检查账号状态（status）
    ↓
检查审核状态（audit_status）
    ├─ 0（待审核）→ 提示"正在审核中"
    ├─ 2（拒绝）→ 提示"审核未通过"
    └─ 1（通过）→ 继续
    ↓
验证密码
    ↓
生成 JWT Token
    ↓
返回登录成功
```

### 3. 管理员审核流程

```
管理员登录
    ↓
查看待审核用户列表
    ↓
选择用户进行审核
    ↓
填写审核意见
    ↓
提交审核（通过/拒绝）
    ↓
更新用户 audit_status
    ↓
创建审核记录
    ↓
（如通过）分配默认角色
    ↓
返回审核成功
```

## 📡 API 接口

### 认证接口

#### 1. 用户注册
```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "testuser",
  "password": "123456",
  "email": "test@example.com",
  "phone": "13800138000"
}
```

**响应示例：**
```json
{
  "code": 200,
  "message": "注册成功，请等待管理员审核",
  "data": {
    "id": 2,
    "username": "testuser",
    "email": "test@example.com",
    "auditStatus": 0
  }
}
```

#### 2. 用户登录
```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "testuser",
  "password": "123456"
}
```

**成功响应：**
```json
{
  "code": 200,
  "message": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": 2,
      "username": "testuser",
      "email": "test@example.com"
    },
    "roles": [...],
    "permissions": [...]
  }
}
```

**待审核响应：**
```json
{
  "code": 400,
  "message": "您的账号正在审核中，请耐心等待",
  "data": null
}
```

**拒绝响应：**
```json
{
  "code": 400,
  "message": "您的账号审核未通过，原因：资料不完整",
  "data": null
}
```

### 审核管理接口

#### 1. 获取待审核用户列表
```http
GET /api/audit/pending?page=1&pageSize=10
Authorization: Bearer <token>
```

#### 2. 获取所有用户（可筛选）
```http
GET /api/audit/users?page=1&pageSize=10&auditStatus=0&keyword=test
Authorization: Bearer <token>
```

**参数说明：**
- `auditStatus`: 0-待审核 1-审核通过 2-审核拒绝
- `keyword`: 搜索关键词（用户名、邮箱、手机号）

#### 3. 审核用户
```http
POST /api/audit/users/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "auditStatus": 1,
  "auditRemark": "审核通过"
}
```

#### 4. 批量审核
```http
POST /api/audit/batch
Authorization: Bearer <token>
Content-Type: application/json

{
  "userIds": [2, 3, 4],
  "auditStatus": 1,
  "auditRemark": "批量审核通过"
}
```

#### 5. 获取审核记录
```http
GET /api/audit/records/:userId
Authorization: Bearer <token>
```

#### 6. 获取审核统计
```http
GET /api/audit/statistics
Authorization: Bearer <token>
```

**响应示例：**
```json
{
  "code": 200,
  "message": "查询成功",
  "data": {
    "total": 10,
    "pending": 3,
    "approved": 6,
    "rejected": 1
  }
}
```

## 🔐 权限设计

### 审核相关权限

| 权限编码 | 权限名称 | 权限类型 | 说明 |
|---------|---------|---------|------|
| audit:manage | 用户审核 | menu | 审核菜单 |
| audit:pending | 待审核列表 | api | 查看待审核用户 |
| audit:approve | 审核用户 | button | 审核通过/拒绝 |
| audit:batch | 批量审核 | button | 批量审核操作 |
| audit:records | 审核记录 | api | 查看审核记录 |

## 💡 使用示例

### 示例1：完整注册到登录流程

```bash
# 1. 用户注册
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "newuser",
    "password": "123456",
    "email": "newuser@example.com"
  }'

# 2. 尝试登录（失败 - 待审核）
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "newuser",
    "password": "123456"
  }'

# 3. 管理员登录
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "admin123"
  }'

# 4. 管理员审核通过
curl -X POST http://localhost:3000/api/audit/users/2 \
  -H "Authorization: Bearer <admin_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "auditStatus": 1,
    "auditRemark": "审核通过"
  }'

# 5. 用户再次登录（成功）
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "newuser",
    "password": "123456"
  }'
```

## 📊 数据库查询示例

### 查看所有待审核用户
```sql
SELECT id, username, email, phone, created_at 
FROM users 
WHERE audit_status = 0 
ORDER BY created_at ASC;
```

### 查看用户审核记录
```sql
SELECT 
  ua.id,
  ua.audit_status,
  ua.audit_remark,
  ua.audit_time,
  u1.username AS user_name,
  u2.username AS auditor_name
FROM user_audits ua
LEFT JOIN users u1 ON ua.user_id = u1.id
LEFT JOIN users u2 ON ua.auditor_id = u2.id
ORDER BY ua.audit_time DESC;
```

### 审核统计
```sql
SELECT 
  COUNT(*) AS total,
  SUM(CASE WHEN audit_status = 0 THEN 1 ELSE 0 END) AS pending,
  SUM(CASE WHEN audit_status = 1 THEN 1 ELSE 0 END) AS approved,
  SUM(CASE WHEN audit_status = 2 THEN 1 ELSE 0 END) AS rejected
FROM users;
```

## ✅ 测试清单

- [x] 用户注册成功，状态为待审核
- [x] 待审核用户无法登录
- [x] 管理员可以查看待审核列表
- [x] 管理员可以审核通过用户
- [x] 管理员可以审核拒绝用户
- [x] 审核通过的用户可以登录
- [x] 审核拒绝的用户无法登录
- [x] 审核记录正确保存
- [x] 批量审核功能正常
- [x] 审核统计数据准确

## 🎯 核心代码说明

### 注册时设置待审核状态
```typescript
// src/services/auth.service.ts
const user = await User.create({
  username,
  password: hashedPassword,
  email,
  phone,
  status: 1,
  auditStatus: 0 // 待审核
});
```

### 登录时检查审核状态
```typescript
// src/services/auth.service.ts
if (user.auditStatus === 0) {
  throw new Error('您的账号正在审核中，请耐心等待');
}

if (user.auditStatus === 2) {
  const remark = user.auditRemark ? `，原因：${user.auditRemark}` : '';
  throw new Error(`您的账号审核未通过${remark}`);
}
```

### 审核时更新状态
```typescript
// src/services/userAudit.service.ts
await user.update({
  auditStatus,
  auditRemark,
  auditTime: new Date(),
  auditorId
});

// 创建审核记录
await UserAudit.create({
  userId,
  auditStatus,
  auditRemark,
  auditorId,
  auditTime: new Date()
});
```

## 🚀 快速开始

1. **启动服务**
```bash
npm run dev
```

2. **使用 api-test-audit.http 测试**
   - 打开 VS Code
   - 安装 REST Client 扩展
   - 打开 `api-test-audit.http`
   - 按顺序执行请求

3. **默认管理员账号**
   - 用户名：`admin`
   - 密码：`admin123`

---

✅ **现在您的用户注册审核系统已完全配置好，可以开始测试了！**
