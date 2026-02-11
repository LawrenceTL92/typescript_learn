/**
 * 认证中间件 — 被测试的代码
 * 验证请求中的 JWT token，提取用户信息
 */

import type { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/helpers.js';
import type { JwtPayload } from '../utils/helpers.js';

// 扩展 Express Request 类型，添加 user 属性
export interface AuthenticatedRequest extends Request {
  user?: JwtPayload;
}

/**
 * JWT 认证中间件
 * - 从 Authorization header 提取 Bearer token
 * - 验证 token 有效性
 * - 将解析出的用户信息附加到 req.user
 */
export function authMiddleware(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  const authHeader = req.headers.authorization;

  // 检查 Authorization header 是否存在
  if (!authHeader) {
    res.status(401).json({ error: '未提供认证信息' });
    return;
  }

  // 检查 Bearer 格式
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: '认证格式错误，需要 Bearer token' });
    return;
  }

  const token = authHeader.slice(7); // 去掉 "Bearer " 前缀

  // 空 token 检查
  if (!token) {
    res.status(401).json({ error: 'Token 不能为空' });
    return;
  }

  try {
    // 验证并解析 token
    const payload = verifyToken(token);
    req.user = payload;
    next();
  } catch {
    res.status(401).json({ error: 'Token 无效或已过期' });
  }
}
