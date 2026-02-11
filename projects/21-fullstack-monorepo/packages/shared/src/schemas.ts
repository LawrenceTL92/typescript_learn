/**
 * 前后端共享的 zod 校验规则
 *
 * - 后端：用于 API 请求体校验
 * - 前端：用于表单输入校验
 *
 * 一处定义，两处使用，确保校验规则一致。
 */

import { z } from 'zod';

// ============================================================
// 认证相关 Schema
// ============================================================

/** 注册表单/API 校验 */
export const registerSchema = z.object({
  name: z
    .string()
    .min(1, '名字不能为空')
    .max(50, '名字不能超过50字'),
  email: z
    .string()
    .email('邮箱格式不正确'),
  password: z
    .string()
    .min(6, '密码至少6位')
    .max(100, '密码不能超过100位'),
});

/** 登录表单/API 校验 */
export const loginSchema = z.object({
  email: z
    .string()
    .email('邮箱格式不正确'),
  password: z
    .string()
    .min(1, '密码不能为空'),
});

// ============================================================
// 笔记相关 Schema
// ============================================================

/** 创建笔记校验 */
export const createNoteSchema = z.object({
  title: z
    .string()
    .min(1, '标题不能为空')
    .max(200, '标题不能超过200字'),
  content: z
    .string()
    .min(1, '内容不能为空')
    .max(10000, '内容不能超过10000字'),
});

/** 更新笔记校验 */
export const updateNoteSchema = z.object({
  title: z
    .string()
    .min(1, '标题不能为空')
    .max(200, '标题不能超过200字')
    .optional(),
  content: z
    .string()
    .min(1, '内容不能为空')
    .max(10000, '内容不能超过10000字')
    .optional(),
});

// ============================================================
// 从 Schema 推导的 TypeScript 类型
// ============================================================

/** 注册输入类型（由 zod 推导） */
export type RegisterInput = z.infer<typeof registerSchema>;

/** 登录输入类型 */
export type LoginInput = z.infer<typeof loginSchema>;

/** 创建笔记输入类型 */
export type CreateNoteInput = z.infer<typeof createNoteSchema>;

/** 更新笔记输入类型 */
export type UpdateNoteInput = z.infer<typeof updateNoteSchema>;
