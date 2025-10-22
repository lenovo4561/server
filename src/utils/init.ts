import bcrypt from 'bcryptjs';
import { User, Role, Permission } from '../models';
import { syncDatabase } from '../config/database';
import config from '../config';

// 初始化数据库数据
export const initDatabase = async () => {
  try {
    console.log('🔄 开始初始化数据库...');

    // 创建默认权限
    const permissions = await Permission.bulkCreate([
      // 用户管理权限
      { name: '用户管理', code: 'user:manage', type: 'menu', path: '/users', icon: 'user', sort: 1, status: 1 },
      { name: '用户列表', code: 'user:list', type: 'api', path: '/api/users', method: 'GET', sort: 1, status: 1, parentId: 1 },
      { name: '用户详情', code: 'user:view', type: 'api', path: '/api/users/:id', method: 'GET', sort: 2, status: 1, parentId: 1 },
      { name: '创建用户', code: 'user:create', type: 'button', sort: 3, status: 1, parentId: 1 },
      { name: '更新用户', code: 'user:update', type: 'button', sort: 4, status: 1, parentId: 1 },
      { name: '删除用户', code: 'user:delete', type: 'button', sort: 5, status: 1, parentId: 1 },

      // 角色管理权限
      { name: '角色管理', code: 'role:manage', type: 'menu', path: '/roles', icon: 'team', sort: 2, status: 1 },
      { name: '角色列表', code: 'role:list', type: 'api', path: '/api/roles', method: 'GET', sort: 1, status: 1, parentId: 7 },
      { name: '角色详情', code: 'role:view', type: 'api', path: '/api/roles/:id', method: 'GET', sort: 2, status: 1, parentId: 7 },
      { name: '创建角色', code: 'role:create', type: 'button', sort: 3, status: 1, parentId: 7 },
      { name: '更新角色', code: 'role:update', type: 'button', sort: 4, status: 1, parentId: 7 },
      { name: '删除角色', code: 'role:delete', type: 'button', sort: 5, status: 1, parentId: 7 },
      { name: '分配权限', code: 'role:assign', type: 'button', sort: 6, status: 1, parentId: 7 },

      // 权限管理权限
      { name: '权限管理', code: 'permission:manage', type: 'menu', path: '/permissions', icon: 'lock', sort: 3, status: 1 },
      { name: '权限列表', code: 'permission:list', type: 'api', path: '/api/permissions', method: 'GET', sort: 1, status: 1, parentId: 14 },
      { name: '权限详情', code: 'permission:view', type: 'api', path: '/api/permissions/:id', method: 'GET', sort: 2, status: 1, parentId: 14 },
      { name: '创建权限', code: 'permission:create', type: 'button', sort: 3, status: 1, parentId: 14 },
      { name: '更新权限', code: 'permission:update', type: 'button', sort: 4, status: 1, parentId: 14 },
      { name: '删除权限', code: 'permission:delete', type: 'button', sort: 5, status: 1, parentId: 14 },
    ]);

    console.log('✅ 权限数据初始化完成');

    // 创建管理员角色
    const adminRole = await Role.create({
      name: '超级管理员',
      code: 'admin',
      description: '拥有所有权限',
      status: 1
    });

    // 创建普通用户角色
    const userRole = await Role.create({
      name: '普通用户',
      code: 'user',
      description: '普通用户',
      status: 1
    });

    console.log('✅ 角色数据初始化完成');

    // 给管理员角色分配所有权限
    await (adminRole as any).setPermissions(permissions);

    console.log('✅ 权限分配完成');

    // 创建管理员账号
    const hashedPassword = await bcrypt.hash(config.admin.password, 10);
    const adminUser = await User.create({
      username: config.admin.username,
      password: hashedPassword,
      email: 'admin@example.com',
      status: 1
    });

    // 给管理员用户分配管理员角色
    await (adminUser as any).addRole(adminRole);

    console.log('✅ 管理员账号创建完成');
    console.log('📝 管理员账号:', config.admin.username);
    console.log('📝 管理员密码:', config.admin.password);
    console.log('✅ 数据库初始化完成！');

  } catch (error) {
    console.error('❌ 数据库初始化失败:', error);
    throw error;
  }
};

// 重置数据库
export const resetDatabase = async () => {
  await syncDatabase(true); // force: true 会删除所有表并重新创建
  await initDatabase();
};
