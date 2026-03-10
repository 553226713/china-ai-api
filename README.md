# China AI API 🇨🇳

Unified API wrapper for Chinese AI services. One interface, multiple providers.

## Supported Providers

| Provider | Model | Status |
|----------|-------|--------|
| DeepSeek | deepseek-chat, deepseek-coder | ✅ |
| Kimi (Moonshot) | kimi-chat | ✅ |
| ZhipuAI (智谱) | glm-4, glm-4-flash | ✅ |
| Baidu Wenxin (文心) | ernie-bot | ✅ |
| Alibaba Tongyi (通义) | qwen-turbo | ✅ |

## Installation

```bash
npm install china-ai-api
```

## Quick Start

```typescript
import { ChinaAI } from 'china-ai-api';

const client = new ChinaAI({
  provider: 'deepseek',
  apiKey: process.env.DEEPSEEK_API_KEY
});

// Use DeepSeek
const deepseekResponse = await client.chat({
  model: 'deepseek-chat',
  messages: [{ role: 'user', content: 'Hello!' }]
});

// Switch to Kimi
const kimiClient = new ChinaAI({
  provider: 'kimi',
  apiKey: process.env.KIMI_API_KEY
});

const kimiResponse = await kimiClient.chat({
  model: 'kimi-chat',
  messages: [{ role: 'user', content: 'Hello!' }]
});
```

## Streaming Support

```typescript
const stream = await client.chatStream({
  model: 'deepseek-chat',
  messages: [{ role: 'user', content: 'Tell me a story' }]
});

for await (const chunk of stream) {
  process.stdout.write(chunk.choices[0]?.delta?.content || '');
}
```

## Environment Variables

```bash
# DeepSeek
DEEPSEEK_API_KEY=sk-...

# Kimi (Moonshot)
KIMI_API_KEY=sk-...

# ZhipuAI
ZHIPU_API_KEY=...

# Baidu Wenxin
BAIDU_API_KEY=...
BAIDU_SECRET_KEY=...

# Alibaba Tongyi
DASHSCOPE_API_KEY=...
```

## License

MIT
