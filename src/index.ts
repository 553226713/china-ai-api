import axios, { AxiosInstance, AxiosResponse } from 'axios';

export type Provider = 'deepseek' | 'kimi' | 'zhipu' | 'wenxin' | 'tongyi';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ChatRequest {
  model: string;
  messages: ChatMessage[];
  temperature?: number;
  max_tokens?: number;
  stream?: boolean;
}

export interface ChatResponse {
  id: string;
  model: string;
  choices: Array<{
    index: number;
    message: ChatMessage;
    finish_reason: string;
  }>;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export interface StreamChunk {
  id: string;
  choices: Array<{
    index: number;
    delta: Partial<ChatMessage>;
    finish_reason?: string;
  }>;
}

export interface ChinaAIConfig {
  provider: Provider;
  apiKey: string;
  baseURL?: string;
  timeout?: number;
}

const PROVIDER_ENDPOINTS: Record<Provider, string> = {
  deepseek: 'https://api.deepseek.com/v1',
  kimi: 'https://api.moonshot.cn/v1',
  zhipu: 'https://open.bigmodel.cn/api/paas/v4',
  wenxin: 'https://aip.baidubce.com/rpc/2.0/ai_custom/v1',
  tongyi: 'https://dashscope.aliyuncs.com/api/v1',
};

export class ChinaAI {
  private client: AxiosInstance;
  private provider: Provider;
  private apiKey: string;

  constructor(config: ChinaAIConfig) {
    this.provider = config.provider;
    this.apiKey = config.apiKey;

    this.client = axios.create({
      baseURL: config.baseURL || PROVIDER_ENDPOINTS[config.provider],
      timeout: config.timeout || 60000,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.apiKey}`,
      },
    });
  }

  async chat(request: ChatRequest): Promise<ChatResponse> {
    const endpoint = this.getEndpoint(request.model);
    
    try {
      const response: AxiosResponse<ChatResponse> = await this.client.post(
        endpoint,
        request
      );
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(`API Error: ${error.response?.status} - ${error.response?.data?.error?.message || error.message}`);
      }
      throw error;
    }
  }

  async *chatStream(request: ChatRequest): AsyncGenerator<StreamChunk> {
    const endpoint = this.getEndpoint(request.model);
    
    try {
      const response = await this.client.post(
        endpoint,
        { ...request, stream: true },
        { responseType: 'stream' }
      );

      for await (const line of response.data) {
        const lineStr = line.toString();
        if (lineStr.startsWith('data: ') && !lineStr.includes('[DONE]')) {
          const data = lineStr.slice(6);
          yield JSON.parse(data);
        }
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(`Stream Error: ${error.message}`);
      }
      throw error;
    }
  }

  private getEndpoint(model: string): string {
    switch (this.provider) {
      case 'deepseek':
        return '/chat/completions';
      case 'kimi':
        return '/chat/completions';
      case 'zhipu':
        return '/chat/completions';
      case 'wenxin':
        // Baidu uses a different auth flow
        return '/text/chatcompletion';
      case 'tongyi':
        return '/services/aigc/text-generation/generation';
      default:
        return '/chat/completions';
    }
  }
}

export default ChinaAI;
