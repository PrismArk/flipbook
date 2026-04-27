/**
 * @generated-by AI: edenxpzhang
 * @generated-date 2026-04-27
 */
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Button,
  Card,
  Collapse,
  Empty,
  Input,
  List,
  Modal,
  Popconfirm,
  Space,
  Tag,
  Typography,
  message,
} from 'antd';
import { CopyOutlined, DeleteOutlined, DownloadOutlined, EditOutlined, EyeOutlined } from '@ant-design/icons';
import {
  apiCreatePage,
  apiDeletePage,
  apiExportPage,
  apiGenerate,
  apiHealth,
  apiListPages,
  getPreviewUrl,
  type GenerateResp,
  type PageSummary,
} from '../api';
import HtmlPreview from '../components/HtmlPreview';

const { Title, Paragraph, Text } = Typography;
const { TextArea } = Input;

interface GenErrorInfo {
  code: string;
  message: string;
  retryAfterSec?: number;
  /** 错误场景下从后端带回的调试信息（如 raw） */
  extra?: Record<string, any>;
}

export default function Home() {
  const navigate = useNavigate();
  const [healthy, setHealthy] = useState<boolean | null>(null);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GenerateResp | null>(null);
  const [errInfo, setErrInfo] = useState<GenErrorInfo | null>(null);

  const [pages, setPages] = useState<PageSummary[]>([]);
  const [listLoading, setListLoading] = useState(false);
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [saveTitle, setSaveTitle] = useState('');
  const [saving, setSaving] = useState(false);

  // 健康检查
  useEffect(() => {
    apiHealth()
      .then(() => setHealthy(true))
      .catch(() => setHealthy(false));
  }, []);

  // 拉取页面列表
  const loadPages = () => {
    setListLoading(true);
    apiListPages(50)
      .then((r) => setPages(r.list))
      .catch((e: any) => message.error(e.message || '获取列表失败'))
      .finally(() => setListLoading(false));
  };
  useEffect(() => {
    loadPages();
  }, []);

  const onGenerate = async () => {
    const text = prompt.trim();
    if (!text) return;
    setLoading(true);
    setErrInfo(null);
    setResult(null);
    try {
      const resp = await apiGenerate(text);
      setResult(resp);
      message.success(`生成成功${resp.usage ? `（用 ${resp.usage.total} tokens）` : ''}`);
    } catch (e: any) {
      setErrInfo({
        code: e.code || 'UNKNOWN',
        message: e.message || '生成失败',
        retryAfterSec: e.retryAfterSec,
        extra: e.extra,
      });
    } finally {
      setLoading(false);
    }
  };

  const onOpenSave = () => {
    // 默认用 prompt 的前 20 个字作为标题建议
    setSaveTitle(prompt.trim().slice(0, 30) || '未命名页面');
    setSaveModalOpen(true);
  };

  const onConfirmSave = async () => {
    if (!result) return;
    setSaving(true);
    try {
      const { id } = await apiCreatePage({
        title: saveTitle,
        prompt,
        html: result.html,
        css: result.css,
      });
      message.success('已保存，正在进入编辑器...');
      setSaveModalOpen(false);
      navigate(`/editor/${id}`);
    } catch (e: any) {
      message.error(e.message || '保存失败');
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async (id: number) => {
    try {
      await apiDeletePage(id);
      message.success('已删除');
      loadPages();
    } catch (e: any) {
      message.error(e.message || '删除失败');
    }
  };

  const errType: 'warning' | 'error' = errInfo && errInfo.code.includes('LIMIT') ? 'warning' : 'error';

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: 24 }}>
      <Space align="center" style={{ marginBottom: 16 }}>
        <Title level={2} style={{ margin: 0 }}>
          📖 FlipBook
        </Title>
        {healthy === true && <Tag color="green">后端已连通</Tag>}
        {healthy === false && <Tag color="red">后端未连通</Tag>}
        {healthy === null && <Tag>检测中...</Tag>}
      </Space>

      <Paragraph type="secondary">
        输入一段文字描述，AI 自动生成网页，再通过可视化编辑器拖拽调整。
      </Paragraph>

      <Card title="描述你想要的页面">
        <TextArea
          rows={6}
          value={prompt}
          maxLength={2000}
          showCount
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="例如：做一个科技风的产品落地页，顶部导航栏、中间大标题和按钮、下方三列产品卡片、底部有版权信息。"
          disabled={loading}
        />
        <div style={{ marginTop: 12, textAlign: 'right' }}>
          <Button
            type="primary"
            size="large"
            onClick={onGenerate}
            loading={loading}
            disabled={!prompt.trim()}
          >
            ✨ AI 生成
          </Button>
        </div>

        {errInfo && (
          <Alert
            style={{ marginTop: 16 }}
            type={errType}
            showIcon
            message={errInfo.message}
            description={
              <>
                <Text type="secondary">
                  错误码：{errInfo.code}
                  {errInfo.retryAfterSec ? `，建议 ${errInfo.retryAfterSec}s 后重试` : ''}
                </Text>
                {/* === AI Generated Code Start edenxpzhang=== */}
                {errInfo.extra?.raw && (
                  <div style={{ marginTop: 8 }}>
                    <DebugRawPanel
                      raw={String(errInfo.extra.raw)}
                      title="🐞 DeepSeek 原始返回（失败场景）"
                      defaultOpen
                    />
                  </div>
                )}
                {/* === AI Generated Code End edenxpzhang=== */}
              </>
            }
          />
        )}
      </Card>

      {result && (
        <Card
          title="预览"
          style={{ marginTop: 24 }}
          extra={
            <Space>
              <Text type="secondary">
                {result.html.length + result.css.length} 字符
              </Text>
              <Button type="primary" onClick={onOpenSave}>
                保存并进入编辑器 →
              </Button>
            </Space>
          }
        >
          <HtmlPreview html={result.html} css={result.css} />
        </Card>
      )}

      {/* === AI Generated Code Start edenxpzhang=== */}
      {result && (
        <Card
          title="🐞 调试日志"
          size="small"
          style={{ marginTop: 16 }}
          extra={
            <Space size={12} wrap>
              {result.model && <Tag color="blue">model: {result.model}</Tag>}
              {result.usage && (
                <Tag>
                  tokens: {result.usage.prompt}+{result.usage.completion}={result.usage.total}
                </Tag>
              )}
              {result.finishReason && (
                <Tag color={result.finishReason === 'stop' ? 'green' : 'red'}>
                  finish: {result.finishReason}
                </Tag>
              )}
              <Tag color={result.html ? 'green' : 'red'}>html: {result.html.length}</Tag>
              <Tag color={result.css ? 'green' : 'default'}>css: {result.css.length}</Tag>
            </Space>
          }
        >
          {result.finishReason === 'length' && (
            <Alert
              style={{ marginBottom: 8 }}
              type="error"
              showIcon
              message="⚠️ 响应被 max_tokens 截断（finish_reason = length）"
              description="模型输出在押到长度上限时被强制结束，这通常导致 HTML/CSS 不完整（比如 <style> 标签还没来得及输出）。建议：缩短 prompt，或让 AI 输出更简单的结构。"
            />
          )}
          <DebugRawPanel raw={result.raw || ''} title="DeepSeek 原始返回（点击展开）" />
          {result.html.length === 0 && (
            <Alert
              style={{ marginTop: 8 }}
              type="warning"
              showIcon
              message="⚠️ 解析后 HTML 为空"
              description="可能是模型返回没有 <body> 结构，或仅返回了解说文字。请对照上方原文检查。"
            />
          )}
        </Card>
      )}
      {/* === AI Generated Code End edenxpzhang=== */}

      <Card title={`最近页面（${pages.length}）`} style={{ marginTop: 24 }} loading={listLoading}>
        {pages.length === 0 ? (
          <Empty description="还没有页面，先在上方生成一个吧" />
        ) : (
          <List
            itemLayout="horizontal"
            dataSource={pages}
            renderItem={(p) => (
              <List.Item
                actions={[
                  <Button
                    key="edit"
                    type="link"
                    icon={<EditOutlined />}
                    onClick={() => navigate(`/editor/${p.id}`)}
                  >
                    编辑
                  </Button>,
                  <Button
                    key="preview"
                    type="link"
                    icon={<EyeOutlined />}
                    onClick={() => window.open(getPreviewUrl(p.id), '_blank', 'noopener,noreferrer')}
                  >
                    预览
                  </Button>,
                  <Button
                    key="export"
                    type="link"
                    icon={<DownloadOutlined />}
                    onClick={() => apiExportPage(p.id)}
                  >
                    导出
                  </Button>,
                  <Popconfirm
                    key="del"
                    title="确认删除？"
                    okText="删除"
                    okButtonProps={{ danger: true }}
                    cancelText="取消"
                    onConfirm={() => onDelete(p.id)}
                  >
                    <Button type="link" danger icon={<DeleteOutlined />}>
                      删除
                    </Button>
                  </Popconfirm>,
                ]}
              >
                <List.Item.Meta
                  title={p.title || '未命名页面'}
                  description={
                    <Text type="secondary" ellipsis style={{ maxWidth: 600 }}>
                      {p.prompt || '(无描述)'}  · 更新于 {p.updated_at}
                    </Text>
                  }
                />
              </List.Item>
            )}
          />
        )}
      </Card>

      {/* 保存对话框 */}
      <Modal
        title="保存页面"
        open={saveModalOpen}
        onCancel={() => setSaveModalOpen(false)}
        onOk={onConfirmSave}
        confirmLoading={saving}
        okText="保存并进入编辑器"
        cancelText="取消"
      >
        <Input
          value={saveTitle}
          onChange={(e) => setSaveTitle(e.target.value)}
          placeholder="页面标题"
          maxLength={100}
        />
      </Modal>
    </div>
  );
}

