-- =============================================
-- 用户管理系统数据库设计
-- 数据库名称: jifen
-- 功能：用户注册、登录、审核
-- =============================================

USE jifen;

-- 1. 用户表 (users)
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '用户ID',
  `username` VARCHAR(50) NOT NULL UNIQUE COMMENT '用户名',
  `password` VARCHAR(255) NOT NULL COMMENT '密码（加密存储）',
  `email` VARCHAR(100) DEFAULT NULL COMMENT '邮箱',
  `phone` VARCHAR(20) DEFAULT NULL COMMENT '手机号',
  `avatar` VARCHAR(255) DEFAULT NULL COMMENT '头像URL',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '账号状态：0-禁用 1-启用',
  `audit_status` TINYINT NOT NULL DEFAULT 0 COMMENT '审核状态：0-待审核 1-审核通过 2-审核拒绝',
  `audit_remark` VARCHAR(255) DEFAULT NULL COMMENT '审核备注',
  `audit_time` DATETIME DEFAULT NULL COMMENT '审核时间',
  `auditor_id` INT UNSIGNED DEFAULT NULL COMMENT '审核人ID',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_username` (`username`),
  INDEX `idx_email` (`email`),
  INDEX `idx_phone` (`phone`),
  INDEX `idx_audit_status` (`audit_status`),
  INDEX `idx_auditor_id` (`auditor_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';

-- 2. 角色表 (roles)
DROP TABLE IF EXISTS `roles`;
CREATE TABLE `roles` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '角色ID',
  `name` VARCHAR(50) NOT NULL UNIQUE COMMENT '角色名称',
  `code` VARCHAR(50) NOT NULL UNIQUE COMMENT '角色编码',
  `description` VARCHAR(255) DEFAULT NULL COMMENT '角色描述',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：0-禁用 1-启用',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='角色表';

-- 3. 权限表 (permissions)
DROP TABLE IF EXISTS `permissions`;
CREATE TABLE `permissions` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '权限ID',
  `name` VARCHAR(50) NOT NULL COMMENT '权限名称',
  `code` VARCHAR(50) NOT NULL UNIQUE COMMENT '权限编码',
  `type` VARCHAR(20) NOT NULL COMMENT '权限类型：menu-菜单 button-按钮 api-接口',
  `parent_id` INT UNSIGNED DEFAULT NULL COMMENT '父级权限ID',
  `path` VARCHAR(255) DEFAULT NULL COMMENT '路径/接口地址',
  `method` VARCHAR(10) DEFAULT NULL COMMENT 'HTTP方法',
  `icon` VARCHAR(50) DEFAULT NULL COMMENT '图标',
  `sort` INT NOT NULL DEFAULT 0 COMMENT '排序',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：0-禁用 1-启用',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_code` (`code`),
  INDEX `idx_type` (`type`),
  INDEX `idx_parent_id` (`parent_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='权限表';

-- 4. 用户角色关联表 (user_roles)
DROP TABLE IF EXISTS `user_roles`;
CREATE TABLE `user_roles` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '关联ID',
  `user_id` INT UNSIGNED NOT NULL COMMENT '用户ID',
  `role_id` INT UNSIGNED NOT NULL COMMENT '角色ID',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE KEY `uk_user_role` (`user_id`, `role_id`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_role_id` (`role_id`),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`role_id`) REFERENCES `roles`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户角色关联表';

-- 5. 角色权限关联表 (role_permissions)
DROP TABLE IF EXISTS `role_permissions`;
CREATE TABLE `role_permissions` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '关联ID',
  `role_id` INT UNSIGNED NOT NULL COMMENT '角色ID',
  `permission_id` INT UNSIGNED NOT NULL COMMENT '权限ID',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE KEY `uk_role_permission` (`role_id`, `permission_id`),
  INDEX `idx_role_id` (`role_id`),
  INDEX `idx_permission_id` (`permission_id`),
  FOREIGN KEY (`role_id`) REFERENCES `roles`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`permission_id`) REFERENCES `permissions`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='角色权限关联表';

