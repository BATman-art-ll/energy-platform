import { Zap, User, ChevronDown, FileText, Edit3, Save, X, RotateCcw, Plus, Trash2 } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { useLogicNote, saveCustomNotes, clearCustomNotes, useAllLogicNotes, type LogicNote } from '@/data/logicNotes';
import { GlobalLayoutEditButton } from '@/components/PageLayoutEditor';

export default function TopNav() {
  const location = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const logicNote = useLogicNote();
  const allNotes = useAllLogicNotes();

  // 编辑状态
  const [isEditing, setIsEditing] = useState(false);
  const [editingNote, setEditingNote] = useState<LogicNote | null>(null);

  // 当面板打开时，初始化编辑内容
  useEffect(() => {
    if (sheetOpen && logicNote) {
      setEditingNote(JSON.parse(JSON.stringify(logicNote)));
      setIsEditing(false);
    }
  }, [sheetOpen, logicNote]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSave = () => {
    if (!editingNote) return;
    const path = location.pathname;
    const updated = { ...allNotes, [path]: editingNote };
    saveCustomNotes(updated);
    setIsEditing(false);
  };

  const handleReset = () => {
    if (!confirm('确定要恢复默认内容吗？所有自定义修改将丢失。')) return;
    clearCustomNotes();
    setIsEditing(false);
    if (logicNote) setEditingNote(JSON.parse(JSON.stringify(logicNote)));
  };

  const updateSectionHeading = (idx: number, value: string) => {
    if (!editingNote) return;
    const sections = [...editingNote.sections];
    sections[idx] = { ...sections[idx], heading: value };
    setEditingNote({ ...editingNote, sections });
  };

  const updateItem = (sIdx: number, iIdx: number, value: string) => {
    if (!editingNote) return;
    const sections = [...editingNote.sections];
    const items = [...sections[sIdx].items];
    items[iIdx] = value;
    sections[sIdx] = { ...sections[sIdx], items };
    setEditingNote({ ...editingNote, sections });
  };

  const addItem = (sIdx: number) => {
    if (!editingNote) return;
    const sections = [...editingNote.sections];
    sections[sIdx] = { ...sections[sIdx], items: [...sections[sIdx].items, ''] };
    setEditingNote({ ...editingNote, sections });
  };

  const removeItem = (sIdx: number, iIdx: number) => {
    if (!editingNote) return;
    const sections = [...editingNote.sections];
    const items = sections[sIdx].items.filter((_, i) => i !== iIdx);
    sections[sIdx] = { ...sections[sIdx], items };
    setEditingNote({ ...editingNote, sections });
  };

  const addSection = () => {
    if (!editingNote) return;
    setEditingNote({
      ...editingNote,
      sections: [...editingNote.sections, { heading: '新分组', items: [''] }],
    });
  };

  const removeSection = (sIdx: number) => {
    if (!editingNote) return;
    const sections = editingNote.sections.filter((_, i) => i !== sIdx);
    setEditingNote({ ...editingNote, sections });
  };

  const updateTitle = (value: string) => {
    if (!editingNote) return;
    setEditingNote({ ...editingNote, title: value });
  };

  if (!logicNote) {
    return (
      <header className="fixed top-0 left-0 right-0 h-14 bg-white border-b border-gray-200 z-50 flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-lg font-semibold text-gray-900">能耗研发决策支持平台</h1>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500">研发工程师</span>
          <div className="relative" ref={dropdownRef}>
            <button onClick={() => setDropdownOpen(!dropdownOpen)} className="flex items-center gap-1 text-sm text-gray-700 hover:text-gray-900">
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center"><User className="w-4 h-4 text-gray-600" /></div>
              <ChevronDown className="w-3 h-3" />
            </button>
            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-40 bg-white rounded-lg shadow-lg border border-gray-200 py-1">
                <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">个人设置</button>
                <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">退出登录</button>
              </div>
            )}
          </div>
        </div>
      </header>
    );
  }

  return (
    <>
      <header className="fixed top-0 left-0 right-0 h-14 bg-white border-b border-gray-200 z-50 flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-lg font-semibold text-gray-900">能耗研发决策支持平台</h1>
        </div>
        <div className="flex items-center gap-3">
          {/* 自定义布局 + 逻辑说明 */}
          <GlobalLayoutEditButton />

          {/* 逻辑说明按钮 */}
          <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
            <SheetTrigger asChild>
              <Button
                size="sm"
                variant={sheetOpen ? 'default' : 'outline'}
                className={`h-8 gap-1.5 text-xs ${
                  sheetOpen
                    ? 'bg-amber-500 hover:bg-amber-600 border-amber-500'
                    : 'border-amber-300 text-amber-700 hover:bg-amber-50'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                逻辑说明
              </Button>
            </SheetTrigger>
            <SheetContent className="w-[480px] sm:max-w-[480px] overflow-y-auto">
              <SheetHeader className="pb-3 border-b">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-amber-500" />
                    {isEditing ? (
                      <input
                        value={editingNote?.title || ''}
                        onChange={(e) => updateTitle(e.target.value)}
                        className="text-base font-semibold border border-gray-300 rounded px-2 py-1 w-64 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    ) : (
                      <SheetTitle className="text-base">{logicNote.title}</SheetTitle>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    {isEditing ? (
                      <>
                        <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={handleSave}>
                          <Save className="w-3 h-3" />保存
                        </Button>
                        <Button size="sm" variant="ghost" className="h-7 text-xs gap-1" onClick={handleReset}>
                          <RotateCcw className="w-3 h-3" />恢复默认
                        </Button>
                        <Button size="sm" variant="ghost" className="h-7 text-xs gap-1" onClick={() => setIsEditing(false)}>
                          <X className="w-3 h-3" />取消
                        </Button>
                      </>
                    ) : (
                      <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={() => setIsEditing(true)}>
                        <Edit3 className="w-3 h-3" />编辑
                      </Button>
                    )}
                  </div>
                </div>
              </SheetHeader>

              <div className="pt-4 space-y-5">
                {(isEditing ? editingNote : logicNote) && (isEditing ? editingNote : logicNote)!.sections.map((section, sIdx) => (
                  <div key={sIdx} className="space-y-2">
                    {isEditing ? (
                      <div className="flex items-center gap-2">
                        <input
                          value={section.heading}
                          onChange={(e) => updateSectionHeading(sIdx, e.target.value)}
                          className="text-sm font-semibold text-gray-900 border border-gray-300 rounded px-2 py-1 flex-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <Button size="sm" variant="ghost" className="h-6 w-6 p-0 text-red-400 hover:text-red-600" onClick={() => removeSection(sIdx)}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    ) : (
                      <h4 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                        {section.heading}
                      </h4>
                    )}
                    <ul className="space-y-1.5 pl-4">
                      {section.items.map((item, iIdx) => (
                        <li key={iIdx} className="text-xs text-gray-600 leading-relaxed relative">
                          {isEditing ? (
                            <div className="flex items-start gap-1.5">
                              <textarea
                                value={item}
                                onChange={(e) => updateItem(sIdx, iIdx, e.target.value)}
                                rows={2}
                                className="flex-1 text-xs border border-gray-300 rounded px-2 py-1.5 resize-y focus:outline-none focus:ring-2 focus:ring-blue-500 leading-relaxed"
                              />
                              <div className="flex flex-col gap-0.5 pt-0.5">
                                <Button size="sm" variant="ghost" className="h-5 w-5 p-0 text-red-400 hover:text-red-600" onClick={() => removeItem(sIdx, iIdx)}>
                                  <Trash2 className="w-3 h-3" />
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <span className="absolute left-0 top-1.5 w-1 h-1 bg-gray-300 rounded-full" />
                              <span className="pl-3">{item}</span>
                            </>
                          )}
                        </li>
                      ))}
                    </ul>
                    {isEditing && (
                      <Button size="sm" variant="ghost" className="h-6 text-xs gap-1 text-blue-600 hover:text-blue-700" onClick={() => addItem(sIdx)}>
                        <Plus className="w-3 h-3" />添加条目
                      </Button>
                    )}
                  </div>
                ))}

                {isEditing && (
                  <Button size="sm" variant="outline" className="h-8 text-xs gap-1 w-full" onClick={addSection}>
                    <Plus className="w-3.5 h-3.5" />添加新分组
                  </Button>
                )}

                <div className="pt-3 border-t">
                  <p className="text-xs text-gray-400">
                    提示：逻辑说明面板仅在演示和评审时使用，帮助研发团队理解页面交互逻辑。正式上线后此功能可关闭。
                  </p>
                </div>
              </div>
            </SheetContent>
          </Sheet>

          <span className="text-sm text-gray-500">研发工程师</span>
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-1 text-sm text-gray-700 hover:text-gray-900"
            >
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-gray-600" />
              </div>
              <ChevronDown className="w-3 h-3" />
            </button>
            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-40 bg-white rounded-lg shadow-lg border border-gray-200 py-1">
                <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">个人设置</button>
                <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">退出登录</button>
              </div>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
