import { createContext, useContext, type ReactNode, useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Settings, X, Plus, Trash2, RotateCcw } from 'lucide-react';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';

export interface FieldDef {
  id: string;
  label: string;
  category?: string;
  defaultVisible?: boolean;
}

export interface TableColumnDef {
  id: string;
  label: string;
  defaultVisible?: boolean;
}

export interface PageLayoutConfig {
  visibleIds: string[];
  visibleColumns?: string[];
}

/** ======== 全局编辑状态管理 ======== */

let globalSetEditing: ((v: boolean) => void) | null = null;

export function setGlobalEditingMode(v: boolean) {
  globalSetEditing?.(v);
}

/** ======== Context ======== */

interface LayoutEditorContextType {
  isEditing: boolean;
  config: PageLayoutConfig;
  updateConfig: (c: PageLayoutConfig) => void;
  fieldPool: FieldDef[];
  columnPool?: TableColumnDef[];
}

const LayoutEditorContext = createContext<LayoutEditorContextType | null>(null);

export function useLayoutEditor() {
  const ctx = useContext(LayoutEditorContext);
  if (!ctx) throw new Error('useLayoutEditor must be used within provider');
  return ctx;
}

/** ======== Storage ======== */

const STORAGE_KEY_PREFIX = 'page_layout_';

function loadConfig(pageId: string, defaultConfig: PageLayoutConfig): PageLayoutConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PREFIX + pageId);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return defaultConfig;
}

export function saveConfigToStorage(pageId: string, config: PageLayoutConfig) {
  localStorage.setItem(STORAGE_KEY_PREFIX + pageId, JSON.stringify(config));
}

export function clearConfigFromStorage(pageId: string) {
  localStorage.removeItem(STORAGE_KEY_PREFIX + pageId);
}

/** ======== Provider ======== */

interface ProviderProps {
  pageId: string;
  fieldPool: FieldDef[];
  columnPool?: TableColumnDef[];
  children: ReactNode;
}

export function LayoutEditorProvider({ pageId, fieldPool, columnPool, children }: ProviderProps) {
  const [isEditing, setIsEditing] = useState(false);

  // 注册到全局
  globalSetEditing = setIsEditing;

  const defaultConfig: PageLayoutConfig = {
    visibleIds: fieldPool.filter(f => f.defaultVisible !== false).map(f => f.id),
    visibleColumns: columnPool?.filter(c => c.defaultVisible !== false).map(c => c.id) || [],
  };

  const [config, setConfig] = useState<PageLayoutConfig>(() => loadConfig(pageId, defaultConfig));

  const updateConfig = useCallback((newConfig: PageLayoutConfig) => {
    setConfig(newConfig);
    saveConfigToStorage(pageId, newConfig);
  }, [pageId]);

  return (
    <LayoutEditorContext.Provider value={{ isEditing, config, updateConfig, fieldPool, columnPool }}>
      {children}
    </LayoutEditorContext.Provider>
  );
}

/** ======== 全局编辑按钮（放在TopNav里） ======== */

export function GlobalLayoutEditButton() {
  const [isEditing, setIsEditing] = useState(false);
  globalSetEditing = setIsEditing;

  return (
    <Button
      size="sm"
      variant={isEditing ? 'default' : 'outline'}
      className={`h-8 gap-1.5 text-xs font-medium ${
        isEditing
          ? 'bg-purple-600 hover:bg-purple-700 text-white'
          : 'border-purple-400 text-purple-700 hover:bg-purple-50 bg-white'
      }`}
      onClick={() => setIsEditing(!isEditing)}
    >
      {isEditing ? <X className="w-3.5 h-3.5" /> : <Settings className="w-3.5 h-3.5" />}
      {isEditing ? '退出编辑' : '自定义布局'}
    </Button>
  );
}

/** ======== 编辑模式工具栏 ======== */

