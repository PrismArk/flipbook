/**
 * @generated-by AI: edenxpzhang
 * @generated-date 2026-04-27
 */
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Button,
  Input,
  Segmented,
  Space,
  Spin,
  Tooltip,
  message,
} from 'antd';
import {
  ArrowLeftOutlined,
  DesktopOutlined,
  MobileOutlined,
  SaveOutlined,
  TabletOutlined,
} from '@ant-design/icons';
import GrapesEditor, {
  type DeviceName,
  type GrapesEditorHandle,
} from '../components/GrapesEditor';
import { apiGetPage, apiUpdatePage, type PageDetail } from '../api';

export default function Editor() {
  const { id } = useParams<{ id: string }>();
  const pageId = Number(id);
  const navigate = useNavigate();
  const editorRef = useRef<GrapesEditorHandle>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [page, setPage] = useState<PageDetail | null>(null);
  const [title, setTitle] = useState('');
  const [device, setDevice] = useState<DeviceName>('Desktop');

  useEffect(() => {
    if (!Number.isFinite(pageId) || pageId <= 0) {
      message.error('页面 ID 不合法');
      navigate('/', { replace: true });
      return;
    }
    apiGetPage(pageId)
      .then((resp) => {
        setPage(resp.data);
        setTitle(resp.data.title);
      })
      .catch((e: any) => {
        message.error(e.message || '加载页面失败');
        navigate('/', { replace: true });
      })
      .finally(() => setLoading(false));
  }, [pageId, navigate]);

  const handleDeviceChange = (d: DeviceName) => {
    setDevice(d);
    editorRef.current?.setDevice(d);
  };

  const handleSave = async () => {
    if (!editorRef.current) return;
    setSaving(true);
    try {
      await apiUpdatePage(pageId, {
        title: title.trim() || '未命名页面',
        html: editorRef.current.getHTML(),
        css: editorRef.current.getCSS(),
        gjsData: editorRef.current.getProjectData(),
      });
      message.success('已保存');
    } catch (e: any) {
      message.error(e.message || '保存失败');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !page) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Spin size="large" tip="加载中..." />
      </div>
    );
  }

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: '#f5f5f5' }}>
      {/* 顶栏 */}
      <div
        style={{
          height: 56,
          background: '#fff',
          borderBottom: '1px solid #e8e8e8',
          display: 'flex',
          alignItems: 'center',
          padding: '0 16px',
          gap: 12,
          flexShrink: 0,
        }}
      >
        <Link to="/">
          <Button icon={<ArrowLeftOutlined />} type="text">返回</Button>
        </Link>

        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="未命名页面"
          bordered={false}
          style={{ fontSize: 16, fontWeight: 500, maxWidth: 320 }}
        />

        <div style={{ flex: 1 }} />

        <Segmented
          value={device}
          onChange={(v) => handleDeviceChange(v as DeviceName)}
          options={[
            { label: '桌面', value: 'Desktop', icon: <DesktopOutlined /> },
            { label: '平板', value: 'Tablet', icon: <TabletOutlined /> },
            { label: '手机', value: 'Mobile portrait', icon: <MobileOutlined /> },
          ]}
        />

        <Space>
          <Tooltip title="预览/导出将在阶段四接入">
            <Button disabled>预览</Button>
          </Tooltip>
          <Tooltip title="预览/导出将在阶段四接入">
            <Button disabled>导出</Button>
          </Tooltip>
          <Button type="primary" icon={<SaveOutlined />} loading={saving} onClick={handleSave}>
            保存
          </Button>
        </Space>
      </div>

      {/* GrapesJS 画布 */}
      <div style={{ flex: 1, minHeight: 0 }}>
        <GrapesEditor
          ref={editorRef}
          initialHtml={page.html}
          initialCss={page.css}
          initialProjectData={page.gjsData}
          height="100%"
        />
      </div>
    </div>
  );
}
