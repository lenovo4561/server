const mysql = require('mysql2/promise');

async function createConfigTable() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '13249709366',
    database: 'jifen',
    multipleStatements: true
  });

  try {
    console.log('🔧 开始创建 offerwall_configs 表...\n');

    // 读取SQL文件内容
    const fs = require('fs');
    const path = require('path');
    const sqlContent = fs.readFileSync(
      path.join(__dirname, 'create-offerwall-configs.sql'),
      'utf8'
    );

    // 执行SQL
    await connection.query(sqlContent);
    
    console.log('✅ 表创建成功！\n');

    // 查询插入的数据
    const [rows] = await connection.query(
      'SELECT config_type, COUNT(*) as count FROM offerwall_configs GROUP BY config_type'
    );

    console.log('📊 配置数据统计：');
    rows.forEach(row => {
      console.log(`  - ${row.config_type}: ${row.count} 条`);
    });

    console.log('\n✨ 完成！');
  } catch (error) {
    console.error('❌ 错误:', error.message);
    throw error;
  } finally {
    await connection.end();
  }
}

createConfigTable()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));
