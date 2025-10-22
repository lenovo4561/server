const mysql = require('mysql2/promise');

async function recreateTable() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '13249709366',
    database: 'jifen'
  });

  try {
    console.log('🔧 删除旧表...');
    await connection.query('DROP TABLE IF EXISTS offerwall_configs');
    console.log('✅ 旧表已删除\n');

    console.log('🔧 创建新表...');
    await connection.query(`
      CREATE TABLE offerwall_configs (
        id INT(11) UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '配置ID',
        channel VARCHAR(50) NOT NULL COMMENT '渠道标识',
        config_type VARCHAR(50) NOT NULL COMMENT '配置类型',
        config_key VARCHAR(100) NOT NULL COMMENT '配置键名',
        config_value TEXT COMMENT '配置值（JSON格式）',
        description VARCHAR(255) DEFAULT NULL COMMENT '配置描述',
        sort INT(11) DEFAULT 0 COMMENT '排序',
        status TINYINT(1) DEFAULT 1 COMMENT '状态：0-禁用 1-启用',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
        PRIMARY KEY (id),
        UNIQUE KEY uk_channel_type_key (channel, config_type, config_key),
        KEY idx_channel (channel),
        KEY idx_config_type (config_type),
        KEY idx_status (status)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='积分墙配置表'
    `);
    console.log('✅ 新表创建成功\n');

    console.log('🔧 插入广告任务配置数据...');
    
    // 只插入广告任务相关的配置
    const configs = [
      // 广告任务板块标题和副标题
      ['default', 'ad_section', 'title', '"广告任务"', '广告任务标题', 1],
      ['default', 'ad_section', 'subtitle', '"每天获取大量奖励币"', '广告任务副标题', 2],
      
      // 广告任务卡片样式
      ['default', 'ad_section', 'cardBackgroundColor', '"#2a1a1e"', '任务卡片背景色', 3],
      ['default', 'ad_section', 'cardBorderColor', '"#ff4444"', '任务卡片边框色', 4],
      ['default', 'ad_section', 'cardBorderWidth', '"2px"', '任务卡片边框宽度', 5],
      ['default', 'ad_section', 'cardBorderRadius', '"0.3rem"', '任务卡片圆角', 6],
      
      // 任务标题样式
      ['default', 'ad_section', 'taskTitleColor', '"#ffffff"', '任务标题颜色', 7],
      ['default', 'ad_section', 'taskTitleSize', '"0.32rem"', '任务标题字体大小', 8],
      
      // 奖励样式
      ['default', 'ad_section', 'rewardColor', '"#ffcc00"', '奖励金币颜色', 9],
      ['default', 'ad_section', 'rewardSize', '"0.28rem"', '奖励金币字体大小', 10],
      
      // 按钮样式
      ['default', 'ad_section', 'buttonBackgroundColor', '"#ff1744"', '去完成按钮背景色', 11],
      ['default', 'ad_section', 'buttonTextColor', '"#ffffff"', '去完成按钮文字颜色', 12],
      ['default', 'ad_section', 'buttonBorderRadius', '"0.4rem"', '去完成按钮圆角', 13],
      ['default', 'ad_section', 'buttonText', '"去完成"', '去完成按钮文字', 14],
      ['default', 'ad_section', 'completedButtonBackgroundColor', '"#666666"', '已完成按钮背景色', 15],
      ['default', 'ad_section', 'completedButtonText', '"去完成"', '已完成按钮文字', 16],
      
      // 进度条样式（看短剧任务）
      ['default', 'ad_section', 'progressBarBackgroundColor', '"rgba(255,255,255,0.1)"', '进度条背景色', 17],
      ['default', 'ad_section', 'progressBarFillColor', '"linear-gradient(90deg, #f093fb 0%, #f5576c 100%)"', '进度条填充色', 18],
      ['default', 'ad_section', 'progressBarHeight', '"0.15rem"', '进度条高度', 19],
      
      // 里程碑图标和奖励
      ['default', 'ad_section', 'milestoneIconActive', '"🎁"', '已达成里程碑图标', 20],
      ['default', 'ad_section', 'milestoneIconInactive', '"🎁"', '未达成里程碑图标', 21],
      ['default', 'ad_section', 'milestoneRewardColor', '"#ffb400"', '里程碑奖励颜色', 22],
      
      // 任务图标
      ['default', 'ad_section', 'taskIconSize', '"0.8rem"', '任务图标大小', 23]
    ];

    for (const config of configs) {
      await connection.query(
        'INSERT INTO offerwall_configs (channel, config_type, config_key, config_value, description, sort) VALUES (?, ?, ?, ?, ?, ?)',
        config
      );
    }

    console.log(`✅ 已插入 ${configs.length} 条配置数据\n`);

    // 查询确认
    const [rows] = await connection.query(
      'SELECT * FROM offerwall_configs ORDER BY sort'
    );
    
    console.log('📋 配置列表：');
    rows.forEach(row => {
      console.log(`  ${row.config_key}: ${row.config_value} (${row.description})`);
    });

    console.log('\n✨ 完成！');
  } catch (error) {
    console.error('❌ 错误:', error.message);
    throw error;
  } finally {
    await connection.end();
  }
}

recreateTable()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));
