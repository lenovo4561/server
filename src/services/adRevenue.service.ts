import { Op, fn, col, literal } from "sequelize";
import AdRevenue from "../models/adRevenue.model";

class AdRevenueService {
  /**
   * 获取广告收益数据（支持按维度聚合）
   * @param params 查询参数
   */
  async getRevenueData(params: {
    startDate?: string;
    endDate?: string;
    dimension?: "task" | "scene" | "country" | "date";
    taskId?: number;
    sceneId?: number;
    countryCode?: string;
    page?: number;
    pageSize?: number;
  }) {
    const {
      startDate,
      endDate,
      dimension = "date",
      taskId,
      sceneId,
      countryCode,
      page,
      pageSize = 20,
    } = params;

    // 构建查询条件
    const where: any = {};

    if (startDate && endDate) {
      where.date = {
        [Op.between]: [startDate, endDate],
      };
    } else if (startDate) {
      where.date = {
        [Op.gte]: startDate,
      };
    } else if (endDate) {
      where.date = {
        [Op.lte]: endDate,
      };
    }

    if (taskId) {
      where.taskId = taskId;
    }

    if (sceneId) {
      where.sceneId = sceneId;
    }

    if (countryCode) {
      where.countryCode = countryCode;
    }

    // 根据维度选择分组字段和包含的关联
    let groupBy: string[] = [];
    let attributes: any[] = [];
    let include: any[] = [];

    switch (dimension) {
      case "task":
        groupBy = ["task_id"];
        attributes = [
          "taskId",
          [fn("SUM", col("impressions")), "totalImpressions"],
          [fn("SUM", col("clicks")), "totalClicks"],
          [fn("SUM", col("requests")), "totalRequests"],
          [fn("SUM", col("revenue")), "totalRevenue"],
          [
            literal(
              "ROUND(SUM(clicks) / NULLIF(SUM(impressions), 0) * 100, 2)"
            ),
            "avgCtr",
          ],
          [
            literal(
              "ROUND(SUM(revenue) / NULLIF(SUM(impressions), 0) * 1000, 2)"
            ),
            "avgEcpm",
          ],
        ];
        // Note: Task关联需要在AdRevenue模型中定义，目前暂不包含关联数据
        break;

      case "scene":
        groupBy = ["scene_id"];
        attributes = [
          "sceneId",
          [fn("SUM", col("impressions")), "totalImpressions"],
          [fn("SUM", col("clicks")), "totalClicks"],
          [fn("SUM", col("requests")), "totalRequests"],
          [fn("SUM", col("revenue")), "totalRevenue"],
          [
            literal(
              "ROUND(SUM(clicks) / NULLIF(SUM(impressions), 0) * 100, 2)"
            ),
            "avgCtr",
          ],
          [
            literal(
              "ROUND(SUM(revenue) / NULLIF(SUM(impressions), 0) * 1000, 2)"
            ),
            "avgEcpm",
          ],
        ];
        // Note: Scene关联需要在AdRevenue模型中定义，目前暂不包含关联数据
        break;

      case "country":
        groupBy = ["country_code", "country_name"];
        attributes = [
          "countryCode",
          "countryName",
          [fn("SUM", col("impressions")), "totalImpressions"],
          [fn("SUM", col("clicks")), "totalClicks"],
          [fn("SUM", col("requests")), "totalRequests"],
          [fn("SUM", col("revenue")), "totalRevenue"],
          [
            literal(
              "ROUND(SUM(clicks) / NULLIF(SUM(impressions), 0) * 100, 2)"
            ),
            "avgCtr",
          ],
          [
            literal(
              "ROUND(SUM(revenue) / NULLIF(SUM(impressions), 0) * 1000, 2)"
            ),
            "avgEcpm",
          ],
        ];
        break;

      case "date":
      default:
        groupBy = ["date"];
        attributes = [
          "date",
          [fn("SUM", col("impressions")), "totalImpressions"],
          [fn("SUM", col("clicks")), "totalClicks"],
          [fn("SUM", col("requests")), "totalRequests"],
          [fn("SUM", col("revenue")), "totalRevenue"],
          [
            literal(
              "ROUND(SUM(clicks) / NULLIF(SUM(impressions), 0) * 100, 2)"
            ),
            "avgCtr",
          ],
          [
            literal(
              "ROUND(SUM(revenue) / NULLIF(SUM(impressions), 0) * 1000, 2)"
            ),
            "avgEcpm",
          ],
        ];
        break;
    }

    const data = await AdRevenue.findAll({
      where,
      attributes,
      include,
      group: groupBy,
      raw: false,
      order:
        dimension === "date"
          ? [["date", "ASC"]]
          : [[literal("totalRevenue"), "DESC"]],
    });

    // 如果提供了分页参数，则进行分页
    if (page !== undefined && page > 0) {
      const total = data.length;
      const start = (page - 1) * pageSize;
      const end = start + pageSize;
      const paginatedData = data.slice(start, end);

      return {
        data: paginatedData,
        total,
        page,
        pageSize,
      };
    }

    // 不分页，返回所有数据（保持向后兼容）
    return {
      data,
      total: data.length,
      page: undefined,
      pageSize: undefined,
    };
  }

