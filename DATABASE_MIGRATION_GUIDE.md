# 数据库迁移步骤指南

## 方式一：使用MySQL命令行工具

### 步骤1：打开MySQL命令行
1. 打开 MySQL Command Line Client
2. 或者使用 CMD/PowerShell 运行：`mysql -u root -p`

### 步骤2：输入密码并连接数据库
```sql
-- 输入MySQL root密码后，切换到jifen数据库
USE jifen;
```

### 步骤3：复制粘贴SQL脚本
打开 `server/database/offerwall_migration.sql` 文件，复制全部内容，粘贴到MySQL命令行中执行。

### 步骤4：验证表已创建
```sql
-- 查看表是否存在
SHOW TABLES LIKE 'offerwall_configs';

-- 查看表结构
DESC offerwall_configs;

-- 应该看到包含以下字段的表：
-- id, app_id, name, type, platform, status, theme, 
-- title_color, title_bg, ad_text_color, ad_content_color,
-- ad_bg_color, ad_inner_bg_color, ad_button_text_color, 
-- ad_button_color, background_color, positions, 等等
```

---

## 方式二：使用MySQL Workbench（推荐）

### 步骤1：打开MySQL Workbench
连接到你的 MySQL 服务器

### 步骤2：选择数据库
在左侧 Schemas 面板中选择 `jifen` 数据库

### 步骤3：执行SQL脚本
1. 点击菜单 `File` → `Open SQL Script`
2. 选择文件：`server/database/offerwall_migration.sql`
3. 点击工具栏的 ⚡ (Execute) 按钮执行脚本

### 步骤4：刷新并验证
1. 刷新 Schemas 面板
2. 展开 `jifen` → `Tables`
3. 应该能看到 `offerwall_configs` 表

---

## 方式三：使用Navicat/DBeaver等工具

### 步骤1：连接数据库
打开你喜欢的数据库管理工具，连接到MySQL

### 步骤2：选择jifen数据库

### 步骤3：导入SQL文件
- Navicat: 右键数据库 → 执行SQL文件 → 选择 `offerwall_migration.sql`
- DBeaver: 打开SQL编辑器 → 导入文件 → 执行

---

## 方式四：使用命令行（如果MySQL在PATH中）

```bash
# 进入server目录
cd d:\Desktop\jifen\server

# 执行迁移脚本
mysql -u root -p jifen < database/offerwall_migration.sql

# 验证
mysql -u root -p -e "USE jifen; SHOW TABLES LIKE 'offerwall_configs';"
```

---

## 验证步骤

执行以下SQL查询来验证表已正确创建：

```sql
USE jifen;

-- 1. 检查表是否存在
SHOW TABLES LIKE 'offerwall_configs';

-- 2. 查看表结构
DESC offerwall_configs;

-- 3. 查看所有字段
SHOW FULL COLUMNS FROM offerwall_configs;

-- 4. 验证索引
SHOW INDEX FROM offerwall_configs;
```

预期结果应该显示一个包含约60个字段的表，包括：
- 基本字段：id, app_id, name, type, platform, status, theme
- 颜色配置：title_color, title_bg, ad_text_color, ad_content_color, ad_bg_color, ad_inner_bg_color, ad_button_text_color, ad_button_color, background_color
- 其他配置：positions, auto_refresh, display_count, extra_config
- 时间戳：created_at, updated_at

---

## 常见问题

### Q1: ERROR 1146: Table doesn't exist
**解决**: 确保你在正确的数据库中 (`USE jifen;`)

### Q2: ERROR 1050: Table already exists
**解决**: 脚本中已包含 `DROP TABLE IF EXISTS`，如果仍报错，手动删除：
```sql
DROP TABLE IF EXISTS offerwall_configs;
```

### Q3: ERROR 1452: Cannot add foreign key constraint
**解决**: 确保 `apps` 表已经存在（这是外键引用的表）
```sql
-- 检查apps表是否存在
SHOW TABLES LIKE 'apps';

-- 如果不存在，先执行apps迁移脚本
source database/apps_migration.sql;
```

---

## 完成后的检查

✅ 表已创建  
✅ 所有字段都存在  
✅ 索引已创建  
✅ 外键约束已添加  

现在可以启动后端服务了：

```bash
cd server
npm run dev
```

后端服务应该能正常启动，并且可以访问以下API：
- `POST /api/offerwall-configs` - 创建配置
- `GET /api/offerwall-configs` - 获取列表
- `POST /api/offerwall-configs/:id/lock` - 锁定配置
- `GET /api/client/offerwall-configs` - 客户端获取配置
