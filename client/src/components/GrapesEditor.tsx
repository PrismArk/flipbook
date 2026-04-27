/**
 * @generated-by AI: edenxpzhang
 * @generated-date 2026-04-27
 *
 * GrapesJS React 封装组件。
 * - 通过 props 传入初始 html / css 或完整工程数据（projectData），优先使用 projectData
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
  /** 初始 CSS */
  initialCss?: string;
  /** 完整 GrapesJS 工程数据（JSON 字符串），存在时优先用它 */
  initialProjectData?: string | null;
  /** 编辑器就绪回调 */
  onReady?: (editor: Editor) => void;
  /** 高度，默认 100% */
  height?: number | string;
}

const GrapesEditor = forwardRef<GrapesEditorHandle, GrapesEditorProps>(function GrapesEditor(
  { initialHtml = '', initialCss = '', initialProjectData = null, onReady, height = '100%' },
  ref,
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const editorRef = useRef<Editor | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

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
        // 允许画布内使用外部样式（我们内联 style 就够了）
        styles: [],
        scripts: [],
      },
    });

    // 注册自定义区块库
    registerAllBlocks(editor);

    // 初始化内容：优先用完整工程数据恢复（二次编辑），否则用 html/css
    if (initialProjectData) {
      try {
        const data = JSON.parse(initialProjectData);
        editor.loadProjectData(data);
      } catch (e) {
        console.warn('[GrapesEditor] initialProjectData 解析失败，降级用 html/css', e);
        editor.setComponents(initialHtml || '');
        editor.setStyle(initialCss || '');
      }
    } else {
      editor.setComponents(initialHtml || '');
      editor.setStyle(initialCss || '');
    }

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
      getCSS: () => editorRef.current?.getCss() ?? '',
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
