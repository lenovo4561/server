import jwt from 'jsonwebtoken';
import config from '../config';

interface JwtPayload {
  id: number;
  username: string;
}

// 生成 Token
export const generateToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn
  } as any);
};

// 验证 Token
export const verifyToken = (token: string): JwtPayload => {
  try {
    return jwt.verify(token, config.jwt.secret) as JwtPayload;
  } catch (error: any) {
    throw new Error(`Invalid token: ${error.message}`);
  }
};
