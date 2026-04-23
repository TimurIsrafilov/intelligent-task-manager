import { useMemo, useState, useRef, useEffect, useCallback, useLayoutEffect } from 'react';
import { clsx } from 'clsx';
import { ZoomIn, ZoomOut, Maximize2, Map as MapIcon } from 'lucide-react';
import type { Task } from '../../types';
import { useLang } from '../../contexts/LanguageContext';

interface HierarchyViewProps {
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  fullHeight?: boolean;
}

interface LayoutNode {
  task: Task;
  children: LayoutNode[];
  x: number;
  y: number;
}

const NODE_W = 220;
const NODE_H = 82;
const COL_W = 300;
const ROW_H = 110;
const PAD = 40;
const MINI_W = 160;
const MINI_H = 100;

const PRIORITY_BORDER: Record<Task['priority'], string> = {
  HIGH: 'border-l-red-500',
  MEDIUM: 'border-l-yellow-400',
  LOW: 'border-l-green-500',
};

const STATUS_DOT: Record<Task['status'], string> = {
  PENDING: 'bg-gray-300 dark:bg-gray-500',
  IN_PROGRESS: 'bg-blue-500',
  DONE: 'bg-emerald-500',
};

const PRIORITY_MINI: Record<Task['priority'], string> = {
  HIGH: '#ef4444',
  MEDIUM: '#eab308',
  LOW: '#22c55e',
};

const STATUS_LABEL: Record<Task['status'], string> = {
  PENDING: 'Ожидает',
  IN_PROGRESS: 'В работе',
  DONE: 'Готово',
};

function buildLayout(tasks: Task[]): { nodes: LayoutNode[]; width: number; height: number } {
  const idSet = new Set(tasks.map((t) => t.id));
  const nodeMap = new Map<string, LayoutNode>();

  tasks.forEach((task) => {
    nodeMap.set(task.id, { task, children: [], x: 0, y: 0 });
  });

  const roots: LayoutNode[] = [];
  tasks.forEach((task) => {
    const node = nodeMap.get(task.id)!;
    if (task.parentId && idSet.has(task.parentId)) {
      nodeMap.get(task.parentId)!.children.push(node);
    } else {
      roots.push(node);
    }
  });

  let leafIdx = 0;
  function assign(node: LayoutNode, depth: number) {
    node.x = PAD + depth * COL_W;
    if (node.children.length === 0) {
      node.y = PAD + leafIdx * ROW_H;
      leafIdx++;
    } else {
      node.children.forEach((child) => assign(child, depth + 1));
      node.y = (node.children[0].y + node.children[node.children.length - 1].y) / 2;
    }
  }

  roots.forEach((root) => assign(root, 0));
  const allNodes = Array.from(nodeMap.values());
  const maxX = allNodes.reduce((m, n) => Math.max(m, n.x), 0) + NODE_W + PAD;
  const maxY = allNodes.reduce((m, n) => Math.max(m, n.y), 0) + NODE_H + PAD;

  return { nodes: allNodes, width: Math.max(maxX, 600), height: Math.max(maxY, 300) };
}

