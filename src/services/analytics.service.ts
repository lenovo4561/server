import { Context } from "koa";
import mysql from "mysql2/promise";
import geoip from "geoip-lite";

// 创建MySQL连接池
const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "root",
  database: process.env.DB_NAME || "jifen",
  port: Number(process.env.DB_PORT) || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

/**
 * 数据分析服务
 * 处理H5埋点数据的收集和存储
 */
class AnalyticsService {
  /**
   * 批量保存埋点事件
   */
  async saveEvents(ctx: Context) {
    const { appKey, events, timestamp } = ctx.request.body as {
      appKey: string;
      events: Array<{
        eventName: string;
        eventData: any;
        sessionId: string;
        timestamp: number;
        urlParams: Record<string, any>;
      }>;
      timestamp: number;
    };

    if (!appKey || !events || !Array.isArray(events)) {
      ctx.body = {
        code: 400,
        message: "参数错误",
      };
      return;
    }

    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      for (const event of events) {
        const {
          eventName,
          eventData,
          sessionId,
          timestamp: eventTimestamp,
          urlParams,
        } = event;

        // 从URL参数中提取taskId和userId
        const taskId = urlParams?.taskId || urlParams?.task_id || null;
        const userId = urlParams?.userId || urlParams?.user_id || null;

        // 根据事件类型分别处理
        switch (eventName) {
          case "page_view":
            await this.savePageView(connection, {
              sessionId,
              taskId,
              userId,
              appKey,
              eventData,
              eventTimestamp,
            });
            break;

          case "page_leave":
            await this.updatePageLeave(connection, {
              sessionId,
              eventData,
              eventTimestamp,
            });
            break;

          case "click":
            await this.saveClick(connection, {
              sessionId,
              taskId,
              userId,
              appKey,
              eventData,
              eventTimestamp,
            });
            break;

          case "image_exposure":
            await this.saveImageExposure(connection, {
              sessionId,
              taskId,
              userId,
              appKey,
              eventData,
              eventTimestamp,
            });
            break;

          default:
            // 其他事件保存到通用事件表
            await this.saveGenericEvent(connection, {
              sessionId,
              taskId,
              userId,
              appKey,
              eventName,
              eventData,
              eventTimestamp,
            });
        }

        // 更新会话汇总表
        await this.updateSession(connection, {
          sessionId,
          taskId,
          userId,
          appKey,
          eventName,
          eventData,
          eventTimestamp,
        });
      }

      await connection.commit();

      ctx.body = {
        code: 200,
        message: "保存成功",
        data: {
          saved: events.length,
        },
      };
    } catch (error) {
      await connection.rollback();
      console.error("[AnalyticsService] 保存事件失败:", error);
      ctx.body = {
        code: 500,
        message: "保存失败",
        error: error instanceof Error ? error.message : String(error),
      };
    } finally {
      connection.release();
    }
  }

  /**
   * 保存页面浏览记录
   */
  private async savePageView(connection: any, data: any) {
    const { sessionId, taskId, userId, appKey, eventData, eventTimestamp } =
      data;

    // 解析IP地理位置信息
    let country = null;
    let countryCode = null;
    if (eventData.ip) {
      const geo = geoip.lookup(eventData.ip);
      if (geo) {
        countryCode = geo.country; // 国家代码 (如 'CN', 'US')
        // 国家代码到国家名称的映射
        const countryNames: { [key: string]: string } = {
          CN: "中国",
          US: "美国",
          JP: "日本",
          KR: "韩国",
          GB: "英国",
          FR: "法国",
          DE: "德国",
          CA: "加拿大",
          AU: "澳大利亚",
          IN: "印度",
          BR: "巴西",
          RU: "俄罗斯",
          SG: "新加坡",
          TH: "泰国",
          MY: "马来西亚",
          ID: "印度尼西亚",
          VN: "越南",
          PH: "菲律宾",
          // 可以根据需要添加更多国家
        };
        country = countryNames[countryCode] || countryCode;
      }
    }

    const sql = `
      INSERT INTO analytics_page_views (
        session_id, task_id, user_id, app_key,
        page_url, page_pathname, page_title, referrer, url_params,
        ip_address, country, country_code, user_agent, device_type, os_type, browser_type, platform, language, timezone,
        screen_width, screen_height, window_width, window_height, device_pixel_ratio,
        latitude, longitude, location_accuracy,
        load_time, view_time
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const params = [
      sessionId,
      taskId,
      userId,
      appKey,
      eventData.url || "",
      eventData.pathname || "",
      eventData.title || "",
      eventData.referrer || "",
      JSON.stringify(eventData.urlParams || {}),
      eventData.ip || null,
      country,
      countryCode,
      eventData.userAgent || "",
      eventData.deviceType || "",
      eventData.osType || "",
      eventData.browserType || "",
      eventData.platform || "",
      eventData.language || "",
      eventData.timezone || "",
      eventData.screenWidth || null,
      eventData.screenHeight || null,
      eventData.windowWidth || null,
      eventData.windowHeight || null,
      eventData.devicePixelRatio || null,
      eventData.geolocation?.latitude || null,
      eventData.geolocation?.longitude || null,
      eventData.geolocation?.accuracy || null,
      eventData.loadTime || null,
      eventTimestamp,
    ];

    await connection.query(sql, params);
  }

  /**
   * 更新页面离开记录
   */
  private async updatePageLeave(connection: any, data: any) {
    const { sessionId, eventData, eventTimestamp } = data;

    const sql = `
      UPDATE analytics_page_views 
      SET stay_duration = ? 
      WHERE session_id = ? 
      ORDER BY id DESC 
      LIMIT 1
    `;

    await connection.query(sql, [eventData.stayDuration, sessionId]);
  }

  /**
   * 保存点击记录
   */
  private async saveClick(connection: any, data: any) {
    const { sessionId, taskId, userId, appKey, eventData, eventTimestamp } =
      data;

    const sql = `
      INSERT INTO analytics_clicks (
        session_id, task_id, user_id, app_key,
        element_tag, element_id, element_class, element_text, element_href, element_src, element_dataset,
        click_x, click_y, page_x, page_y,
        page_url, click_time
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const params = [
      sessionId,
      taskId,
      userId,
      appKey,
      eventData.tagName || "",
      eventData.id || null,
      eventData.className || "",
      eventData.text || "",
      eventData.href || null,
      eventData.src || null,
      JSON.stringify(eventData.dataset || {}),
      eventData.x || null,
      eventData.y || null,
      eventData.pageX || null,
      eventData.pageY || null,
      eventData.url || "",
      eventTimestamp,
    ];

    await connection.query(sql, params);
  }

  /**
   * 保存图片曝光记录
   */
  private async saveImageExposure(connection: any, data: any) {
    const { sessionId, taskId, userId, appKey, eventData, eventTimestamp } =
      data;

    const sql = `
      INSERT INTO analytics_image_exposures (
        session_id, task_id, user_id, app_key,
        image_src, image_alt, image_title, image_id, image_class,
        image_width, image_height, image_dataset,
        page_url, exposure_time
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const params = [
      sessionId,
      taskId,
      userId,
      appKey,
      eventData.imageSrc || "",
      eventData.imageAlt || null,
      eventData.imageTitle || null,
      eventData.imageId || null,
      eventData.imageClass || "",
      eventData.imageWidth || null,
      eventData.imageHeight || null,
      JSON.stringify(eventData.dataset || {}),
      eventData.url || "",
      eventTimestamp,
    ];

    await connection.query(sql, params);
  }

  /**
   * 保存通用事件
   */
  private async saveGenericEvent(connection: any, data: any) {
    const {
      sessionId,
      taskId,
      userId,
      appKey,
      eventName,
      eventData,
      eventTimestamp,
    } = data;

    const sql = `
      INSERT INTO analytics_events (
        session_id, task_id, user_id, app_key,
        event_name, event_data, page_url, event_time
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const params = [
      sessionId,
      taskId,
      userId,
      appKey,
      eventName,
      JSON.stringify(eventData),
      eventData.url || "",
      eventTimestamp,
    ];

    await connection.query(sql, params);
  }

  /**
   * 更新会话汇总
   */
  private async updateSession(connection: any, data: any) {
    const {
      sessionId,
      taskId,
      userId,
      appKey,
      eventName,
      eventData,
      eventTimestamp,
    } = data;

    // 检查会话是否存在
    const [sessions]: any = await connection.query(
      "SELECT id FROM analytics_sessions WHERE session_id = ?",
      [sessionId]
    );

    if (sessions.length === 0) {
      // 创建新会话
      const sql = `
        INSERT INTO analytics_sessions (
          session_id, task_id, user_id, app_key,
          session_start, device_type, os_type, browser_type, ip_address
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      await connection.query(sql, [
        sessionId,
        taskId,
        userId,
        appKey,
        eventTimestamp,
        eventData.deviceType || null,
        eventData.osType || null,
        eventData.browserType || null,
        eventData.ip || null,
      ]);
    }

    // 更新会话统计
    let updateSql = "UPDATE analytics_sessions SET ";
    const updateParams: any[] = [];

    switch (eventName) {
      case "page_view":
        updateSql += "page_views = page_views + 1, ";
        break;
      case "click":
        updateSql += "click_count = click_count + 1, ";
        break;
      case "image_exposure":
        updateSql += "image_exposures = image_exposures + 1, ";
        break;
    }

    updateSql +=
      "total_events = total_events + 1, session_end = ?, session_duration = ? - session_start WHERE session_id = ?";
    updateParams.push(eventTimestamp, eventTimestamp, sessionId);

    await connection.query(updateSql, updateParams);
  }

  /**
   * 获取任务数据分析
   */
  async getTaskAnalytics(ctx: Context) {
    const { taskId } = ctx.params;
    const { startDate, endDate } = ctx.query;

    if (!taskId) {
      ctx.body = {
        code: 400,
        message: "缺少任务ID",
      };
      return;
    }

    try {
      const connection = await pool.getConnection();

      // 构建时间条件
      let dateCondition = "";
      const params: any[] = [taskId];

      if (startDate && endDate) {
        dateCondition = " AND created_at BETWEEN ? AND ?";
        params.push(startDate, endDate);
      }

      // 查询页面浏览统计
      const [pageViewStats]: any = await connection.query(
        `SELECT 
          COUNT(*) as total_views,
          COUNT(DISTINCT session_id) as unique_sessions,
          COUNT(DISTINCT session_id) as unique_users,
          COUNT(DISTINCT ip_address) as unique_ips,
          AVG(load_time) as avg_load_time,
          AVG(stay_duration) as avg_stay_duration,
          SUM(CASE WHEN stay_duration >= 15000 THEN 1 ELSE 0 END) as completed_count
        FROM analytics_page_views 
        WHERE task_id = ? ${dateCondition}`,
        params
      );

      // 查询点击统计
      const [clickStats]: any = await connection.query(
        `SELECT 
          COUNT(*) as total_clicks,
          COUNT(DISTINCT element_id) as unique_elements
        FROM analytics_clicks 
        WHERE task_id = ? ${dateCondition}`,
        params
      );

      // 查询图片曝光统计
      const [imageStats]: any = await connection.query(
        `SELECT 
          COUNT(*) as total_exposures,
          COUNT(DISTINCT image_src) as unique_images
        FROM analytics_image_exposures 
        WHERE task_id = ? ${dateCondition}`,
        params
      );

      // 设备类型分布
      const [deviceStats]: any = await connection.query(
        `SELECT 
          device_type,
          COUNT(*) as count
        FROM analytics_page_views 
        WHERE task_id = ? ${dateCondition}
        GROUP BY device_type`,
        params
      );

      // 操作系统分布
      const [osStats]: any = await connection.query(
        `SELECT 
          os_type,
          COUNT(*) as count
        FROM analytics_page_views 
        WHERE task_id = ? ${dateCondition}
        GROUP BY os_type`,
        params
      );

      // 浏览器分布
      const [browserStats]: any = await connection.query(
        `SELECT 
          browser_type,
          COUNT(*) as count
        FROM analytics_page_views 
        WHERE task_id = ? ${dateCondition}
        GROUP BY browser_type`,
        params
      );

      // 国家分布
      const [countryStats]: any = await connection.query(
        `SELECT 
          country,
          country_code,
          COUNT(*) as count,
          COUNT(DISTINCT session_id) as unique_users
        FROM analytics_page_views 
        WHERE task_id = ? ${dateCondition}
        GROUP BY country, country_code
        ORDER BY count DESC`,
        params
      );

      // 每日趋势
      const [dailyTrend]: any = await connection.query(
        `SELECT 
          DATE(created_at) as date,
          COUNT(*) as views,
          COUNT(DISTINCT session_id) as sessions
        FROM analytics_page_views 
        WHERE task_id = ? ${dateCondition}
        GROUP BY DATE(created_at)
        ORDER BY date`,
        params
      );

      connection.release();

      // 计算统计数据
      const pageViewData = pageViewStats[0] || {};
      const totalViews = Number(pageViewData.total_views) || 0;
      const uniqueUsers = Number(pageViewData.unique_users) || 0;
      const completedCount = Number(pageViewData.completed_count) || 0;

      ctx.body = {
        code: 200,
        message: "查询成功",
        data: {
          overview: {
            pageViews: {
              ...pageViewData,
              avg_visits_per_user:
                uniqueUsers > 0
                  ? (totalViews / uniqueUsers).toFixed(2)
                  : "0.00", // 平均次数
              completion_rate:
                totalViews > 0
                  ? ((completedCount / totalViews) * 100).toFixed(2)
                  : "0.00", // 完成率
            },
            clicks: clickStats[0] || {},
            images: imageStats[0] || {},
          },
          distribution: {
            devices: deviceStats,
            os: osStats,
            browsers: browserStats,
            countries: countryStats,
          },
          trend: dailyTrend,
        },
      };
    } catch (error) {
      console.error("[AnalyticsService] 查询数据失败:", error);
      ctx.body = {
        code: 500,
        message: "查询失败",
        error: error instanceof Error ? error.message : String(error),
      };
    }
  }

  /**
   * 获取任务列表统计
   */
  async getTaskList(ctx: Context) {
    const { page = 1, limit = 20, startDate, endDate } = ctx.query;

    try {
      const connection = await pool.getConnection();

      // 构建时间条件
      let dateCondition = "";
      const params: any[] = [];

      if (startDate && endDate) {
        dateCondition = " WHERE created_at BETWEEN ? AND ?";
        params.push(startDate, endDate);
      }

      // 查询任务统计列表
      const offset = (Number(page) - 1) * Number(limit);
      params.push(Number(limit), offset);

      const [tasks]: any = await connection.query(
        `SELECT 
          task_id,
          COUNT(*) as total_visits,
          COUNT(DISTINCT session_id) as unique_devices,
          COUNT(DISTINCT session_id) as unique_users,
          AVG(stay_duration) as avg_stay_duration,
          SUM(CASE WHEN stay_duration >= 15000 THEN 1 ELSE 0 END) as completed_count,
          MAX(created_at) as last_view_time
        FROM analytics_page_views 
        ${dateCondition}
        GROUP BY task_id
        ORDER BY total_visits DESC
        LIMIT ? OFFSET ?`,
        params
      );

      // 为每个任务计算平均次数和完成率
      const taskList = tasks.map((task: any) => {
        const totalVisits = Number(task.total_visits) || 0;
        const uniqueDevices = Number(task.unique_devices) || 0;
        const completedCount = Number(task.completed_count) || 0;

        return {
          task_id: task.task_id,
          total_visits: totalVisits, // 访问总数（打开次数）
          unique_devices: uniqueDevices, // 唯一设备号（用户数）
          unique_users: Number(task.unique_users) || 0,
          avg_visits_per_device:
            uniqueDevices > 0
              ? (totalVisits / uniqueDevices).toFixed(2)
              : "0.00", // 平均次数
          completed_count: completedCount, // 完成次数（停留15秒以上）
          completion_rate:
            totalVisits > 0
              ? ((completedCount / totalVisits) * 100).toFixed(2)
              : "0.00", // 完成率
          avg_stay_duration: task.avg_stay_duration
            ? (Number(task.avg_stay_duration) / 1000).toFixed(2)
            : "0.00", // 平均停留时间（秒）
          last_view_time: task.last_view_time,
        };
      });

      // 查询总数
      const [countResult]: any = await connection.query(
        `SELECT COUNT(DISTINCT task_id) as total 
        FROM analytics_page_views 
        ${dateCondition}`,
        startDate && endDate ? [startDate, endDate] : []
      );

      connection.release();

      ctx.body = {
        code: 200,
        message: "查询成功",
        data: {
          list: taskList,
          total: countResult[0]?.total || 0,
          page: Number(page),
          limit: Number(limit),
        },
      };
    } catch (error) {
      console.error("[AnalyticsService] 查询任务列表失败:", error);
      ctx.body = {
        code: 500,
        message: "查询失败",
        error: error instanceof Error ? error.message : String(error),
      };
    }
  }
}

export default new AnalyticsService();
