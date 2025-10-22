const mysql = require('mysql2/promise');

async function addPageDurationField() {
  console.log('🔧 开始添加 page_duration 字段...\n');
  
  try {
    // 创建数据库连接
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '13249709366',
      database: 'jifen'
    });

    console.log('✅ 数据库连接成功');

    // 检查字段是否已存在
    const [columns] = await connection.query(`
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = 'jifen' 
        AND TABLE_NAME = 'tasks' 
        AND COLUMN_NAME = 'page_duration'
    `);

    if (columns.length > 0) {
      console.log('⚠️  字段 page_duration 已存在，无需重复添加');
      await connection.end();
      return;
    }

    console.log('📝 字段不存在，开始添加...');

    // 添加字段
    await connection.query(`
      ALTER TABLE tasks 
      ADD COLUMN page_duration INT UNSIGNED NULL DEFAULT NULL 
      COMMENT '页面停留时长(秒)，用于验证用户是否完成任务' 
      AFTER jump_url
    `);

    console.log('✅ 字段添加成功！');

    // 验证字段
    const [result] = await connection.query(`
      SELECT 
        COLUMN_NAME,
        COLUMN_TYPE,
        IS_NULLABLE,
        COLUMN_DEFAULT,
        COLUMN_COMMENT
      FROM 
        INFORMATION_SCHEMA.COLUMNS
      WHERE 
        TABLE_SCHEMA = 'jifen'
        AND TABLE_NAME = 'tasks'
        AND COLUMN_NAME = 'page_duration'
    `);

    console.log('\n📊 字段信息:');
    console.log(result[0]);

    await connection.end();
    console.log('\n🎉 完成！');

  } catch (error) {
    console.error('❌ 错误:', error.message);
    process.exit(1);
  }
}

// 运行
addPageDurationField();
