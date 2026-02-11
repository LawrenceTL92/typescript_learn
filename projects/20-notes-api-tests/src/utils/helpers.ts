/**
 * 工具函数模块 — 被测试的代码
 * 包含密码哈希、JWT 操作、输入校验等
 */

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';

// ============================================================
// 配置常量
// ============================================================

const JWT_SECRET = process.env.JWT_SECRET ?? 'default-secret-for-dev';
const JWT_EXPIRES_IN = '24h';
const SALT_ROUNDS = 10;

// ============================================================
// 密码工具
// ============================================================

/** 对密码进行哈希 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

/** 验证密码是否与哈希匹配 */
export async function verifyPassword(
  password: string,
  hash: string,
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// ============================================================
// JWT 工具
// ============================================================

export interface JwtPayload {
  userId: number;
  email: string;
}

/** 生成 JWT token */
export function generateToken(payload: JwtPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

/** 验证并解析 JWT token */
export function verifyToken(token: string): JwtPayload {
  const decoded = jwt.verify(token, JWT_SECRET);
  return decoded as JwtPayload;
}

// ============================================================
// 输入校验 Schema
// ============================================================

export const registerSchema = z.object({
  name: z.string().min(1, '名字不能为空').max(50, '名字不能超过50字'),
  email: z.string().email('邮箱格式不正确'),
  password: z.string().min(6, '密码至少6位').max(100, '密码不能超过100位'),
});

export const loginSchema = z.object({
  email: z.string().email('邮箱格式不正确'),
  password: z.string().min(1, '密码不能为空'),
});

export const createNoteSchema = z.object({
  title: z.string().min(1, '标题不能为空').max(200, '标题不能超过200字'),
  content: z.string().min(1, '内容不能为空'),
});

export const updateNoteSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  content: z.string().min(1).optional(),
});

// ============================================================
// 辅助工具
// ============================================================

/** 截断字符串 */
export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength) + '...';
}

/** 格式化日期为 ISO 字符串 */
export function formatDate(date: Date): string {
  return date.toISOString();
}

/** 生成简单的 slug */
export function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
