# 项目学习路线图

## 📚 适合人群

- Node.js 初学者
- 想学习 Koa 框架的开发者
- 需要了解 RBAC 权限系统的同学
- TypeScript 入门者

## 🎯 学习目标

通过本项目，你将学会：

1. ✅ Koa 框架的基本使用
2. ✅ TypeScript 在实际项目中的应用
3. ✅ RESTful API 设计规范
4. ✅ JWT 身份认证机制
5. ✅ RBAC 权限管理系统设计
6. ✅ Sequelize ORM 数据库操作
7. ✅ 项目分层架构（MVC）

## 📖 学习路线

### 第一阶段：环境搭建与基础理解（1-2天）

#### 1. 了解项目结构
```
- 阅读 README.md
- 查看项目目录结构
- 理解各文件夹的作用
```

#### 2. 配置开发环境
```
- 安装 Node.js 和 MySQL
- 配置 .env 文件
- 启动项目
```

#### 3. 测试基本接口
```
- 使用 api-test.http 测试登录接口
- 理解 JWT Token 的工作原理
- 查看数据库表结构
```

**学习重点:**
- Koa 中间件的概念
- 环境变量的使用
- 数据库连接配置

---

### 第二阶段：核心模块理解（3-5天）

#### 1. 认证模块（Auth）

**文件位置:**
- `src/controllers/auth.controller.ts` - 认证控制器
- `src/services/auth.service.ts` - 认证业务逻辑
- `src/routes/auth.routes.ts` - 认证路由

**学习要点:**
```typescript
// 1. 密码加密
await bcrypt.hash(password, 10)

// 2. 密码验证
await bcrypt.compare(password, hashedPassword)

// 3. 生成 Token
jwt.sign(payload, secret, { expiresIn: '7d' })

// 4. 验证 Token
jwt.verify(token, secret)
```

**实践任务:**
- [ ] 实现注册功能
- [ ] 实现登录功能
- [ ] 添加邮箱验证
- [ ] 实现找回密码功能

---

#### 2. 权限模块（RBAC）

**文件位置:**
- `src/models/user.model.ts` - 用户模型
- `src/models/role.model.ts` - 角色模型
- `src/models/permission.model.ts` - 权限模型
- `src/middleware/auth.middleware.ts` - 权限中间件

**学习要点:**
```typescript
// 1. 多对多关联
User.belongsToMany(Role, { through: UserRole })

// 2. 查询关联数据
User.findByPk(id, {
  include: [{ model: Role, include: [Permission] }]
})

// 3. 权限检查
const hasPermission = permissions.includes(requiredPermission)
```

**实践任务:**
- [ ] 理解用户-角色-权限的关系
- [ ] 创建新角色并分配权限
- [ ] 给用户分配角色
- [ ] 测试权限验证

---

#### 3. 数据模型（Models）

**文件位置:**
- `src/models/*.model.ts` - 各数据模型定义
- `src/models/index.ts` - 模型关联配置

**学习要点:**
```typescript
// 1. 定义模型
class User extends Model<UserAttributes> {
  public id!: number;
  public username!: string;
}

// 2. 初始化模型
User.init({
  id: { type: DataTypes.INTEGER, primaryKey: true },
  username: { type: DataTypes.STRING, unique: true }
}, { sequelize })

// 3. 模型方法
await User.create({ username, password })
await User.findOne({ where: { username } })
await User.update({ email }, { where: { id } })
```

**实践任务:**
- [ ] 创建新的数据模型（如：文章表）
- [ ] 定义模型关联关系
- [ ] 实现 CRUD 操作

---

### 第三阶段：业务开发（5-7天）

#### 1. 用户管理模块

**学习目标:**
- RESTful API 设计
- 分页查询实现
- 搜索功能实现

**实践任务:**
- [ ] 添加用户头像上传功能
- [ ] 实现用户状态管理（启用/禁用）
- [ ] 添加批量删除功能
- [ ] 实现用户导出功能

---

#### 2. 角色管理模块

**学习目标:**
- 角色权限分配
- 数据关联操作
- 事务处理

**实践任务:**
- [ ] 实现角色复制功能
- [ ] 添加角色继承
- [ ] 实现数据权限（不同角色看不同数据）

---

#### 3. 权限管理模块

**学习目标:**
- 树形结构数据处理
- 递归查询
- 权限树展示

**实践任务:**
- [ ] 实现权限树的拖拽排序
- [ ] 添加权限图标选择
- [ ] 实现按钮级别权限控制

---

### 第四阶段：功能扩展（7-10天）

#### 扩展功能建议：

1. **日志系统**
   - 操作日志记录
   - 登录日志
   - 异常日志

2. **文件上传**
   - 头像上传
   - 文件管理
   - 图片裁剪

3. **消息通知**
   - 站内消息
   - 邮件通知
   - WebSocket 实时通知

4. **数据统计**
   - 用户统计
   - 访问统计
   - Dashboard 面板

5. **系统配置**
   - 系统设置
   - 字典管理
   - 参数配置

---

### 第五阶段：优化与部署（3-5天）