function fmtDate(dateStr: string | null): string {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function isOverdueNode(dueDate: string | null, status: Task['status']): boolean {
  if (!dueDate || status === 'DONE') return false;
  return new Date(dueDate) < new Date();
}

export function HierarchyView({ tasks, onTaskClick, fullHeight = false }: HierarchyViewProps) {
  const { t } = useLang();
  const { nodes, width, height } = useMemo(() => buildLayout(tasks), [tasks]);
  const nodeMap = useMemo(() => new Map(nodes.map((n) => [n.task.id, n])), [nodes]);

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: PAD, y: PAD });
  const [showMinimap, setShowMinimap] = useState(true);
  const [isDragging, setIsDragging] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const panOriginRef = useRef<{ mx: number; my: number; px: number; py: number } | null>(null);

  // Fill remaining viewport height when fullHeight mode
  useLayoutEffect(() => {
    if (!fullHeight || !containerRef.current) return;
    const update = () => {
      const el = containerRef.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top;
      el.style.height = `${Math.max(360, window.innerHeight - top - 12)}px`;
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [fullHeight, nodes]); // re-measure when nodes change (controls bar may shift)

  // Wheel zoom centred on cursor
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const handler = (e: WheelEvent) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.1 : 0.9;
      const rect = el.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      setZoom((z) => {
        const next = Math.max(0.25, Math.min(3, z * factor));
        const scale = next / z;
        setPan((p) => ({ x: mx - scale * (mx - p.x), y: my - scale * (my - p.y) }));
        return next;
      });
    };
    el.addEventListener('wheel', handler, { passive: false });
    return () => el.removeEventListener('wheel', handler);
  }, []);

  const onMouseDown = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if ((e.target as HTMLElement).closest('[data-node="true"]')) return;
      panOriginRef.current = { mx: e.clientX, my: e.clientY, px: pan.x, py: pan.y };
      setIsDragging(true);
    },
    [pan],
  );

  const onMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!panOriginRef.current) return;
    const { mx, my, px, py } = panOriginRef.current;
    setPan({ x: px + e.clientX - mx, y: py + e.clientY - my });
  }, []);

  const onMouseUp = useCallback(() => {
    panOriginRef.current = null;
    setIsDragging(false);
  }, []);

  const resetView = () => { setZoom(1); setPan({ x: PAD, y: PAD }); };

  const hasConnections = tasks.some((task) => task.parentId && nodeMap.has(task.parentId));

  // Minimap scale
  const ms = Math.min(MINI_W / width, MINI_H / height) * 0.9;

  if (tasks.length === 0) {
    return (
      <div className="card p-12 text-center">
        <p className="text-gray-500 dark:text-gray-400 text-sm">{t.noTasksFound}</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {!hasConnections && (
        <div className="card p-3 text-sm text-center text-gray-500 dark:text-gray-400">
          {t.noHierarchyConnections}
        </div>
      )}

      {/* Controls */}
      <div className="flex items-center gap-2 flex-wrap bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 px-3 py-2">
        <div className="flex items-center rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
          <button
            className="px-2.5 py-1.5 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            onClick={() => setZoom((z) => Math.min(3, +(z * 1.2).toFixed(2)))}
            title={t.zoomIn}
          >
            <ZoomIn size={14} />
          </button>
          <span className="px-2.5 py-1.5 text-xs bg-gray-50 dark:bg-gray-850 text-gray-600 dark:text-gray-400 min-w-[48px] text-center border-x border-gray-200 dark:border-gray-700">
            {Math.round(zoom * 100)}%
          </span>
          <button
            className="px-2.5 py-1.5 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            onClick={() => setZoom((z) => Math.max(0.25, +(z / 1.2).toFixed(2)))}
            title={t.zoomOut}
          >
            <ZoomOut size={14} />
          </button>
        </div>

        <button
          className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          onClick={resetView}
          title={t.resetView}
        >
          <Maximize2 size={13} />
          {t.resetView}
        </button>

        <button
          className={clsx(
            'flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-lg border transition-colors',
            showMinimap
              ? 'bg-blue-600 text-white border-blue-600'
              : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700',
          )}
          onClick={() => setShowMinimap((v) => !v)}
        >
          <MapIcon size={13} />
          {t.minimap}
        </button>

        <span className="text-xs text-gray-400 dark:text-gray-500 hidden sm:inline">
          {t.scrollDragHint}
        </span>
      </div>

      {/* Canvas */}
      <div
        ref={containerRef}
        className="relative overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50/80 dark:bg-gray-900/60 select-none"
        style={{
          minHeight: 360,
          maxHeight: fullHeight ? 'none' : 'calc(100vh - 340px)',
          cursor: isDragging ? 'grabbing' : 'grab',
        }}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
      >
        {/* Dot-grid background */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 0 }}>
          <defs>
            <pattern id="dot-grid" width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r="1" className="fill-gray-200 dark:fill-gray-800" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#dot-grid)" />
        </svg>

        {/* Transformed inner canvas */}
        <div
          className="absolute origin-top-left"
          style={{ transform: `translate(${pan.x}px,${pan.y}px) scale(${zoom})` }}
        >
          <div className="relative" style={{ width, height }}>
            {/* Edges */}
            <svg
              className="absolute inset-0 pointer-events-none overflow-visible"
              width={width}
              height={height}
            >
              <defs>
                <marker id="arrow" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" className="fill-blue-400 dark:fill-blue-500" />
                </marker>
              </defs>
              {nodes.map((node) => {
                if (!node.task.parentId) return null;
                const parent = nodeMap.get(node.task.parentId);
                if (!parent) return null;
                const x1 = parent.x + NODE_W;
                const y1 = parent.y + NODE_H / 2;
                const x2 = node.x;
                const y2 = node.y + NODE_H / 2;
                const cx = (x1 + x2) / 2;
                return (
                  <path
                    key={`edge-${node.task.id}`}
                    d={`M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`}
                    fill="none"
                    className="stroke-blue-300 dark:stroke-blue-600"
                    strokeWidth={2}
                    markerEnd="url(#arrow)"
                  />
                );
              })}
            </svg>

            {/* Nodes */}
            {nodes.map((node) => {
              const tk = node.task;
              const overdue = isOverdueNode(tk.dueDate, tk.status);
              return (
                <div
                  key={tk.id}
                  data-node="true"
                  className={clsx(
                    'absolute card p-3 cursor-pointer select-none',
                    'hover:shadow-xl transition-all border-l-4',
                    PRIORITY_BORDER[tk.priority],
                    overdue && 'ring-1 ring-red-300 dark:ring-red-700',
                  )}
                  style={{ left: node.x, top: node.y, width: NODE_W, height: NODE_H }}
                  onClick={() => onTaskClick(tk)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && onTaskClick(tk)}
                  onMouseDown={(e) => e.stopPropagation()}
                >
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate leading-tight mb-1.5">
                    {tk.title}
                  </p>
                  <div className="flex items-center gap-1.5">
                    <span className={clsx('w-2 h-2 rounded-full shrink-0', STATUS_DOT[tk.status])} />
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {STATUS_LABEL[tk.status]}
                    </span>
                    {tk.dueDate && (
                      <>
                        <span className="text-gray-300 dark:text-gray-600">·</span>
                        <span
                          className={clsx(
                            'text-xs',
                            overdue
                              ? 'text-red-500 dark:text-red-400 font-medium'
                              : 'text-gray-400 dark:text-gray-500',
                          )}
                        >
                          {fmtDate(tk.dueDate)}
                        </span>
                      </>
                    )}
                  </div>
                  {tk.category && (
                    <span className="mt-1 inline-block text-[10px] bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 rounded px-1.5 py-0.5">
                      {tk.category}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Minimap */}
        {showMinimap && (
          <div
            className="absolute bottom-3 right-3 z-20 bg-white/90 dark:bg-gray-900/90 rounded-lg border border-gray-200 dark:border-gray-700 shadow-md overflow-hidden backdrop-blur-sm"
            style={{ width: MINI_W, height: MINI_H }}
          >
            {/* Mini edges */}
            <svg className="absolute inset-0 pointer-events-none" width={MINI_W} height={MINI_H}>
              {nodes.map((node) => {
                if (!node.task.parentId) return null;
                const parent = nodeMap.get(node.task.parentId);
                if (!parent) return null;
                const x1 = (parent.x + NODE_W) * ms;
                const y1 = (parent.y + NODE_H / 2) * ms;
                const x2 = node.x * ms;
                const y2 = (node.y + NODE_H / 2) * ms;
                const cx = (x1 + x2) / 2;
                return (
                  <path
                    key={`me-${node.task.id}`}
                    d={`M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`}
                    fill="none"
                    stroke="#93c5fd"
                    strokeWidth={1}
                  />
                );
              })}
            </svg>

            {/* Mini nodes */}
            {nodes.map((node) => (
              <div
                key={`mn-${node.task.id}`}
                className="absolute rounded-sm opacity-80"
                style={{
                  left: node.x * ms,
                  top: node.y * ms,
                  width: Math.max(NODE_W * ms, 4),
                  height: Math.max(NODE_H * ms, 4),
                  backgroundColor: PRIORITY_MINI[node.task.priority],
                }}
              />
            ))}

            {/* Viewport indicator */}
            {containerRef.current && (() => {
              const el = containerRef.current;
              const vx = -pan.x / zoom;
              const vy = -pan.y / zoom;
              const vw = el.clientWidth / zoom;
              const vh = el.clientHeight / zoom;
              return (
                <div
                  className="absolute border-2 border-blue-500 rounded pointer-events-none"
                  style={{
                    left: Math.max(0, vx * ms),
                    top: Math.max(0, vy * ms),
                    width: Math.min(MINI_W, vw * ms),
                    height: Math.min(MINI_H, vh * ms),
                  }}
                />
              );
            })()}
          </div>
        )}
      </div>
    </div>
  );
}
