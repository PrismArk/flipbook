/**
 * @generated-by AI: edenxpzhang
 * @generated-date 2026-04-27
 */
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Button,
  Card,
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
import { DeleteOutlined, DownloadOutlined, EditOutlined, EyeOutlined } from '@ant-design/icons';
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
              <Text type="secondary">
                错误码：{errInfo.code}
                {errInfo.retryAfterSec ? `，建议 ${errInfo.retryAfterSec}s 后重试` : ''}
              </Text>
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
