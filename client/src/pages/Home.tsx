/**
 * @generated-by AI: edenxpzhang
 * @generated-date 2026-04-27
 */
import { useEffect, useState } from 'react';
import { Alert, Button, Card, Input, Space, Tag, Typography, message } from 'antd';
import { apiGenerate, apiHealth, type GenerateResp } from '../api';
import HtmlPreview from '../components/HtmlPreview';

const { Title, Paragraph, Text } = Typography;
const { TextArea } = Input;

interface GenErrorInfo {
  code: string;
  message: string;
  retryAfterSec?: number;
}

export default function Home() {
  const [healthy, setHealthy] = useState<boolean | null>(null);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GenerateResp | null>(null);
  const [errInfo, setErrInfo] = useState<GenErrorInfo | null>(null);

  useEffect(() => {
    apiHealth()
      .then(() => setHealthy(true))
      .catch(() => setHealthy(false));
  }, []);

  const onGenerate = async () => {
    const text = prompt.trim();
    if (!text) return;
    setLoading(true);
    setErrInfo(null);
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
            <Text type="secondary">
              阶段三将支持拖拽编辑 · {result.html.length + result.css.length} 字符
            </Text>
          }
        >
          <HtmlPreview html={result.html} css={result.css} />
        </Card>
      )}

      <Card title="最近页面" style={{ marginTop: 24 }}>
        <Paragraph type="secondary">（阶段三接入页面列表）</Paragraph>
      </Card>
    </div>
  );
}
