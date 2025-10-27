// 测试 Sequelize 查询
require("ts-node/register");
const { PointsLog, Task } = require("./src/models");
const { Op } = require("sequelize");
const sequelize = require("./src/config/database").default;

async function testQuery() {
  try {
    console.log("🔍 测试 Sequelize 查询...\n");

    // 1. 测试基础查询
    console.log("1️⃣ 查询所有任务积分记录...");
    const all = await PointsLog.findAll({
      where: {
        changeType: "earn",
        changeAmount: { [Op.gt]: 0 },
        sourceType: "task",
      },
      raw: true,
    });
    console.log(`找到 ${all.length} 条记录`);
    if (all.length > 0) {
      console.log("示例记录:", JSON.stringify(all[0], null, 2));
    }

    // 2. 测试分组查询
    console.log("\n2️⃣ 测试分组查询...");
    const distribution = await PointsLog.findAll({
      where: {
        changeType: "earn",
        changeAmount: { [Op.gt]: 0 },
        sourceType: "task",
      },
      attributes: [
        "sourceId",
        [sequelize.fn("SUM", sequelize.col("change_amount")), "totalPoints"],
        [sequelize.fn("COUNT", sequelize.col("id")), "count"],
      ],
      group: ["sourceId"],
      order: [[sequelize.fn("SUM", sequelize.col("change_amount")), "DESC"]],
      raw: true,
    });

    console.log("📊 分组结果:", JSON.stringify(distribution, null, 2));
    console.log(`\n找到 ${distribution.length} 个任务`);

    // 3. 获取任务信息
    if (distribution.length > 0) {
      console.log("\n3️⃣ 获取任务信息...");
      const taskIds = distribution
        .map((item) => item.sourceId)
        .filter((id) => id != null);
      console.log("任务IDs:", taskIds);

      const tasks = await Task.findAll({
        where: {
          id: { [Op.in]: taskIds },
        },
        attributes: ["id", "title", "icon"],
        raw: true,
      });

      console.log("任务列表:", JSON.stringify(tasks, null, 2));

      // 4. 组合结果
      console.log("\n4️⃣ 最终结果:");
      const taskMap = new Map();
      tasks.forEach((task) => {
        taskMap.set(task.id, task);
      });

      const total = distribution.reduce(
        (sum, item) => sum + parseInt(item.totalPoints),
        0
      );

      const result = distribution.map((item) => {
        const task = taskMap.get(item.sourceId);
        return {
          name: task ? task.title : `任务${item.sourceId}`,
          value: parseInt(item.totalPoints),
          count: parseInt(item.count),
          icon: task?.icon,
          taskId: item.sourceId,
          percentage:
            total > 0
              ? ((parseInt(item.totalPoints) / total) * 100).toFixed(2)
              : "0.00",
        };
      });

      console.log(JSON.stringify(result, null, 2));
    }

    process.exit(0);
  } catch (error) {
    console.error("❌ 错误:", error);
    process.exit(1);
  }
}

testQuery();