#### 1. 性能优化
```
- Redis 缓存
- 数据库查询优化
- 接口响应时间优化
```

#### 2. 安全加固
```
- 参数验证
- SQL 注入防护
- XSS 防护
- 限流策略
```

#### 3. 项目部署
```
- PM2 进程管理
- Nginx 反向代理
- Docker 容器化
- CI/CD 自动化部署
```

---

## 💡 学习建议

### 1. 循序渐进
- 不要急于求成，一步一步来
- 先理解再动手
- 遇到问题多思考

### 2. 动手实践
- 跟着代码敲一遍
- 修改代码看效果
- 尝试添加新功能

### 3. 查阅文档
- [Koa 官方文档](https://koajs.com/)
- [Sequelize 文档](https://sequelize.org/)
- [TypeScript 文档](https://www.typescriptlang.org/)

### 4. 代码调试
- 使用 console.log 打印变量
- 使用 VS Code 调试器
- 查看数据库数据

### 5. 记录笔记
- 记录遇到的问题
- 总结学到的知识
- 写技术博客

---

## 🔍 关键知识点

### 1. Koa 洋葱模型
```javascript
app.use(async (ctx, next) => {
  console.log('1. 进入中间件');
  await next();  // 调用下一个中间件
  console.log('4. 返回中间件');
});

app.use(async (ctx, next) => {
  console.log('2. 进入下一个中间件');
  await next();
  console.log('3. 返回上一个中间件');
});
```

### 2. async/await 异步处理
```javascript
// 串行执行
const user = await User.findOne({ where: { id } });
const roles = await user.getRoles();

// 并行执行
const [users, roles] = await Promise.all([
  User.findAll(),
  Role.findAll()
]);
```

### 3. TypeScript 类型
```typescript
// 接口定义
interface UserAttributes {
  id: number;
  username: string;
}

// 类型安全
const user: UserAttributes = {
  id: 1,
  username: 'admin'
};
```

### 4. Sequelize 查询
```typescript
// 条件查询
User.findOne({ where: { username: 'admin' } })

// 关联查询
User.findByPk(id, { include: [Role] })

// 分页查询
User.findAndCountAll({ limit: 10, offset: 0 })
```

---

## 📝 练习题

### 初级（完成 5 个）
1. 实现用户个人资料修改功能
2. 添加用户头像上传接口
3. 实现密码修改功能
4. 添加用户搜索功能
5. 实现用户列表导出

### 中级（完成 3 个）
1. 实现部门管理模块
2. 添加数据权限控制
3. 实现操作日志记录
4. 添加 Redis 缓存
5. 实现文件上传功能

### 高级（挑战）
1. 实现动态路由生成
2. 添加 WebSocket 实时通知
3. 实现数据库读写分离
4. 添加 ElasticSearch 全文搜索
5. 实现微服务架构拆分

---

## 🎓 推荐资源

### 视频教程
- Node.js 入门教程
- Koa 框架实战
- TypeScript 从入门到精通
- MySQL 数据库教程

### 书籍推荐
- 《Node.js 开发指南》
- 《深入浅出 Node.js》
- 《JavaScript 高级程序设计》

### 社区资源
- [Koa GitHub](https://github.com/koajs/koa)
- [Sequelize GitHub](https://github.com/sequelize/sequelize)
- [掘金社区](https://juejin.cn/)
- [思否社区](https://segmentfault.com/)

---

## ❓ 常见问题解答

### Q1: 为什么选择 Koa 而不是 Express？
A: Koa 更轻量，原生支持 async/await，中间件设计更优雅。

### Q2: TypeScript 必须学吗？
A: 不是必须，但强烈建议。TypeScript 能提高代码质量和开发效率。

### Q3: 如何调试代码？
A: 使用 VS Code 的调试功能，或者用 console.log 打印变量。

### Q4: 遇到错误怎么办？
A: 1) 查看错误信息 2) 搜索引擎搜索 3) 查看文档 4) 询问社区

### Q5: 学完这个项目能做什么？
A: 可以独立开发后台管理系统，理解前后端分离架构，为找工作做准备。

---

## 🎯 学习检查清单

完成以下任务，说明你已经掌握了本项目：

- [ ] 能独立搭建项目环境
- [ ] 理解 Koa 中间件机制
- [ ] 能实现用户注册登录功能
- [ ] 理解 RBAC 权限模型
- [ ] 能操作 Sequelize ORM
- [ ] 能设计 RESTful API
- [ ] 理解 JWT 认证流程
- [ ] 能处理异步操作
- [ ] 能进行错误处理
- [ ] 能添加新的功能模块

---

## 🚀 下一步计划

学完这个项目后，你可以：

1. **前端开发**
   - 学习 Vue3/React
   - 开发管理后台前端
   - 前后端联调

2. **进阶学习**
   - 学习 NestJS 框架
   - 微服务架构
   - GraphQL API

3. **实战项目**
   - 开发自己的项目
   - 参与开源项目
   - 准备面试

---

祝你学习顺利！有问题随时交流 💪
