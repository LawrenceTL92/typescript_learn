/**
 * 工具函数单元测试
 * 测试密码哈希、JWT、输入校验和辅助函数
 */

import { describe, it, expect } from 'vitest';
import {
  truncate,
  generateSlug,
  formatDate,
  hashPassword,
  verifyPassword,
  generateToken,
  verifyToken,
  registerSchema,
  loginSchema,
  createNoteSchema,
  updateNoteSchema,
} from '../utils/helpers.js';

// ============================================================
// 辅助函数测试
// ============================================================

describe('工具函数', () => {
  // ----- truncate -----
  describe('truncate', () => {
    it('字符串短于 maxLength 时应原样返回', () => {
      expect(truncate('hello', 10)).toBe('hello');
    });

    it('字符串等于 maxLength 时应原样返回', () => {
      expect(truncate('hello', 5)).toBe('hello');
    });

    it('字符串超过 maxLength 时应截断并加省略号', () => {
      expect(truncate('hello world', 5)).toBe('hello...');
    });

    it('应处理空字符串', () => {
      expect(truncate('', 5)).toBe('');
    });
  });

  // ----- generateSlug -----
  describe('generateSlug', () => {
    it('应将空格转为连字符', () => {
      expect(generateSlug('Hello World')).toBe('hello-world');
    });

    it('应移除特殊字符', () => {
      expect(generateSlug('Hello, World! 2024')).toBe('hello-world-2024');
    });

    it('应合并多个连字符', () => {
      expect(generateSlug('hello   world---test')).toBe('hello-world-test');
    });

    it('应移除首尾连字符', () => {
      expect(generateSlug('  -hello- ')).toBe('hello');
    });

    it('应处理空字符串', () => {
      expect(generateSlug('')).toBe('');
    });

    it('应转为小写', () => {
      expect(generateSlug('HELLO')).toBe('hello');
    });
  });

  // ----- formatDate -----
  describe('formatDate', () => {
    it('应返回 ISO 格式字符串', () => {
      const date = new Date('2025-01-15T10:30:00Z');
      const result = formatDate(date);
      expect(result).toBe('2025-01-15T10:30:00.000Z');
    });
  });
});

// ============================================================
// 密码工具测试
// ============================================================

describe('密码哈希', () => {
  it('hashPassword 应返回哈希字符串', async () => {
    const hash = await hashPassword('mypassword');
    expect(hash).toBeDefined();
    expect(hash).not.toBe('mypassword');
    expect(hash.length).toBeGreaterThan(0);
  });

  it('verifyPassword 对正确密码应返回 true', async () => {
    const hash = await hashPassword('mypassword');
    const isValid = await verifyPassword('mypassword', hash);
    expect(isValid).toBe(true);
  });

  it('verifyPassword 对错误密码应返回 false', async () => {
    const hash = await hashPassword('mypassword');
    const isValid = await verifyPassword('wrongpassword', hash);
    expect(isValid).toBe(false);
  });
});

// ============================================================
// JWT 工具测试
// ============================================================

describe('JWT', () => {
  it('generateToken 应返回字符串 token', () => {
    const token = generateToken({ userId: 1, email: 'test@test.com' });
    expect(token).toBeDefined();
    expect(typeof token).toBe('string');
    expect(token.split('.')).toHaveLength(3); // JWT 有 3 段
  });

  it('verifyToken 应能解析有效 token', () => {
    const payload = { userId: 1, email: 'test@test.com' };
    const token = generateToken(payload);
    const decoded = verifyToken(token);
    expect(decoded.userId).toBe(1);
    expect(decoded.email).toBe('test@test.com');
  });

  it('verifyToken 对无效 token 应抛出异常', () => {
    expect(() => verifyToken('invalid-token')).toThrow();
  });
});

// ============================================================
// Schema 校验测试
// ============================================================

describe('输入校验 Schema', () => {
  describe('registerSchema', () => {
    it('合法输入应通过校验', () => {
      const result = registerSchema.safeParse({
        name: 'Alice',
        email: 'alice@test.com',
        password: '123456',
      });
      expect(result.success).toBe(true);
    });

    it('名字为空时应拒绝', () => {
      const result = registerSchema.safeParse({
        name: '',
        email: 'alice@test.com',
        password: '123456',
      });
      expect(result.success).toBe(false);
    });

    it('邮箱格式错误时应拒绝', () => {
      const result = registerSchema.safeParse({
        name: 'Alice',
        email: 'not-an-email',
        password: '123456',
      });
      expect(result.success).toBe(false);
    });

    it('密码太短时应拒绝', () => {
      const result = registerSchema.safeParse({
        name: 'Alice',
        email: 'alice@test.com',
        password: '123',
      });
      expect(result.success).toBe(false);
    });
  });

  describe('loginSchema', () => {
    it('合法输入应通过校验', () => {
      const result = loginSchema.safeParse({
        email: 'alice@test.com',
        password: '123456',
      });
      expect(result.success).toBe(true);
    });

    it('密码为空时应拒绝', () => {
      const result = loginSchema.safeParse({
        email: 'alice@test.com',
        password: '',
      });
      expect(result.success).toBe(false);
    });
  });

  describe('createNoteSchema', () => {
    it('合法输入应通过校验', () => {
      const result = createNoteSchema.safeParse({
        title: '测试标题',
        content: '测试内容',
      });
      expect(result.success).toBe(true);
    });

    it('标题为空时应拒绝', () => {
      const result = createNoteSchema.safeParse({
        title: '',
        content: '测试内容',
      });
      expect(result.success).toBe(false);
    });

    it('标题超过200字时应拒绝', () => {
      const result = createNoteSchema.safeParse({
        title: 'a'.repeat(201),
        content: '测试内容',
      });
      expect(result.success).toBe(false);
    });
  });

  describe('updateNoteSchema', () => {
    it('部分更新应通过校验', () => {
      const result = updateNoteSchema.safeParse({ title: '新标题' });
      expect(result.success).toBe(true);
    });

    it('空对象应通过校验', () => {
      const result = updateNoteSchema.safeParse({});
      expect(result.success).toBe(true);
    });
  });
});
