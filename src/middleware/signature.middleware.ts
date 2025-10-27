import { Request, Response, NextFunction } from "express";
import crypto from "crypto";
import { errorResponse } from "../utils/response";

/**
 * 签名校验中间件
 * 用于验证客户端请求的合法性
 */

// 产品配置 - 在实际项目中应该从数据库或配置文件读取
const PRODUCTS = {
  CS001: {
    key: "804c73bec6c891128b7059b22da5f2a9faf4b93e056ff33db26fd527161d2512",
    name: "测试产品",
    callbackUrl: "http://localhost:8080/api/client/reward-callback", // 回调地址
  },
  // 可以添加更多产品
};

/**
 * MD5加密
 */
function md5(str: string): string {
  return crypto.createHash("md5").update(str).digest("hex");
}

/**
 * 生成签名字符串
 * 将参数按字典序排列（除了sign字段）
 */
function generateSignString(params: any): string {
  const keys = Object.keys(params)
    .filter((key) => key !== "sign") // 排除sign字段
    .sort(); // 字典序排序

  const signString = keys.map((key) => `${key}=${params[key]}`).join("&");

  return signString;
}

/**
 * 验证签名
 */
function verifySignature(params: any, productKey: string): boolean {
  const { sign } = params;

  if (!sign) {
    return false;
  }

  // 生成签名字符串
  const signString = generateSignString(params);

  // 计算签名：md5(签名字符串 + 产品密钥)
  const calculatedSign = md5(signString + productKey);

  console.log("签名验证详情:");
  console.log("- 签名字符串:", signString);
  console.log("- 产品密钥:", productKey);
  console.log("- 计算签名:", calculatedSign);
  console.log("- 客户端签名:", sign);

  return calculatedSign === sign;
}

/**
 * 签名校验中间件
 */
export function signatureMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    // 获取所有参数（query + body）
    const params = { ...req.query, ...req.body };

    const { channel, time, userId, sign } = params;

    // 1. 检查必需参数
    if (!channel) {
      return errorResponse(res, "缺少channel参数", 400);
    }

    if (!time) {
      return errorResponse(res, "缺少time参数", 400);
    }

    if (!userId) {
      return errorResponse(res, "缺少userId参数", 400);
    }

    if (!sign) {
      return errorResponse(res, "缺少sign参数", 400);
    }

    // 2. 验证产品是否存在
    const channelStr = channel as string;
    const product = PRODUCTS[channelStr as keyof typeof PRODUCTS];
    if (!product) {
      return errorResponse(res, "无效的channel", 400);
    }

    // 3. 验证时间戳（防止重放攻击，时间差不超过5分钟）
    const currentTime = Date.now();
    const requestTime = parseInt(time as string);
    const timeDiff = Math.abs(currentTime - requestTime);
    const fiveMinutes = 5 * 60 * 1000; // 5分钟

    if (timeDiff > fiveMinutes) {
      return errorResponse(res, "请求已过期", 400);
    }

    // 4. 验证签名
    const isValid = verifySignature(params, product.key);

    if (!isValid) {
      return errorResponse(res, "签名验证失败", 403);
    }

    // 5. 将产品信息和用户ID附加到请求对象
    (req as any).clientInfo = {
      channel,
      userId,
      productName: product.name,
    };

    // 6. 将app_secret附加到请求对象（用于生成token）
    (req as any).appSecret = product.key;

    next();
  } catch (error) {
    console.error("签名验证错误:", error);
    return errorResponse(res, "签名验证失败", 500);
  }
}

/**
 * 生成签名（工具函数，用于测试）
 */
export function generateSignature(params: any, productKey: string): string {
  const signString = generateSignString(params);
  return md5(signString + productKey);
}