// === AI Generated Code Start edenxpzhang===
/**
 * 可折叠展示一段原始文本，带字符数统计 & 一键复制
 * —— 专给 "DeepSeek 原始返回" 这种可能很长的调试内容使用
 */
function DebugRawPanel({
  raw,
  title,
  defaultOpen = false,
}: {
  raw: string;
  title: string;
  defaultOpen?: boolean;
}) {
  const len = useMemo(() => raw?.length ?? 0, [raw]);
  const onCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(raw);
      message.success('已复制到剪贴板');
    } catch {
      message.error('复制失败，请手动选中');
    }
  };
  const onOpenInNewTab = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!raw) return;
    // 用 Blob URL 在新标签页打开纯文本，避免页内 pre 滚动框限制
    const blob = new Blob([raw], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank', 'noopener,noreferrer');
    // 延迟释放，新窗口打开后再回收
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  };
  return (
    <Collapse
      size="small"
      defaultActiveKey={defaultOpen ? ['raw'] : []}
      items={[
        {
          key: 'raw',
          label: (
            <Space>
              <span>{title}</span>
              <Tag>{len} 字符</Tag>
            </Space>
          ),
          extra: (
            <Space size={4} onClick={(e) => e.stopPropagation()}>
              <Button size="small" onClick={onOpenInNewTab} disabled={!raw}>
                新标签页查看
              </Button>
              <Button size="small" icon={<CopyOutlined />} onClick={onCopy} disabled={!raw}>
                复制
              </Button>
            </Space>
          ),
          children: raw ? (
            <pre
              style={{
                margin: 0,
                maxHeight: 600,
                overflow: 'auto',
                background: '#0d1117',
                color: '#e6edf3',
                padding: 12,
                borderRadius: 6,
                fontSize: 12,
                lineHeight: 1.55,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
              }}
            >
              {raw}
            </pre>
          ) : (
            <Empty description="（空）" image={Empty.PRESENTED_IMAGE_SIMPLE} />
          ),
        },
      ]}
    />
  );
}
// === AI Generated Code End edenxpzhang===
