/**
 * 项目 17：书签管理前端 - 搜索栏组件
 *
 * 带防抖的搜索输入框
 * 用户停止输入 300ms 后才触发搜索回调
 */
import { useState, useEffect } from 'react';
import { useDebounce } from '../hooks/useDebounce';

interface SearchBarProps {
  /** 搜索回调，接收关键词 */
  onSearch: (keyword: string) => void;
  /** 占位文字 */
  placeholder?: string;
}

export function SearchBar({ onSearch, placeholder = '搜索书签...' }: SearchBarProps) {
  const [input, setInput] = useState('');
  const debouncedInput = useDebounce(input, 300);

  // 防抖后的值变化时通知父组件
  useEffect(() => {
    onSearch(debouncedInput);
  }, [debouncedInput, onSearch]);

  return (
    <div className="search-bar">
      <input
        type="text"
        value={input}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setInput(e.target.value)}
        placeholder={placeholder}
        className="search-input"
      />
      {input && (
        <button
          className="search-clear"
          onClick={() => setInput('')}
          title="清除搜索"
        >
          x
        </button>
      )}
    </div>
  );
}
