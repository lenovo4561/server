// Task Service - 任务相关业务逻辑
import {
  Task,
  TaskType,
  TaskMilestone,
  UserTaskRecord,
  UserMilestoneRecord,
  UserPoints,
  PointsLog,
  TaskStatistic,
  Scene,
} from "../models";
import { Op, QueryTypes } from "sequelize";
import sequelize from "../config/database";

/**
 * 工具函数：为URL追加taskId参数
 * @param url 原始URL
 * @param taskId 任务ID
 * @returns 处理后的URL
 */
function appendTaskIdToUrl(
  url: string | null | undefined,
  taskId: number
): string | null {
  if (!url) return null;

  try {
    const urlObj = new URL(url);
    // 检查是否已有参数
    if (urlObj.search) {
      // 有参数，用 & 追加
      urlObj.searchParams.set("taskId", String(taskId));
    } else {
      // 无参数，用 ? 追加
      urlObj.searchParams.append("taskId", String(taskId));
    }
    return urlObj.toString();
  } catch (error) {
    // URL解析失败，手动拼接
    const separator = url.includes("?") ? "&" : "?";
    return `${url}${separator}taskId=${taskId}`;
  }
}

class TaskService {
  // ========== 任务管理 ==========

  /**
   * 获取任务列表(后台管理)
   */
  async getTasks(params: any) {
    // 确保数字类型参数正确转换
    const page = parseInt(params.page) || 1;
    const pageSize = parseInt(params.pageSize) || 10;
    const taskTypeId = params.taskTypeId
      ? parseInt(params.taskTypeId)
      : undefined;
    const isNewbie =
      params.isNewbie !== undefined ? parseInt(params.isNewbie) : undefined;
    const status =
      params.status !== undefined ? parseInt(params.status) : undefined;
    const { keyword } = params;

    const where: any = {};
    if (taskTypeId) where.taskTypeId = taskTypeId;
    if (isNewbie !== undefined) where.isNewbie = isNewbie;
    if (status !== undefined) where.status = status;
    if (keyword) {
      where[Op.or] = [
        { title: { [Op.like]: `%${keyword}%` } },
        { description: { [Op.like]: `%${keyword}%` } },
      ];
    }

    const { count, rows } = await Task.findAndCountAll({
      where,
      include: [
        { model: TaskType, as: "taskType" },
        { model: TaskMilestone, as: "milestones" },
      ],
      order: [
        ["priority", "DESC"],
        ["sort", "ASC"],
        ["id", "DESC"],
      ],
      limit: pageSize,
      offset: (page - 1) * pageSize,
    });

    // 🔍 调试：检查第一条数据的所有字段
    if (rows.length > 0) {
      const firstRow = rows[0];
      console.log(
        "\n🔍 ========== [TaskService.getTasks] 任务数据检查 =========="
      );
      console.log("🔍 [1] Sequelize 模型实例属性访问:");
      console.log("  - firstRow.id:", firstRow.id);
      console.log("  - firstRow.title:", firstRow.title);
      console.log("  - firstRow.taskTypeId:", firstRow.taskTypeId);
      console.log("  - firstRow.task_type_id:", (firstRow as any).task_type_id);
      console.log("  - firstRow.jumpUrl:", firstRow.jumpUrl);
      console.log("  - firstRow.jump_url:", (firstRow as any).jump_url);
      console.log("  - firstRow.pageDuration:", firstRow.pageDuration);
      console.log(
        "  - firstRow.page_duration:",
        (firstRow as any).page_duration
      );
      console.log("  - firstRow.rewardPoints:", firstRow.rewardPoints);
      console.log(
        "  - firstRow.reward_points:",
        (firstRow as any).reward_points
      );

      console.log("\n🔍 [2] Sequelize get() 方法访问:");
      console.log('  - firstRow.get("jumpUrl"):', firstRow.get("jumpUrl"));
      console.log('  - firstRow.get("jump_url"):', firstRow.get("jump_url"));
      console.log(
        '  - firstRow.get("pageDuration"):',
        firstRow.get("pageDuration")
      );
      console.log(
        '  - firstRow.get("page_duration"):',
        firstRow.get("page_duration")
      );

      console.log("\n🔍 [3] toJSON() 序列化后:");
      const jsonData = firstRow.toJSON();
      console.log("  - jsonData.id:", jsonData.id);
      console.log("  - jsonData.title:", jsonData.title);
      console.log("  - jsonData.taskTypeId:", jsonData.taskTypeId);
      console.log("  - jsonData.task_type_id:", (jsonData as any).task_type_id);
      console.log("  - jsonData.jumpUrl:", jsonData.jumpUrl);
      console.log("  - jsonData.jump_url:", (jsonData as any).jump_url);
      console.log("  - jsonData.pageDuration:", jsonData.pageDuration);
      console.log(
        "  - jsonData.page_duration:",
        (jsonData as any).page_duration
      );
      console.log("  - jsonData.rewardPoints:", jsonData.rewardPoints);
      console.log(
        "  - jsonData.reward_points:",
        (jsonData as any).reward_points
      );
      console.log("🔍 ========== [TaskService.getTasks] 结束 ==========\n");
    }

    return {
      list: rows,
      total: count,
      page,
      pageSize,
    };
  }

