import { useEffect, useRef, useState } from 'react';
import { clsx } from 'clsx';
import { clearAllClientData } from '@/lib/report-storage';

interface ClearDataButtonProps {
  className?: string;
  children?: string;
  onCleared?: () => void;
  'data-testid'?: string;
}

/**
 * 两步确认的清除按钮：清除 sessionStorage 中的报告，并释放内存中的待分析照片。
 * 不会也不能请求删除第三方 AI 服务可能保留的日志（本站代码不持久化照片）。
 */
export function ClearDataButton({
  className,
  children = '清除本机数据',
  onCleared,
  'data-testid': testId,
}: ClearDataButtonProps) {
  const [armed, setArmed] = useState(false);
  const [cleared, setCleared] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const handleClick = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    if (cleared) return;
    if (!armed) {
      setArmed(true);
      timerRef.current = window.setTimeout(() => setArmed(false), 5000);
      return;
    }
    clearAllClientData();
    setArmed(false);
    setCleared(true);
    onCleared?.();
    timerRef.current = window.setTimeout(() => setCleared(false), 3500);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      data-testid={testId}
      aria-live="polite"
      className={clsx('text-left transition-colors', className)}
    >
      {cleared ? '已清除本机数据' : armed ? '再次点击确认清除' : children}
    </button>
  );
}
