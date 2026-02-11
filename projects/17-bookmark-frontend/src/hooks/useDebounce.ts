/**
 * 项目 17：书签管理前端 - 防抖 Hook
 *
 * 延迟更新值，避免频繁触发（如搜索输入）
 * 用户停止输入指定时间后才更新值
 */
import { useState, useEffect } from 'react';

/**
 * 防抖 Hook
 * @param value - 需要防抖的值
 * @param delay - 延迟时间（毫秒）
 * @returns 防抖后的值
 */
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    // 设置定时器
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // 清理：如果 value 在 delay 内再次变化，取消上一次的定时器
    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
}