-- 6. 用户审核记录表 (user_audits)
DROP TABLE IF EXISTS `user_audits`;
CREATE TABLE `user_audits` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '审核记录ID',
  `user_id` INT UNSIGNED NOT NULL COMMENT '用户ID',
  `audit_status` TINYINT NOT NULL COMMENT '审核状态：1-通过 2-拒绝',
  `audit_remark` VARCHAR(255) DEFAULT NULL COMMENT '审核备注',
  `auditor_id` INT UNSIGNED NOT NULL COMMENT '审核人ID',
  `audit_time` DATETIME NOT NULL COMMENT '审核时间',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_auditor_id` (`auditor_id`),
  INDEX `idx_audit_time` (`audit_time`),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户审核记录表';

-- =============================================
-- 初始化数据
-- =============================================

-- 插入默认角色
INSERT INTO `roles` (`name`, `code`, `description`, `status`) VALUES
('超级管理员', 'admin', '拥有所有权限', 1),
('普通用户', 'user', '普通用户角色', 1);

-- 插入默认权限
INSERT INTO `permissions` (`name`, `code`, `type`, `parent_id`, `path`, `method`, `icon`, `sort`, `status`) VALUES
-- 用户管理
(1, '用户管理', 'user:manage', 'menu', NULL, '/users', NULL, 'user', 1, 1),
(2, '用户列表', 'user:list', 'api', 1, '/api/users', 'GET', NULL, 1, 1),
(3, '用户详情', 'user:view', 'api', 1, '/api/users/:id', 'GET', NULL, 2, 1),
(4, '创建用户', 'user:create', 'button', 1, NULL, NULL, NULL, 3, 1),
(5, '更新用户', 'user:update', 'button', 1, NULL, NULL, NULL, 4, 1),
(6, '删除用户', 'user:delete', 'button', 1, NULL, NULL, NULL, 5, 1),

-- 用户审核
(7, '用户审核', 'audit:manage', 'menu', NULL, '/audit', NULL, 'audit', 2, 1),
(8, '待审核列表', 'audit:pending', 'api', 7, '/api/audit/pending', 'GET', NULL, 1, 1),
(9, '审核用户', 'audit:approve', 'button', 7, NULL, NULL, NULL, 2, 1),
(10, '批量审核', 'audit:batch', 'button', 7, NULL, NULL, NULL, 3, 1),
(11, '审核记录', 'audit:records', 'api', 7, '/api/audit/records/:id', 'GET', NULL, 4, 1),

-- 角色管理
(12, '角色管理', 'role:manage', 'menu', NULL, '/roles', NULL, 'team', 3, 1),
(13, '角色列表', 'role:list', 'api', 12, '/api/roles', 'GET', NULL, 1, 1),
(14, '角色详情', 'role:view', 'api', 12, '/api/roles/:id', 'GET', NULL, 2, 1),
(15, '创建角色', 'role:create', 'button', 12, NULL, NULL, NULL, 3, 1),
(16, '更新角色', 'role:update', 'button', 12, NULL, NULL, NULL, 4, 1),
(17, '删除角色', 'role:delete', 'button', 12, NULL, NULL, NULL, 5, 1),
(18, '分配权限', 'role:assign', 'button', 12, NULL, NULL, NULL, 6, 1),

-- 权限管理
(19, '权限管理', 'permission:manage', 'menu', NULL, '/permissions', NULL, 'lock', 4, 1),
(20, '权限列表', 'permission:list', 'api', 19, '/api/permissions', 'GET', NULL, 1, 1),
(21, '权限详情', 'permission:view', 'api', 19, '/api/permissions/:id', 'GET', NULL, 2, 1),
(22, '创建权限', 'permission:create', 'button', 19, NULL, NULL, NULL, 3, 1),
(23, '更新权限', 'permission:update', 'button', 19, NULL, NULL, NULL, 4, 1),
(24, '删除权限', 'permission:delete', 'button', 19, NULL, NULL, NULL, 5, 1);

-- 给超级管理员角色分配所有权限
INSERT INTO `role_permissions` (`role_id`, `permission_id`)
SELECT 1, `id` FROM `permissions`;

-- 插入默认管理员账号（密码：admin123，已加密）
-- 注意：这里的密码是 bcrypt 加密后的 'admin123'
INSERT INTO `users` (`username`, `password`, `email`, `status`, `audit_status`) VALUES
('admin', '$2a$10$YourEncryptedPasswordHashHere', 'admin@example.com', 1, 1);

-- 给管理员分配超级管理员角色
INSERT INTO `user_roles` (`user_id`, `role_id`) VALUES (1, 1);

-- =============================================
-- 查看表结构
-- =============================================
SHOW TABLES;
DESC users;
