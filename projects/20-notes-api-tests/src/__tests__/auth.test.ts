/**
 * 认证中间件单元测试
 * 使用 vi.mock() 隔离 JWT 依赖，测试各种认证场景
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { Response, NextFunction } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth.js';

// Mock 整个 helpers 模块（隔离 JWT 依赖）
vi.mock('../utils/helpers.js', () => ({
  verifyToken: vi.fn(),
}));

// 导入被 mock 的函数
import { verifyToken } from '../utils/helpers.js';
// 导入被测试的中间件
import { authMiddleware } from '../middleware/auth.js';

describe('authMiddleware', () => {
  let mockReq: Partial<AuthenticatedRequest>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    vi.clearAllMocks();

    mockReq = {
      headers: {},
    };

    mockRes = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
    };

    mockNext = vi.fn();
  });

  it('没有 Authorization header 时应返回 401', () => {
    mockReq.headers = {};

    authMiddleware(
      mockReq as AuthenticatedRequest,
      mockRes as Response,
      mockNext,
    );

    expect(mockRes.status).toHaveBeenCalledWith(401);
    expect(mockRes.json).toHaveBeenCalledWith({ error: '未提供认证信息' });
    expect(mockNext).not.toHaveBeenCalled();
  });

  it('Authorization 不是 Bearer 格式时应返回 401', () => {
    mockReq.headers = { authorization: 'Basic abc123' };

    authMiddleware(
      mockReq as AuthenticatedRequest,
      mockRes as Response,
      mockNext,
    );

    expect(mockRes.status).toHaveBeenCalledWith(401);
    expect(mockRes.json).toHaveBeenCalledWith({
      error: '认证格式错误，需要 Bearer token',
    });
    expect(mockNext).not.toHaveBeenCalled();
  });

  it('Bearer 后面没有 token 时应返回 401', () => {
    mockReq.headers = { authorization: 'Bearer ' };

    authMiddleware(
      mockReq as AuthenticatedRequest,
      mockRes as Response,
      mockNext,
    );

    expect(mockRes.status).toHaveBeenCalledWith(401);
    expect(mockNext).not.toHaveBeenCalled();
  });

  it('token 有效时应调用 next() 并设置 req.user', () => {
    const mockPayload = { userId: 1, email: 'test@test.com' };
    mockReq.headers = { authorization: 'Bearer valid-token' };
    vi.mocked(verifyToken).mockReturnValue(mockPayload);

    authMiddleware(
      mockReq as AuthenticatedRequest,
      mockRes as Response,
      mockNext,
    );

    expect(verifyToken).toHaveBeenCalledWith('valid-token');
    expect(mockReq.user).toEqual(mockPayload);
    expect(mockNext).toHaveBeenCalled();
    expect(mockRes.status).not.toHaveBeenCalled();
  });

  it('token 无效时应返回 401', () => {
    mockReq.headers = { authorization: 'Bearer invalid-token' };
    vi.mocked(verifyToken).mockImplementation(() => {
      throw new Error('jwt malformed');
    });

    authMiddleware(
      mockReq as AuthenticatedRequest,
      mockRes as Response,
      mockNext,
    );

    expect(mockRes.status).toHaveBeenCalledWith(401);
    expect(mockRes.json).toHaveBeenCalledWith({ error: 'Token 无效或已过期' });
    expect(mockNext).not.toHaveBeenCalled();
  });
});
