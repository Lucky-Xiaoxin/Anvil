/**
 * 详情打开方式拆分按钮（契约 36 §6）：主区固定资源管理器，箭头下拉 VS Code / 终端。
 * 菜单键盘：方向键 / Home / End 移动，Esc 关闭并归还焦点，Tab 关闭后正常离开。
 */
import { useEffect, useRef, useState } from 'react';
import type { WorkOpenApp } from '@anvil/shared';
import { Icon } from '../ui.tsx';

export type WorkOpenMenuApp = Exclude<WorkOpenApp, 'auto'>;

const OPEN_ITEMS: Array<{ app: WorkOpenMenuApp; label: string; hint: string; isDefault: boolean }> = [
  { app: 'explorer', label: '资源管理器', hint: '在资源管理器中打开对象文件夹', isDefault: true },
  { app: 'vscode', label: 'VS Code', hint: '用 VS Code 打开对象文件夹（新窗口）', isDefault: false },
  {
    app: 'terminal',
    label: '终端',
    hint: '在对象目录打开终端（Windows：Windows Terminal / PowerShell；Linux：bash）',
    isDefault: false,
  },
];

export function WorkOpenSplit({ onOpen }: { onOpen: (app: WorkOpenMenuApp) => void }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLSpanElement | null>(null);
  const toggleRef = useRef<HTMLButtonElement | null>(null);
  const itemsRef = useRef<Array<HTMLButtonElement | null>>([]);

  const close = (restoreFocus = false): void => {
    setOpen(false);
    if (restoreFocus) toggleRef.current?.focus();
  };

  const openMenu = (): void => {
    setOpen(true);
    requestAnimationFrame(() => itemsRef.current[0]?.focus());
  };

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent): void => {
      if (wrapRef.current?.contains(e.target as Node) === true) return;
      setOpen(false);
    };
    document.addEventListener('mousedown', onPointer);
    return () => document.removeEventListener('mousedown', onPointer);
  }, [open]);

  const onMenuKey = (e: React.KeyboardEvent<HTMLDivElement>): void => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close(true);
      return;
    }
    if (e.key === 'Tab') {
      // 关闭菜单并把焦点交还箭头，浏览器接着走下一个可聚焦元素
      close(true);
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      const at = itemsRef.current.findIndex((el) => el === document.activeElement);
      const last = OPEN_ITEMS.length - 1;
      let next: number;
      if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = last;
      else if (e.key === 'ArrowDown') next = at >= last ? 0 : at + 1;
      else next = at <= 0 ? last : at - 1;
      itemsRef.current[next]?.focus();
    }
  };

  return (
    <span className="wk-open" ref={wrapRef}>
      <button
        type="button"
        className="btn btn--sm wk-open__main"
        title="在资源管理器中打开对象文件夹"
        aria-label="打开文件夹（资源管理器）"
        onClick={() => {
          close();
          onOpen('explorer');
        }}
      >
        <Icon id="i-folder" />
        打开文件夹
      </button>
      <button
        ref={toggleRef}
        type="button"
        className="btn btn--sm wk-open__toggle"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="选择打开方式"
        title="选择打开方式"
        onClick={() => (open ? close() : openMenu())}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && open) {
            e.preventDefault();
            close();
            return;
          }
          if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (open) requestAnimationFrame(() => itemsRef.current[0]?.focus());
            else openMenu();
          }
        }}
      >
        <span aria-hidden="true">▾</span>
      </button>
      {open ? (
        <div className="wk-open__menu" role="menu" aria-label="打开方式" onKeyDown={onMenuKey}>
          {OPEN_ITEMS.map((item, i) => (
            <button
              key={item.app}
              ref={(el) => {
                itemsRef.current[i] = el;
              }}
              type="button"
              role="menuitem"
              tabIndex={-1}
              className="wk-open__item"
              title={item.hint}
              aria-label={item.isDefault ? `${item.label}（默认）` : item.label}
              onClick={() => {
                close(true);
                onOpen(item.app);
              }}
            >
              <span className="wk-open__label">{item.label}</span>
              {item.isDefault ? (
                <span className="wk-open__check" aria-hidden="true">
                  ✓
                </span>
              ) : null}
            </button>
          ))}
        </div>
      ) : null}
    </span>
  );
}