export function EditModeToolbar() {
  const { isEditing } = useLayoutEditor();
  if (!isEditing) return null;

  return (
    <div className="flex items-center gap-2 p-3 bg-purple-50 border border-purple-200 rounded-lg">
      <Settings className="w-4 h-4 text-purple-600 shrink-0" />
      <span className="text-sm font-medium text-purple-800 flex-1">
        自定义布局模式：点击模块右上角可删除/隐藏字段，使用「添加字段」补充新字段
      </span>
    </div>
  );
}

/** ======== 可编辑的字段容器 ======== */

export function EditableField({ fieldId, children }: { fieldId: string; children: ReactNode }) {
  const { isEditing, config, updateConfig } = useLayoutEditor();
  const isVisible = config.visibleIds.includes(fieldId);

  if (!isVisible && !isEditing) return null;

  return (
    <div className={`relative ${!isVisible && isEditing ? 'opacity-40' : ''} ${isEditing ? 'ring-2 ring-purple-300 ring-dashed rounded-lg p-1' : ''}`}>
      {isEditing && (
        <>
          <div className="absolute -top-3 left-0 z-10">
            <span className="bg-purple-600 text-white text-[10px] px-2 py-0.5 rounded-full font-medium">{fieldId}</span>
          </div>
          <div className="absolute -top-3 right-0 z-10 flex gap-1">
            <button
              className="w-7 h-7 bg-red-500 text-white rounded-full flex items-center justify-center shadow-md hover:bg-red-600"
              title={isVisible ? '隐藏' : '显示'}
              onClick={() => {
                const newIds = isVisible
                  ? config.visibleIds.filter(id => id !== fieldId)
                  : [...config.visibleIds, fieldId];
                updateConfig({ ...config, visibleIds: newIds });
              }}
            >
              {isVisible ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            </button>
            <button
              className="w-7 h-7 bg-red-600 text-white rounded-full flex items-center justify-center shadow-md hover:bg-red-700"
              title="删除"
              onClick={() => {
                const newIds = config.visibleIds.filter(id => id !== fieldId);
                updateConfig({ ...config, visibleIds: newIds });
              }}
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        </>
      )}
      <div className="h-full">{children}</div>
    </div>
  );
}

/** ======== 可编辑的表格列 ======== */

export function EditableTableColumn({
  columnId,
  children,
}: {
  columnId: string;
  children: ReactNode;
}) {
  const { isEditing, config, updateConfig, columnPool } = useLayoutEditor();
  const visibleCols = config.visibleColumns || [];
  const isVisible = visibleCols.includes(columnId);

  if (!columnPool) return <>{children}</>;

  if (!isVisible && !isEditing) return null;

  return (
    <>
      {isEditing ? (
        <th
          className={`text-xs font-semibold border-b border-gray-200 px-3 py-2 ${!isVisible ? 'opacity-40 bg-gray-100' : 'bg-gray-50'}`}
        >
          <div className="flex items-center gap-1.5">
            <button
              className="w-5 h-5 rounded-full flex items-center justify-center text-white shrink-0"
              style={{ backgroundColor: isVisible ? '#ef4444' : '#10b981' }}
              onClick={() => {
                const newCols = isVisible
                  ? visibleCols.filter(id => id !== columnId)
                  : [...visibleCols, columnId];
                updateConfig({ ...config, visibleColumns: newCols });
              }}
            >
              {isVisible ? <X className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
            </button>
            {children}
          </div>
        </th>
      ) : (
        <>{children}</>
      )}
    </>
  );
}

/** ======== 表格列管理对话框 ======== */

export function TableColumnManager() {
  const { isEditing, config, updateConfig, columnPool } = useLayoutEditor();
  const [open, setOpen] = useState(false);

  if (!isEditing || !columnPool || columnPool.length === 0) return null;

  const visibleCols = config.visibleColumns || [];

  return (
    <>
      <Button
        size="sm"
        variant="outline"
        className="h-8 gap-1.5 text-xs border-purple-300 text-purple-700 hover:bg-purple-50"
        onClick={() => setOpen(true)}
      >
        <Settings className="w-3.5 h-3.5" />
        管理表格列
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-sm">管理表格列</DialogTitle>
          </DialogHeader>
          <div className="space-y-2 py-2">
            {columnPool.map(col => {
              const isVisible = visibleCols.includes(col.id);
              return (
                <div
                  key={col.id}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer border border-gray-100"
                  onClick={() => {
                    const newCols = isVisible
                      ? visibleCols.filter(id => id !== col.id)
                      : [...visibleCols, col.id];
                    updateConfig({ ...config, visibleColumns: newCols });
                  }}
                >
                  <div
                    className={`w-5 h-5 rounded border flex items-center justify-center ${isVisible ? 'bg-purple-600 border-purple-600' : 'border-gray-300'}`}
                  >
                    {isVisible && <Plus className="w-3 h-3 text-white" />}
                  </div>
                  <span className="text-sm">{col.label}</span>
                </div>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

/** ======== 添加字段对话框 ======== */

export function AddFieldDialog() {
  const { isEditing, config, updateConfig, fieldPool } = useLayoutEditor();
  const [open, setOpen] = useState(false);

  if (!isEditing) return null;

  const hiddenFields = fieldPool.filter(f => !config.visibleIds.includes(f.id));

  return (
    <>
      <Button
        size="sm"
        variant="outline"
        className="h-8 gap-1.5 text-xs border-purple-300 text-purple-700 hover:bg-purple-50"
        onClick={() => setOpen(true)}
      >
        <Plus className="w-3.5 h-3.5" />
        添加字段
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-sm">添加字段到当前页面</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 max-h-80 overflow-y-auto py-2">
            {hiddenFields.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-4">所有字段已显示</p>
            ) : (
              hiddenFields.map(field => (
                <div
                  key={field.id}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer border border-gray-100"
                  onClick={() => {
                    updateConfig({ ...config, visibleIds: [...config.visibleIds, field.id] });
                    setOpen(false);
                  }}
                >
                  <Plus className="w-4 h-4 text-purple-600" />
                  <div className="flex-1">
                    <div className="text-sm font-medium">{field.label}</div>
                    {field.category && <div className="text-xs text-gray-400">{field.category}</div>}
                  </div>
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

/** ======== 恢复默认布局 ======== */

export function ResetLayoutButton({ pageId }: { pageId: string }) {
  const { isEditing, updateConfig, fieldPool, columnPool } = useLayoutEditor();
  if (!isEditing) return null;

  return (
    <Button
      size="sm"
      variant="ghost"
      className="h-8 gap-1.5 text-xs text-gray-500 hover:text-red-600"
      onClick={() => {
        if (!confirm('确定恢复默认布局吗？所有自定义修改将丢失。')) return;
        clearConfigFromStorage(pageId);
        const defaultIds = fieldPool.filter(f => f.defaultVisible !== false).map(f => f.id);
        const defaultCols = columnPool?.filter(c => c.defaultVisible !== false).map(c => c.id) || [];
        updateConfig({ visibleIds: defaultIds, visibleColumns: defaultCols });
      }}
    >
      <RotateCcw className="w-3.5 h-3.5" />
      恢复默认
    </Button>
  );
}

/** ======== 完整的编辑工具栏（字段+表格列+恢复默认） ======== */

export function FullEditToolbar({ pageId }: { pageId: string }) {
  const { isEditing, columnPool } = useLayoutEditor();
  if (!isEditing) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 p-3 bg-purple-50 border border-purple-200 rounded-lg">
      <Settings className="w-4 h-4 text-purple-600 shrink-0" />
      <span className="text-sm font-medium text-purple-800 flex-1">
        自定义布局模式
      </span>
      <AddFieldDialog />
      {columnPool && columnPool.length > 0 && <TableColumnManager />}
      <ResetLayoutButton pageId={pageId} />
    </div>
  );
}