  /**
   * 获取收益趋势数据
   */
  async getRevenueTrend(params: {
    startDate?: string;
    endDate?: string;
    taskId?: number;
    sceneId?: number;
    countryCode?: string;
  }) {
    return this.getRevenueData({
      ...params,
      dimension: "date",
    });
  }

  /**
   * 获取收益统计概览
   */
  async getRevenueOverview(params: {
    startDate?: string;
    endDate?: string;
    taskId?: number;
    sceneId?: number;
    countryCode?: string;
  }) {
    const where: any = {};

    if (params.startDate && params.endDate) {
      where.date = {
        [Op.between]: [params.startDate, params.endDate],
      };
    }

    if (params.taskId) {
      where.taskId = params.taskId;
    }

    if (params.sceneId) {
      where.sceneId = params.sceneId;
    }

    if (params.countryCode) {
      where.countryCode = params.countryCode;
    }

    const result = await AdRevenue.findOne({
      where,
      attributes: [
        [fn("SUM", col("impressions")), "totalImpressions"],
        [fn("SUM", col("clicks")), "totalClicks"],
        [fn("SUM", col("requests")), "totalRequests"],
        [fn("SUM", col("revenue")), "totalRevenue"],
        [
          literal("ROUND(SUM(clicks) / NULLIF(SUM(impressions), 0) * 100, 2)"),
          "avgCtr",
        ],
        [
          literal(
            "ROUND(SUM(revenue) / NULLIF(SUM(impressions), 0) * 1000, 2)"
          ),
          "avgEcpm",
        ],
        [fn("COUNT", fn("DISTINCT", col("date"))), "totalDays"],
      ],
      raw: true,
    });

    return (
      result || {
        totalImpressions: 0,
        totalClicks: 0,
        totalRequests: 0,
        totalRevenue: 0,
        avgCtr: 0,
        avgEcpm: 0,
        totalDays: 0,
      }
    );
  }

  /**
   * 导入CSV数据
   */
  async importCSVData(records: any[]) {
    const dataToInsert = records.map((record) => ({
      date: record.date,
      siteName: record.siteName,
      countryCode: record.countryCode,
      countryName: record.countryName,
      adUnitId1: record.adUnitId1,
      adUnitId2: record.adUnitId2,
      adUnitName1: record.adUnitName1,
      adUnitName2: record.adUnitName2,
      taskId: record.taskId || null,
      sceneId: record.sceneId || null,
      impressions: record.impressions || 0,
      clicks: record.clicks || 0,
      requests: record.requests || 0,
      matchRate: record.matchRate || 0,
      ctr: record.ctr || 0,
      revenue: record.revenue || 0,
      ecpm: record.ecpm || 0,
    }));

    return await AdRevenue.bulkCreate(dataToInsert, {
      updateOnDuplicate: [
        "impressions",
        "clicks",
        "requests",
        "matchRate",
        "ctr",
        "revenue",
        "ecpm",
        "updatedAt",
      ],
    });
  }
}

export default new AdRevenueService();