  /**
   * 获取任务详情
   */
  async getTaskById(id: number) {
    const task = await Task.findByPk(id, {
      include: [
        { model: TaskType, as: "taskType" },
        { model: TaskMilestone, as: "milestones", order: [["sort", "ASC"]] },
      ],
    });

    if (!task) {
      throw new Error("任务不存在");
    }

    return task;
  }

  /**
   * 创建任务
   */
  async createTask(data: any) {
    const transaction = await sequelize.transaction();

    try {
      // 确保 progress 初始值为 0，targetCount 有默认值
      const taskData = {
        ...data,
        progress: 0, // 新建任务进度始终为 0
        targetCount: data.targetCount || 1, // 默认目标次数为 1
      };

      const task = await Task.create(taskData, { transaction });

      // 处理 jumpUrl，自动追加 taskId 参数
      if (task.jumpUrl) {
        const updatedJumpUrl = appendTaskIdToUrl(task.jumpUrl, task.id);
        if (updatedJumpUrl) {
          await task.update({ jumpUrl: updatedJumpUrl } as any, {
            transaction,
          });
        }
      }

      // 如果有里程碑配置，创建里程碑
      if (data.milestones && data.milestones.length > 0) {
        const milestones = data.milestones.map((m: any, index: number) => ({
          taskId: task.id,
          progressValue: m.progressValue,
          rewardPoints: m.rewardPoints,
          description: m.description,
          sort: m.sort || index + 1,
        }));
        await TaskMilestone.bulkCreate(milestones, { transaction });
      }

      await transaction.commit();

      return await this.getTaskById(task.id);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  /**
   * 更新任务
   */
  async updateTask(id: number, data: any) {
    const transaction = await sequelize.transaction();

    try {
      const task = await Task.findByPk(id);
      if (!task) {
        throw new Error("任务不存在");
      }

      // 移除 progress 字段，不允许手动修改进度（应该由系统自动更新）
      const { progress, ...updateData } = data;

      // 如果前端传了 progress，记录警告但不更新
      if (progress !== undefined) {
        console.log(
          `⚠️  [updateTask] 尝试手动修改任务进度被忽略 (taskId: ${id})`
        );
      }

      // 如果更新了 jumpUrl，自动追加 taskId 参数
      if (updateData.jumpUrl) {
        updateData.jumpUrl = appendTaskIdToUrl(updateData.jumpUrl, id);
      }

      await task.update(updateData, { transaction });

      // 更新里程碑
      if (data.milestones) {
        // 删除旧的里程碑
        await TaskMilestone.destroy({
          where: { taskId: id },
          transaction,
        });

        // 创建新的里程碑
        if (data.milestones.length > 0) {
          const milestones = data.milestones.map((m: any, index: number) => ({
            taskId: id,
            progressValue: m.progressValue,
            rewardPoints: m.rewardPoints,
            description: m.description,
            sort: m.sort || index + 1,
          }));
          await TaskMilestone.bulkCreate(milestones, { transaction });
        }
      }

      await transaction.commit();

      return await this.getTaskById(id);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  /**
   * 删除任务
   */
  async deleteTask(id: number) {
    const task = await Task.findByPk(id);
    if (!task) {
      throw new Error("任务不存在");
    }

    await task.destroy();
    return true;
  }

  /**
   * 批量更新任务状态
   */
  async updateTaskStatus(ids: number[], status: number) {
    await Task.update({ status }, { where: { id: { [Op.in]: ids } } });
    return true;
  }

  // ========== 客户端任务接口 ==========

  /**
   * 获取用户任务列表(客户端)
   */
  async getUserTasks(userId: number) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const now = new Date();

    // 获取所有上架的任务 - 简化where条件
    const tasks = await Task.findAll({
      where: {
        status: 1,
      },
      include: [
        { model: TaskType, as: "taskType" },
        { model: TaskMilestone, as: "milestones" },
      ],
      order: [
        ["priority", "DESC"],
        ["sort", "ASC"],
        [{ model: TaskMilestone, as: "milestones" }, "sort", "ASC"],
      ],
    });

    // 过滤有效时间范围的任务
    const validTasks = tasks.filter((task) => {
      const startOk = !task.startTime || new Date(task.startTime) <= now;
      const endOk = !task.endTime || new Date(task.endTime) >= now;
      return startOk && endOk;
    });

    // 获取用户今日任务记录
    const userRecords = await UserTaskRecord.findAll({
      where: {
        userId,
        date: today,
      },
    });

    const recordMap = new Map(userRecords.map((r) => [r.taskId, r]));

    // 获取用户历史完成记录(用于新手任务)
    const historyRecords = await UserTaskRecord.findAll({
      where: {
        userId,
        status: 1,
      },
      attributes: ["taskId"],
      group: ["taskId"],
    });

    const completedTaskIds = new Set(historyRecords.map((r) => r.taskId));

    // 组装返回数据
    const result = tasks.map((task) => {
      const record = recordMap.get(task.id);
      const historyCompleted = completedTaskIds.has(task.id);

      return {
        ...task.toJSON(),
        userProgress: record ? record.progress : 0,
        userStatus: record ? record.status : 0,
        canDo: this.canDoTask(task, record, historyCompleted),
        todayCompleted: record && record.status === 1,
      };
    });

    // 按任务类型分组
    const grouped = {
      newbie: result.filter((t) => t.isNewbie === 1),
      daily: result.filter((t) => t.isNewbie === 0),
    };

    return grouped;
  }

  /**
   * 判断任务是否可以做
   */
  private canDoTask(task: any, record: any, historyCompleted: boolean) {
    // 新手任务已完成过
    if (task.isNewbie === 1 && historyCompleted) {
      return false;
    }

    // 有总次数限制
    if (task.totalLimit && historyCompleted) {
      return false;
    }

    // 今日已完成且有每日限制
    if (record && record.status === 1 && task.dailyLimit) {
      return false;
    }

    return true;
  }

  /**
   * 开始任务
   */
  async startTask(userId: number, taskId: number) {
    const transaction = await sequelize.transaction();

    try {
      const task = await Task.findByPk(taskId, {
        include: [{ model: TaskMilestone, as: "milestones" }],
      });

      if (!task) {
        throw new Error("任务不存在");
      }

      if (task.status !== 1) {
        throw new Error("任务已下架");
      }

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayStr = today.toISOString().split("T")[0];

      // 检查今日是否已有记录
      let record = await UserTaskRecord.findOne({
        where: { userId, taskId, date: today },
      });

      if (!record) {
        // 创建任务记录
        record = await UserTaskRecord.create(
          {
            userId,
            taskId,
            progress: 0,
            targetCount: task.targetCount,
            status: 0,
            date: today,
          },
          { transaction }
        );

        // 如果有里程碑，创建里程碑记录
        const taskWithMilestones = task as any;
        if (
          taskWithMilestones.milestones &&
          taskWithMilestones.milestones.length > 0
        ) {
          const milestoneRecords = taskWithMilestones.milestones.map(
            (m: any) => ({
              userTaskRecordId: record!.id,
              milestoneId: m.id,
              userId,
              taskId,
              status: 0,
              rewardPoints: m.rewardPoints,
            })
          );
          await UserMilestoneRecord.bulkCreate(milestoneRecords, {
            transaction,
          });
        }

        // 更新统计 - 开始次数
        const todayStr = today.toISOString().split("T")[0];
        await this.updateTaskStatistic(taskId, todayStr, "start", transaction);
      }

      await transaction.commit();

      return record;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  /**
   * 更新任务进度
   */
  async updateTaskProgress(userId: number, taskId: number, progress: number) {
    const transaction = await sequelize.transaction();

    try {
      const today = new Date().toISOString().split("T")[0];

      const record = await UserTaskRecord.findOne({
        where: { userId, taskId, date: today },
        include: [
          {
            model: UserMilestoneRecord,
            as: "milestoneRecords",
            include: [{ model: TaskMilestone, as: "milestone" }],
          },
        ],
      });

      if (!record) {
        throw new Error("任务记录不存在，请先开始任务");
      }

      if (record.status === 1) {
        throw new Error("任务已完成");
      }

      const oldProgress = record.progress;
      record.progress = progress;

      // 检查里程碑
      let earnedPoints = 0;
      const recordWithMilestones = record as any;
      if (
        recordWithMilestones.milestoneRecords &&
        recordWithMilestones.milestoneRecords.length > 0
      ) {
        for (const mr of recordWithMilestones.milestoneRecords) {
          if (mr.status === 0 && progress >= mr.milestone.progressValue) {
            mr.status = 1;
            mr.completedAt = new Date();
            earnedPoints += mr.rewardPoints;
            await mr.save({ transaction });
          }
        }
      }

      // 检查任务是否完成
      if (progress >= record.targetCount) {
        record.status = 1;
        record.completedAt = new Date();

        const task = await Task.findByPk(taskId);
        if (task) {
          earnedPoints += task.rewardPoints;
          record.rewardPoints = earnedPoints;
        }

        // 更新统计 - 完成次数
        await this.updateTaskStatistic(taskId, today, "complete", transaction);
      }

      await record.save({ transaction });

      // 发放积分
      if (earnedPoints > 0) {
        await this.addUserPoints(
          userId,
          earnedPoints,
          "task",
          taskId,
          `完成任务进度奖励`,
          transaction
        );
      }

      await transaction.commit();

      return {
        record,
        earnedPoints,
      };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  /**
   * 完成任务
   */
  async completeTask(userId: number, taskId: number) {
    const task = await Task.findByPk(taskId);
    if (!task) {
      throw new Error("任务不存在");
    }

    return await this.updateTaskProgress(userId, taskId, task.targetCount);
  }

  /**
   * 更新任务统计
   */
  private async updateTaskStatistic(
    taskId: number,
    dateStr: string,
    type: "start" | "complete",
    transaction?: any
  ) {
    const date = new Date(dateStr + "T00:00:00.000Z");
    const [statistic] = await TaskStatistic.findOrCreate({
      where: { taskId, date },
      defaults: {
        taskId,
        date,
        startCount: 0,
        completeCount: 0,
        totalPoints: 0,
        uniqueUsers: 0,
      },
      transaction,
    });

    if (type === "start") {
      statistic.startCount += 1;
    } else if (type === "complete") {
      statistic.completeCount += 1;
    }

    // 计算唯一用户数
    const uniqueUsers = await UserTaskRecord.count({
      where: { taskId, date },
      distinct: true,
      col: "userId",
      transaction,
    });
    statistic.uniqueUsers = uniqueUsers;

    await statistic.save({ transaction });
  }

  /**
   * 添加用户积分(内部方法)
   */
  private async addUserPoints(
    userId: number,
    points: number,
    sourceType: string,
    sourceId: number,
    remark: string,
    transaction?: any
  ) {
    // 获取或创建用户积分记录
    const [userPoints] = await UserPoints.findOrCreate({
      where: { userId },
      defaults: {
        userId,
        totalPoints: 0,
        availablePoints: 0,
        frozenPoints: 0,
        usedPoints: 0,
      },
      transaction,
    });

    const beforePoints = userPoints.availablePoints;
    userPoints.totalPoints += points;
    userPoints.availablePoints += points;
    const afterPoints = userPoints.availablePoints;

    await userPoints.save({ transaction });

    // 记录积分日志
    await PointsLog.create(
      {
        userId,
        changeType: "earn",
        changeAmount: points,
        beforePoints,
        afterPoints,
        sourceType,
        sourceId,
        remark,
      },
      { transaction }
    );

    return userPoints;
  }

  // ========== 任务类型管理 ==========

  /**
   * 获取所有任务类型
   */
  async getTaskTypes() {
    return await TaskType.findAll({
      where: { status: 1 },
      order: [["sort", "ASC"]],
    });
  }

  /**
   * 创建任务类型
   */
  async createTaskType(data: any) {
    return await TaskType.create(data);
  }

  /**
   * 更新任务类型
   */
  async updateTaskType(id: number, data: any) {
    const taskType = await TaskType.findByPk(id);
    if (!taskType) {
      throw new Error("任务类型不存在");
    }
    await taskType.update(data);
    return taskType;
  }

  /**
   * 删除任务类型
   */
  async deleteTaskType(id: number) {
    const taskType = await TaskType.findByPk(id);
    if (!taskType) {
      throw new Error("任务类型不存在");
    }

    // 检查是否有关联任务
    const count = await Task.count({ where: { taskTypeId: id } });
    if (count > 0) {
      throw new Error("该任务类型下还有任务，无法删除");
    }

    await taskType.destroy();
    return true;
  }

  // ========== 客户端任务接口（积分墙） ==========

  /**
   * 获取客户端可用任务列表
   */
  async getClientAvailableTasks(params: {
    sceneId?: number;
    taskTypeId?: number;
    userId: string;
    channel: string;
  }) {
    const { taskTypeId } = params;

    const where: any = {
      status: 1, // 只显示已发布的任务
    };

    if (taskTypeId) {
      where.taskTypeId = taskTypeId;
    }

    // 获取任务列表
    const tasks = await Task.findAll({
      where,
      include: [{ model: TaskType, as: "taskType" }],
      order: [
        ["priority", "DESC"],
        ["sort", "ASC"],
      ],
    });

    // 返回任务列表（简化版，暂不处理用户记录）
    const tasksWithStatus = tasks.map((task) => {
      const taskData = task.toJSON();

      return {
        ...taskData,
        userStatus: null,
        userProgress: 0,
        isCompleted: false,
      };
    });

    return tasksWithStatus;
  }

  /**
   * 获取客户端任务详情
   */
  async getClientTaskDetail(taskId: number, userId: string) {
    const task = await Task.findOne({
      where: {
        id: taskId,
        status: 1,
      },
      include: [{ model: TaskType, as: "taskType" }],
    });

    if (!task) {
      throw new Error("任务不存在或已下架");
    }

    // 获取用户任务记录
    const userRecord = await UserTaskRecord.findOne({
      where: { taskId, userId },
    });

    const taskData = task.toJSON();
    return {
      ...taskData,
      userStatus: null,
      userProgress: 0,
      isCompleted: false,
    };
  }

  /**
   * 客户端开始任务
   */
  async startClientTask(taskId: number, userId: string, channel: string) {
    const task = await Task.findOne({
      where: {
        id: taskId,
        status: 1,
      },
    });

    if (!task) {
      throw new Error("任务不存在或已下架");
    }

    // 检查是否已有记录
    let record = await UserTaskRecord.findOne({
      where: { taskId, userId },
    });

    if (record) {
      if (record.status === 2) {
        // 2表示已完成
        throw new Error("任务已完成");
      }
      return record;
    }

    // 创建新记录
    record = await UserTaskRecord.create({
      userId: Number(userId),
      taskId,
      status: 1, // 1表示进行中
      progress: 0,
      targetCount: task.targetCount || 1,
      date: new Date(),
    });

    // 更新任务统计
    await TaskStatistic.increment("startCount", {
      where: { taskId },
    });

    return record;
  }

  /**
   * 客户端完成任务
   */
  async completeClientTask(taskId: number, userId: string) {
    const task = await Task.findByPk(taskId);
    if (!task) {
      throw new Error("任务不存在");
    }

    const record = await UserTaskRecord.findOne({
      where: { taskId, userId },
    });

    if (!record) {
      throw new Error("请先开始任务");
    }

    if (record.status === 2) {
      // 2表示已完成
      throw new Error("任务已完成");
    }

    // 开启事务
    const t = await sequelize.transaction();

    try {
      // 更新任务记录
      await record.update(
        {
          status: 2, // 2表示已完成
          progress: 100,
        },
        { transaction: t }
      );

      // 获取或创建用户积分记录
      let userPoints = await UserPoints.findOne({
        where: { userId: Number(userId) },
        transaction: t,
      });

      if (!userPoints) {
        userPoints = await UserPoints.create(
          {
            userId: Number(userId),
            totalPoints: 0,
            availablePoints: 0,
            frozenPoints: 0,
          },
          { transaction: t }
        );
      }

      // 增加积分
      await userPoints.increment(
        {
          totalPoints: task.rewardPoints,
          availablePoints: task.rewardPoints,
        },
        { transaction: t }
      );

      // 记录积分变化
      await PointsLog.create(
        {
          userId: Number(userId),
          changeType: "earn",
          changeAmount: task.rewardPoints,
          sourceType: "task",
          sourceId: taskId,
          remark: `完成任务: ${task.title}`,
          beforePoints: userPoints.availablePoints,
          afterPoints: userPoints.availablePoints + task.rewardPoints,
        },
        { transaction: t }
      );

      // 更新任务统计
      await TaskStatistic.increment("completeCount", {
        where: { taskId },
        transaction: t,
      });

      await t.commit();

      return {
        record,
        earnedPoints: task.rewardPoints,
        totalPoints: userPoints.availablePoints + task.rewardPoints,
      };
    } catch (error) {
      await t.rollback();
      throw error;
    }
  }

  /**
   * 获取客户端用户任务记录
   */
  async getClientTaskRecords(userId: string, params: any) {
    const { status, page = 1, limit = 20 } = params;

    const where: any = { userId };
    if (status) {
      where.status = status;
    }

    const { count, rows } = await UserTaskRecord.findAndCountAll({
      where,
      include: [
        {
          model: Task,
          as: "task",
          include: [{ model: TaskType, as: "taskType" }],
        },
      ],
      order: [["createdAt", "DESC"]],
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit),
    });

    return {
      total: count,
      page: parseInt(page),
      pageSize: parseInt(limit),
      data: rows,
    };
  }

  /**
   * 获取积分墙模版数据
   * 包含场景配置、任务类型、Banner等
   */
  async getOfferwallTemplate(channel: string): Promise<any> {
    try {
      // 获取所有场景
      const scenes = await Scene.findAll({
        where: { status: 1 }, // 只获取启用的场景
        order: [["sort", "ASC"]],
        attributes: ["id", "name", "icon", "description", "sort"],
      });

      // 获取所有任务类型
      const taskTypes = await TaskType.findAll({
        where: { status: 1 },
        order: [["sort", "ASC"]],
        attributes: ["id", "name", "icon", "description"],
      });

      // 获取积分墙配置（如果有的话）
      const config = {
        title: "积分墙",
        subtitle: "完成任务赚取积分",
        banners: [
          // 可以从数据库读取或配置文件
        ],
      };

      return {
        channel,
        config,
        scenes: scenes.map((s) => s.toJSON()),
        taskTypes: taskTypes.map((t) => t.toJSON()),
      };
    } catch (error) {
      console.error("获取积分墙模版数据失败:", error);
      throw new Error("获取模版数据失败");
    }
  }

  /**
   * 获取福利中心任务列表
   * 返回所有可用的福利任务
   */
  async getWelfareTasks(params: {
    userId: string;
    channel: string;
    page?: number;
    limit?: number;
  }): Promise<any> {
    const { userId, page = 1, limit = 20 } = params;

    try {
      // 查询所有已发布的任务
      const where: any = {
        status: 1, // 已发布
      };

      const { count, rows: tasks } = await Task.findAndCountAll({
        where,
        include: [{ model: TaskType, as: "taskType" }],
        order: [
          ["priority", "DESC"], // 优先级高的在前
          ["sort", "ASC"], // 排序小的在前
          ["createdAt", "DESC"], // 新创建的在前
        ],
        limit: parseInt(limit as any),
        offset: (parseInt(page as any) - 1) * parseInt(limit as any),
      });

      // 查询用户任务完成状态
      console.log(`[getWelfareTasks] 查询用户 ${userId} 的任务完成状态`);

      const taskIds = tasks.map((t) => t.id);
      const userRecords = (await sequelize.query(
        `SELECT task_id, progress, status 
         FROM user_task_records 
         WHERE user_id = ? AND task_id IN (?)`,
        {
          replacements: [userId, taskIds],
          type: QueryTypes.SELECT,
        }
      )) as any[];

      // 创建任务完成状态映射
      const taskRecordMap = new Map();
      userRecords.forEach((record: any) => {
        taskRecordMap.set(record.task_id, {
          completedCount: record.progress || 0,
          status: record.status,
        });
      });

      console.log(
        `[getWelfareTasks] 找到 ${userRecords.length} 条用户任务记录`
      );

      // 添加用户任务完成状态
      const tasksWithStatus = tasks.map((task) => {
        const taskData = task.toJSON() as any;
        const userRecord = taskRecordMap.get(task.id);

        // 获取用户完成次数
        const userProgress = userRecord?.completedCount || 0;

        // 获取目标次数（优先使用 targetCount，兼容 target_count 和 totalCount）
        const targetCount =
          taskData.targetCount ||
          taskData.target_count ||
          taskData.totalCount ||
          taskData.total_count ||
          1;

        // 判断任务是否已完成：userProgress >= targetCount
        const isCompleted = userProgress >= targetCount;

        console.log(
          `[getWelfareTasks] 任务 ${task.id}: userProgress=${userProgress}, targetCount=${targetCount}, isCompleted=${isCompleted}`
        );

        return {
          ...taskData,
          targetCount, // 统一使用 targetCount 字段
          isCompleted,
          completedCount: userProgress,
          userProgress: userProgress,
        };
      });

      console.log(
        `[getWelfareTasks] 返回 ${tasksWithStatus.length} 个任务，包含完成状态`
      );

      return {
        total: count,
        page: parseInt(page as any),
        pageSize: parseInt(limit as any),
        totalPages: Math.ceil(count / parseInt(limit as any)),
        data: tasksWithStatus,
      };
    } catch (error) {
      console.error("获取福利任务列表失败:", error);
      throw new Error("获取福利任务列表失败");
    }
  }

  /**
   * 获取积分墙UI配置信息（从数据库读取）
   * 返回广告任务板块的样式配置
   */
  async getOfferwallConfig(channel: string): Promise<any> {
    try {
      console.log("获取积分墙配置, channel:", channel);

      // 导入模型
      const { OfferwallConfig } = await import("../models");

      // 从 offerwall_configs 表查询配置
      // 这个表存储了积分墙的UI主题配置
      const config = await OfferwallConfig.findOne({
        where: {
          status: 2, // 已锁定状态（已发布到客户端）
        },
        order: [["id", "DESC"]], // 最新的配置
      });

      if (!config) {
        console.log("未找到积分墙配置，返回 null");
        return null; // 前端会使用默认样式
      }

      const data = config.toJSON();
      console.log("找到配置:", data.name);

      // 构建前端需要的配置格式
      const result = {
        // 广告任务板块配置（红框内的内容）
        adSection: {
          // 板块标题和副标题
          title: data.ad_text || "广告任务",
          titleColor: data.ad_text_color || "#333333",
          subtitle: data.ad_content || "每天获取大量奖励币",
          subtitleColor: data.ad_content_color || "#666666",

          // 板块背景
          backgroundColor: data.ad_inner_bg_color || "#f9f9f9",
          borderColor: data.ad_bg_color || "#eaeaea",

          // 任务卡片样式
          taskCard: {
            backgroundColor: data.task_item_bg || "#16213e", // 使用任务条目背景色
            borderRadius: "0.3rem",
            padding: "0.3rem",
          },

          // 任务标题样式
          taskTitle: {
            color: data.title_color || "#333333",
            fontSize: "0.3rem",
            fontWeight: "normal",
          },

          // 奖励样式
          reward: {
            color: data.vc_reward_color || "#808080",
            backgroundColor: data.vc_reward_bg || "#f0f0f0",
            fontSize: "0.26rem",
          },

          // 按钮样式
          button: {
            text: data.ad_button_text || "去完成",
            textColor: data.ad_button_text_color || "#ffffff",
            backgroundColor: data.ad_button_color || "#999999",
            borderRadius: "0.4rem",
            padding: "0.2rem 0.4rem",
            completedText: "已完成",
            completedBackgroundColor: "#666",
          },
        },

        // 主题名称
        theme: data.theme || "clean",

        // 图片资源
        images: {
          defaultImage: data.default_image || null,
          promoImage: data.promo_image || null,
          currencyIcon: data.currency_icon || null,
        },

        // 其他全局配置
        global: {
          titleBackground: data.title_bg || "#ffffff",
          bottomBackground: data.background_color || "#d2d2d2",
        },
      };

      console.log("返回配置数据");
      return result;
    } catch (error) {
      console.error("获取积分墙配置失败:", error);
      // 失败时返回 null，让前端使用默认样式
      return null;
    }
  }
}

export default new TaskService();
