const mysql = require('mysql2/promise');

async function addCallbackUrlField() {
  console.log('🔧 开始添加 callback_url 字段到 apps 表...\n');
  
  try {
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
        AND TABLE_NAME = 'apps' 
        AND COLUMN_NAME = 'callback_url'
    `);

    if (columns.length > 0) {
      console.log('⚠️  字段 callback_url 已存在，无需重复添加');
      await connection.end();
      return;
    }

    console.log('📝 字段不存在，开始添加...');

    // 添加字段
    await connection.query(`
      ALTER TABLE apps 
      ADD COLUMN callback_url VARCHAR(500) NULL DEFAULT NULL 
      COMMENT '回调地址，用于任务完成后通知应用' 
      AFTER icon_url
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
        AND TABLE_NAME = 'apps'
        AND COLUMN_NAME = 'callback_url'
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

addCallbackUrlField();
