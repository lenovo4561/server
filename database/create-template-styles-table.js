const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function createTemplateStylesTable() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '13249709366',
    database: 'jifen',
    multipleStatements: true
  });

  try {
    console.log('🔧 开始创建 offerwall_template_styles 表...\n');

    // 读取SQL文件
    const sqlContent = fs.readFileSync(
      path.join(__dirname, 'create-template-styles.sql'),
      'utf8'
    );

    // 执行SQL
    await connection.query(sqlContent);
    
    console.log('✅ 表创建成功！\n');

    // 查询插入的数据
    const [rows] = await connection.query(
      'SELECT id, channel, template_name, section_title FROM offerwall_template_styles'
    );

    console.log('📊 默认样式配置：');
    rows.forEach(row => {
      console.log(`  - ID: ${row.id}`);
      console.log(`  - 渠道: ${row.channel}`);
      console.log(`  - 模版名称: ${row.template_name}`);
      console.log(`  - 板块标题: ${row.section_title}`);
    });

    console.log('\n✨ 完成！');
  } catch (error) {
    console.error('❌ 错误:', error.message);
    throw error;
  } finally {
    await connection.end();
  }
}

createTemplateStylesTable()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));
