const mysql = require('mysql2/promise');

async function checkPageDuration() {
  console.log('🔍 检查 tasks 表中的 page_duration 字段数据...\n');
  
  try {
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '13249709366',
      database: 'jifen'
    });

    console.log('✅ 数据库连接成功\n');

    // 查看表结构
    console.log('📊 表结构信息:');
    const [columns] = await connection.query(`
      SELECT 
        COLUMN_NAME,
        COLUMN_TYPE,
        IS_NULLABLE,
        COLUMN_DEFAULT
      FROM 
        INFORMATION_SCHEMA.COLUMNS
      WHERE 
        TABLE_SCHEMA = 'jifen'
        AND TABLE_NAME = 'tasks'
        AND COLUMN_NAME IN ('jump_url', 'page_duration', 'reward_points')
      ORDER BY ORDINAL_POSITION
    `);
    console.table(columns);

    // 查看所有任务的 page_duration 数据
    console.log('\n📋 所有任务的 page_duration 数据:');
    const [tasks] = await connection.query(`
      SELECT 
        id,
        title,
        jump_url,
        page_duration,
        reward_points,
        status
      FROM tasks
      ORDER BY id DESC
      LIMIT 10
    `);
    console.table(tasks);

    // 统计
    const [stats] = await connection.query(`
      SELECT 
        COUNT(*) as total_tasks,
        COUNT(page_duration) as has_duration,
        COUNT(jump_url) as has_jump_url
      FROM tasks
      WHERE status = 1
    `);
    console.log('\n📊 统计信息:');
    console.table(stats);

    await connection.end();

  } catch (error) {
    console.error('❌ 错误:', error.message);
    process.exit(1);
  }
}

checkPageDuration();
