/**
 * @generated-by AI: edenxpzhang
 * @generated-date 2026-04-27
 */
import { useEffect, useState } from 'react';
import { Button, Card, Input, Space, Tag, Typography, message } from 'antd';
import { apiHealth } from '../api';

const { Title, Paragraph } = Typography;
const { TextArea } = Input;

export default function Home() {
  const [healthy, setHealthy] = useState<boolean | null>(null);
  const [prompt, setPrompt] = useState('');

  useEffect(() => {
    apiHealth()
      .then(() => setHealthy(true))
      .catch(() => setHealthy(false));
  }, []);

  const onGenerate = () => {
    // 阶段二再实现
    message.info('AI 生成功能将在阶段二接入');
  };

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: 24 }}>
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
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="例如：做一个科技风的产品落地页，顶部导航栏、中间大标题和按钮、下方三列产品卡片、底部有版权信息。"
        />
        <div style={{ marginTop: 12, textAlign: 'right' }}>
          <Button type="primary" size="large" onClick={onGenerate} disabled={!prompt.trim()}>
            ✨ AI 生成
          </Button>
        </div>
      </Card>

      <Card title="最近页面" style={{ marginTop: 24 }}>
        <Paragraph type="secondary">（阶段三接入页面列表）</Paragraph>
      </Card>
    </div>
  );
}
