export interface LLMProvider {
  name: string;
  generateResponse(prompt: string, context?: string): Promise<string>;
  isAvailable(): Promise<boolean>;
}

export interface Tool {
  name: string;
  description: string;
  execute(args: any): Promise<any>;
}

export interface JeanClaudeConfig {
  llmProvider: 'ollama' | 'openrouter' | 'groq';
  ollamaModel?: string;
  ollamaUrl?: string;
  apiKey?: string;
  tools?: string[];
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
}

export interface FileOperation {
  type: 'read' | 'write' | 'edit' | 'delete';
  path: string;
  content?: string;
  backup?: boolean;
}

export interface CommandResult {
  success: boolean;
  output: string;
  error?: string;
  exitCode: number;
}