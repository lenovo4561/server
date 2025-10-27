/**
 * 快速创建数据分析表
 */
const mysql = require("mysql2/promise");

async function createTables() {
  const connection = await mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "13249709366", // 使用正确的密码
    database: "jifen",
    port: 3306,
  });

  try {
    console.log("🔗 连接数据库成功");

    // 1. 创建页面浏览记录表
    console.log("📝 创建 analytics_page_views 表...");
    await connection.query(`
      CREATE TABLE IF NOT EXISTS analytics_page_views (
        id INT(11) NOT NULL AUTO_INCREMENT COMMENT '主键ID',
        session_id VARCHAR(100) NOT NULL COMMENT '会话ID',
        task_id INT(11) DEFAULT NULL COMMENT '关联的任务ID',
        user_id INT(11) DEFAULT NULL COMMENT '用户ID',
        app_key VARCHAR(50) DEFAULT NULL COMMENT '应用标识',
        page_url VARCHAR(500) NOT NULL COMMENT '页面URL',
        page_pathname VARCHAR(200) DEFAULT NULL COMMENT '页面路径',
        page_title VARCHAR(200) DEFAULT NULL COMMENT '页面标题',
        referrer VARCHAR(500) DEFAULT NULL COMMENT '来源URL',
        url_params JSON DEFAULT NULL COMMENT 'URL参数',
        ip_address VARCHAR(50) DEFAULT NULL COMMENT 'IP地址',
        user_agent VARCHAR(500) DEFAULT NULL COMMENT 'User Agent',
        device_type VARCHAR(20) DEFAULT NULL COMMENT '设备类型',
        os_type VARCHAR(50) DEFAULT NULL COMMENT '操作系统',
        browser_type VARCHAR(50) DEFAULT NULL COMMENT '浏览器类型',
        platform VARCHAR(50) DEFAULT NULL COMMENT '平台',
        language VARCHAR(20) DEFAULT NULL COMMENT '语言',
        timezone VARCHAR(50) DEFAULT NULL COMMENT '时区',
        screen_width INT(11) DEFAULT NULL COMMENT '屏幕宽度',
        screen_height INT(11) DEFAULT NULL COMMENT '屏幕高度',
        window_width INT(11) DEFAULT NULL COMMENT '窗口宽度',
        window_height INT(11) DEFAULT NULL COMMENT '窗口高度',
        device_pixel_ratio DECIMAL(3,2) DEFAULT NULL COMMENT '设备像素比',
        latitude DECIMAL(10,7) DEFAULT NULL COMMENT '纬度',
        longitude DECIMAL(10,7) DEFAULT NULL COMMENT '经度',
        location_accuracy INT(11) DEFAULT NULL COMMENT '位置精度',
        load_time INT(11) DEFAULT NULL COMMENT '页面加载时间',
        stay_duration INT(11) DEFAULT NULL COMMENT '停留时长',
        view_time BIGINT(20) NOT NULL COMMENT '浏览时间戳',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
        PRIMARY KEY (id),
        KEY idx_session_id (session_id),
        KEY idx_task_id (task_id),
        KEY idx_user_id (user_id),
        KEY idx_created_at (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='页面浏览记录表'
    `);

    // 2. 创建用户行为事件表
    console.log("📝 创建 analytics_events 表...");
    await connection.query(`
      CREATE TABLE IF NOT EXISTS analytics_events (
        id INT(11) NOT NULL AUTO_INCREMENT COMMENT '主键ID',
        session_id VARCHAR(100) NOT NULL COMMENT '会话ID',
        task_id INT(11) DEFAULT NULL COMMENT '关联的任务ID',
        user_id INT(11) DEFAULT NULL COMMENT '用户ID',
        app_key VARCHAR(50) DEFAULT NULL COMMENT '应用标识',
        event_name VARCHAR(100) NOT NULL COMMENT '事件名称',
        event_data JSON DEFAULT NULL COMMENT '事件数据',
        page_url VARCHAR(500) DEFAULT NULL COMMENT '页面URL',
        event_time BIGINT(20) NOT NULL COMMENT '事件时间戳',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
        PRIMARY KEY (id),
        KEY idx_session_id (session_id),
        KEY idx_task_id (task_id),
        KEY idx_event_name (event_name),
        KEY idx_created_at (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户行为事件表'
    `);

    // 3. 创建图片曝光记录表
    console.log("📝 创建 analytics_image_exposures 表...");
    await connection.query(`
      CREATE TABLE IF NOT EXISTS analytics_image_exposures (
        id INT(11) NOT NULL AUTO_INCREMENT COMMENT '主键ID',
        session_id VARCHAR(100) NOT NULL COMMENT '会话ID',
        task_id INT(11) DEFAULT NULL COMMENT '关联的任务ID',
        user_id INT(11) DEFAULT NULL COMMENT '用户ID',
        app_key VARCHAR(50) DEFAULT NULL COMMENT '应用标识',
        image_src VARCHAR(500) NOT NULL COMMENT '图片URL',
        image_alt VARCHAR(200) DEFAULT NULL COMMENT '图片alt',
        image_title VARCHAR(200) DEFAULT NULL COMMENT '图片title',
        image_id VARCHAR(100) DEFAULT NULL COMMENT '图片id',
        image_class VARCHAR(200) DEFAULT NULL COMMENT '图片class',
        image_width INT(11) DEFAULT NULL COMMENT '图片宽度',
        image_height INT(11) DEFAULT NULL COMMENT '图片高度',
        image_dataset JSON DEFAULT NULL COMMENT '图片dataset',
        page_url VARCHAR(500) DEFAULT NULL COMMENT '页面URL',
        exposure_time BIGINT(20) NOT NULL COMMENT '曝光时间戳',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
        PRIMARY KEY (id),
        KEY idx_session_id (session_id),
        KEY idx_task_id (task_id),
        KEY idx_created_at (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='图片曝光记录表'
    `);

    // 4. 创建点击行为记录表
    console.log("📝 创建 analytics_clicks 表...");
    await connection.query(`
      CREATE TABLE IF NOT EXISTS analytics_clicks (
        id INT(11) NOT NULL AUTO_INCREMENT COMMENT '主键ID',
        session_id VARCHAR(100) NOT NULL COMMENT '会话ID',
        task_id INT(11) DEFAULT NULL COMMENT '关联的任务ID',
        user_id INT(11) DEFAULT NULL COMMENT '用户ID',
        app_key VARCHAR(50) DEFAULT NULL COMMENT '应用标识',
        element_tag VARCHAR(50) DEFAULT NULL COMMENT '元素标签',
        element_id VARCHAR(100) DEFAULT NULL COMMENT '元素ID',
        element_class VARCHAR(200) DEFAULT NULL COMMENT '元素class',
        element_text TEXT DEFAULT NULL COMMENT '元素文本',
        element_href VARCHAR(500) DEFAULT NULL COMMENT '链接地址',
        element_src VARCHAR(500) DEFAULT NULL COMMENT '资源地址',
        element_dataset JSON DEFAULT NULL COMMENT '元素dataset',
        click_x INT(11) DEFAULT NULL COMMENT '点击X坐标',
        click_y INT(11) DEFAULT NULL COMMENT '点击Y坐标',
        page_x INT(11) DEFAULT NULL COMMENT '页面X坐标',
        page_y INT(11) DEFAULT NULL COMMENT '页面Y坐标',
        page_url VARCHAR(500) DEFAULT NULL COMMENT '页面URL',
        click_time BIGINT(20) NOT NULL COMMENT '点击时间戳',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
        PRIMARY KEY (id),
        KEY idx_session_id (session_id),
        KEY idx_task_id (task_id),
        KEY idx_created_at (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='点击行为记录表'
    `);

    // 5. 创建会话汇总表
    console.log("📝 创建 analytics_sessions 表...");
    await connection.query(`
      CREATE TABLE IF NOT EXISTS analytics_sessions (
        id INT(11) NOT NULL AUTO_INCREMENT COMMENT '主键ID',
        session_id VARCHAR(100) NOT NULL UNIQUE COMMENT '会话ID',
        task_id INT(11) DEFAULT NULL COMMENT '关联的任务ID',
        user_id INT(11) DEFAULT NULL COMMENT '用户ID',
        app_key VARCHAR(50) DEFAULT NULL COMMENT '应用标识',
        page_views INT(11) DEFAULT 0 COMMENT '页面浏览次数',
        click_count INT(11) DEFAULT 0 COMMENT '点击次数',
        image_exposures INT(11) DEFAULT 0 COMMENT '图片曝光次数',
        total_events INT(11) DEFAULT 0 COMMENT '总事件数',
        session_start BIGINT(20) DEFAULT NULL COMMENT '会话开始时间戳',
        session_end BIGINT(20) DEFAULT NULL COMMENT '会话结束时间戳',
        session_duration INT(11) DEFAULT NULL COMMENT '会话时长',
        device_type VARCHAR(20) DEFAULT NULL COMMENT '设备类型',
        os_type VARCHAR(50) DEFAULT NULL COMMENT '操作系统',
        browser_type VARCHAR(50) DEFAULT NULL COMMENT '浏览器类型',
        ip_address VARCHAR(50) DEFAULT NULL COMMENT 'IP地址',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
        PRIMARY KEY (id),
        UNIQUE KEY uk_session_id (session_id),
        KEY idx_task_id (task_id),
        KEY idx_created_at (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='会话汇总表'
    `);

    console.log("✅ 所有表创建成功！");
    console.log("");
    console.log("已创建的表:");
    console.log("  ✓ analytics_page_views (页面浏览记录)");
    console.log("  ✓ analytics_events (用户行为事件)");
    console.log("  ✓ analytics_image_exposures (图片曝光记录)");
    console.log("  ✓ analytics_clicks (点击行为记录)");
    console.log("  ✓ analytics_sessions (会话汇总)");
    console.log("");
  } catch (error) {
    console.error("❌ 创建表失败:", error);
    throw error;
  } finally {
    await connection.end();
  }
}

// 执行
createTables()
  .then(() => {
    console.log("🎉 数据库初始化完成！");
    process.exit(0);
  })
  .catch((error) => {
    console.error("初始化失败:", error);
    process.exit(1);
  });
