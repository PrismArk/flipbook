/**
 * @generated-by AI: edenxpzhang
 * @generated-date 2026-04-27
 *
 * GrapesJS React 封装组件。
 * - 通过 props 传入初始 html / css；原始 CSS 会完整注入 Canvas iframe 的 <head>，
 *   避免 GrapesJS CSS Parser 吞掉 @keyframes / @media / :root / @font-face 等规则
 * - 用户在 Styles Manager 新增 / 覆盖的样式由 editor.getCss() 额外返回，保存时叠加在原始 CSS 之后
 * - 通过 ref 暴露 getHTML / getCSS / getProjectData / setDevice 供父组件保存、切设备
 * - 自动注册自定义区块库
 */
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react';
import type { Editor } from 'grapesjs';
import grapesjs from 'grapesjs';
import 'grapesjs/dist/css/grapes.min.css';
import { registerAllBlocks } from '../blocks';

export type DeviceName = 'Desktop' | 'Tablet' | 'Mobile portrait';

export interface GrapesEditorHandle {
  getHTML: () => string;
  getCSS: () => string;
  getProjectData: () => string;
  setDevice: (d: DeviceName) => void;
  getEditor: () => Editor | null;
}

export interface GrapesEditorProps {
  /** 初始 HTML（来自 AI 生成或数据库） */
  initialHtml?: string;
  /** 初始 CSS（原样注入 iframe <head>，保证 @media/@keyframes/:root 等不丢） */
  initialCss?: string;
  /** 完整 GrapesJS 工程数据（保留入参以兼容，当前方案1下不再使用它恢复样式） */
  initialProjectData?: string | null;
  /** 编辑器就绪回调 */
  onReady?: (editor: Editor) => void;
  /** 高度，默认 100% */
  height?: number | string;
}

/** 注入到 Canvas iframe <head> 的原始 CSS 所用 <style> 标签 ID */
const BASE_STYLE_ID = 'flipbook-base-style';

/** 尝试拿到 Canvas iframe 的 document，失败返回 null（初始化初期会拿不到） */
function getCanvasDoc(editor: Editor): Document | null {
  try {
    // 1) 官方 API
    const viaApi = editor.Canvas?.getDocument?.();
    if (viaApi && viaApi.head && viaApi.body) return viaApi as Document;
    // 2) 兜底：直接拿 iframe element
    const frameEl: HTMLIFrameElement | undefined = editor.Canvas?.getFrameEl?.();
    const doc = frameEl?.contentDocument;
    if (doc && doc.head && doc.body) return doc;
  } catch {
    /* ignore */
  }
  return null;
}

/**
 * 把原始 CSS 注入 / 更新到 Canvas iframe 的 <head>（复用同一个 <style> 标签，避免重复叠加）。
 * 返回是否成功。
 */
function injectBaseCss(editor: Editor, css: string): boolean {
  const doc = getCanvasDoc(editor);
  if (!doc) return false;
  try {
    let styleEl = doc.getElementById(BASE_STYLE_ID) as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = doc.createElement('style');
      styleEl.id = BASE_STYLE_ID;
      // 插到 head 最前面，保证后续 GrapesJS 自己管理的 <style> 能覆盖
      doc.head.insertBefore(styleEl, doc.head.firstChild);
    }
    styleEl.textContent = css || '';
    // DEBUG
    console.log('[GrapesEditor] base CSS injected, length =', (css || '').length);
    return true;
  } catch (e) {
    console.warn('[GrapesEditor] 注入 base CSS 失败', e);
    return false;
  }
}

const GrapesEditor = forwardRef<GrapesEditorHandle, GrapesEditorProps>(function GrapesEditor(
  { initialHtml = '', initialCss = '', initialProjectData: _initialProjectData = null, onReady, height = '100%' },
  ref,
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const editorRef = useRef<Editor | null>(null);
  /** 记录初始原始 CSS；getCSS 时与 editor.getCss() 合并输出 */
  const baseCssRef = useRef<string>('');

  useEffect(() => {
    if (!containerRef.current) return;

    baseCssRef.current = initialCss || '';

    const editor = grapesjs.init({
      container: containerRef.current,
      height: typeof height === 'number' ? `${height}px` : height,
      width: 'auto',
      fromElement: false,
      storageManager: false, // 我们自己走后端持久化
      // 资源/图片上传关掉（PLAN 第 4 节确认不做）
      assetManager: { upload: false, uploadName: 'files' },
      // 响应式设备
      deviceManager: {
        devices: [
          { id: 'desktop', name: 'Desktop', width: '' },
          { id: 'tablet', name: 'Tablet', width: '768px', widthMedia: '992px' },
          { id: 'mobile', name: 'Mobile portrait', width: '375px', widthMedia: '575px' },
        ],
      },
      // 区块面板容器：交给默认左栏
      blockManager: {
        appendTo: undefined,
      },
      canvas: {
        styles: [],
        scripts: [],
      },
    });

    // 注册自定义区块库
    registerAllBlocks(editor);

    // 只灌入 HTML；CSS 走 iframe <head> 注入，保证完整保留 @media / @keyframes / :root / @font-face
    editor.setComponents(initialHtml || '');
    // 不再调用 editor.setStyle(initialCss)，因为 GrapesJS CSS Parser 会丢弃复杂规则

    /**
     * 多时机 + 轮询注入，确保 iframe 无论何时 ready 都能成功注入 base CSS：
     *  1) 监听 editor 的 `load` 和 `canvas:frame:load`（不同版本事件名不同，都挂上）
     *  2) 轮询 requestAnimationFrame 直到注入成功或超时
     */
    const events = ['load', 'canvas:load', 'canvas:frame:load'];
    const tryInject = () => injectBaseCss(editor, baseCssRef.current);
    events.forEach((evt) => editor.on(evt, tryInject));

    let tries = 0;
    const maxTries = 60; // 约 1s（60 * 16ms）
    const poll = () => {
      if (!editorRef.current) return; // 已卸载
      if (tryInject()) return;
      if (++tries < maxTries) {
        setTimeout(poll, 16);
      } else {
        console.warn('[GrapesEditor] base CSS 注入轮询超时，iframe 可能未就绪');
      }
    };
    setTimeout(poll, 0);

    editorRef.current = editor;
    onReady?.(editor);

    return () => {
      editor.destroy();
      editorRef.current = null;
    };
    // 初始化只做一次；后续如果需要重置页面可由父组件 remount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      getHTML: () => editorRef.current?.getHtml() ?? '',
      getCSS: () => {
        // 原始 CSS 在前，GrapesJS Styles Manager 的增量覆盖在后（就近覆盖原则）
        const base = baseCssRef.current || '';
        const extra = editorRef.current?.getCss() ?? '';
        if (!base) return extra;
        if (!extra) return base;
        return `${base}\n\n/* ===== user edits ===== */\n${extra}`;
      },
      getProjectData: () => {
        const data = editorRef.current?.getProjectData();
        return data ? JSON.stringify(data) : '';
      },
      setDevice: (d: DeviceName) => {
        editorRef.current?.setDevice(d);
      },
      getEditor: () => editorRef.current,
    }),
    [],
  );

  return (
    <div
      ref={containerRef}
      style={{ width: '100%', height, overflow: 'hidden', background: '#fff' }}
    />
  );
});

export default GrapesEditor;
