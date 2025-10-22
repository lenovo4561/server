/**
 * 数据库迁移脚本 - 多APP应用管理
 * 执行方式: node scripts/migrate-apps.js
 */

const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

// 数据库配置
const dbConfig = {
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: '13249709366',
  database: 'jifen',
  multipleStatements: true // 允许执行多条SQL语句
};

async function migrate() {
  let connection;

  try {
    console.log('================================');
    console.log('积分墙系统 - 多APP应用管理迁移');
    console.log('================================\n');

    // 读取SQL文件
    const sqlFilePath = path.join(__dirname, '../../database/apps_migration.sql');
    console.log(`读取SQL文件: ${sqlFilePath}`);
    
    if (!fs.existsSync(sqlFilePath)) {
      throw new Error('SQL文件不存在: ' + sqlFilePath);
    }

    const sql = fs.readFileSync(sqlFilePath, 'utf8');
    console.log('SQL文件读取成功\n');

    // 连接数据库
    console.log(`连接数据库: ${dbConfig.host}:${dbConfig.port}/${dbConfig.database}`);
    connection = await mysql.createConnection(dbConfig);
    console.log('数据库连接成功\n');

    // 执行迁移
    console.log('开始执行迁移...\n');
    await connection.query(sql);
    console.log('迁移SQL执行成功\n');

    // 验证迁移
    console.log('验证迁移结果...\n');

    // 检查apps表
    const [appsTables] = await connection.query("SHOW TABLES LIKE 'apps'");
    console.log(`✓ apps表: ${appsTables.length > 0 ? '创建成功' : '创建失败'}`);

    // 检查app_id字段
    const [tasksColumns] = await connection.query("SHOW COLUMNS FROM tasks LIKE 'app_id'");
    console.log(`✓ tasks.app_id: ${tasksColumns.length > 0 ? '添加成功' : '添加失败'}`);

    const [adColumns] = await connection.query("SHOW COLUMNS FROM ad_configs LIKE 'app_id'");
    console.log(`✓ ad_configs.app_id: ${adColumns.length > 0 ? '添加成功' : '添加失败'}`);

    const [signinColumns] = await connection.query("SHOW COLUMNS FROM signin_configs LIKE 'app_id'");
    console.log(`✓ signin_configs.app_id: ${signinColumns.length > 0 ? '添加成功' : '添加失败'}`);

    console.log('\n================================');
    console.log('迁移成功完成!');
    console.log('================================\n');

    console.log('已完成以下操作:');
    console.log('1. 创建 apps 表');
    console.log('2. 在 tasks 表添加 app_id 字段');
    console.log('3. 在 ad_configs 表添加 app_id 字段');
    console.log('4. 在 signin_configs 表添加 app_id 字段\n');

    console.log('提示:');
    console.log('- 现有数据的 app_id 默认为 NULL (全局配置)');
    console.log('- 新创建的任务/广告/签到配置需要关联到具体的APP');
    console.log('- 请访问后台管理 → 积分墙管理 → APP管理 创建应用\n');

  } catch (error) {
    console.error('\n================================');
    console.error('迁移失败!');
    console.error('================================\n');
    console.error('错误信息:', error.message);
    console.error('\n请检查:');
    console.error('1. MySQL是否正在运行');
    console.error('2. 数据库配置是否正确 (host, user, password, database)');
    console.error('3. 用户权限是否足够');
    console.error('4. apps_migration.sql 文件是否存在\n');

    if (error.code === 'ER_TABLE_EXISTS_ERROR') {
      console.error('提示: apps表已存在,可能已经执行过迁移');
    } else if (error.code === 'ER_DUP_FIELDNAME') {
      console.error('提示: app_id字段已存在,可能已经执行过迁移');
    } else if (error.code === 'ECONNREFUSED') {
      console.error('提示: 无法连接MySQL,请确保MySQL服务正在运行');
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('提示: 数据库认证失败,请检查用户名和密码');
    }

    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
      console.log('数据库连接已关闭');
    }
  }
}

// 执行迁移
migrate().catch(console.error);
