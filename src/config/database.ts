import { Sequelize } from "sequelize";
import dotenv from "dotenv";

dotenv.config();

// 创建 Sequelize 实例
const sequelize = new Sequelize(
  process.env.DB_NAME || "jifen",
  process.env.DB_USER || "root",
  process.env.DB_PASSWORD || "13249709366",
  {
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT || "3306"),
    dialect: "mysql",
    logging: process.env.NODE_ENV === "development" ? console.log : false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
    define: {
      timestamps: true,
      underscored: true,
      freezeTableName: true,
    },
  }
);

// 测试数据库连接
export const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log("✅ 数据库连接成功");
  } catch (error) {
    console.error("❌ 数据库连接失败:", error);
    process.exit(1);
  }
};

// 同步数据库
export const syncDatabase = async (force = false) => {
  try {
    await sequelize.sync({ force });
    console.log("✅ 数据库同步成功");
  } catch (error) {
    console.error("❌ 数据库同步失败:", error);
    throw error;
  }
};

export default sequelize;
