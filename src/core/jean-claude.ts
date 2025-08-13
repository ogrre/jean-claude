import { LLMProvider, Tool, JeanClaudeConfig, ChatMessage } from '../types';
import { OllamaProvider } from '../llm/ollama';
import { FileOperationsTool } from '../tools/file-operations';
import { BashTool } from '../tools/bash';

export class JeanClaude {
  private llmProvider!: LLMProvider;
  private tools: Map<string, Tool> = new Map();
  private chatHistory: ChatMessage[] = [];
  private config: JeanClaudeConfig;

  constructor(config: JeanClaudeConfig) {
    this.config = config;
    this.initializeLLMProvider();
    this.initializeTools();
  }

  private initializeLLMProvider(): void {
    switch (this.config.llmProvider) {
      case 'ollama':
        this.llmProvider = new OllamaProvider(
          this.config.ollamaUrl,
          this.config.ollamaModel
        );
        break;
      default:
        throw new Error(`Unsupported LLM provider: ${this.config.llmProvider}`);
    }
  }

  private initializeTools(): void {
    this.tools.set('file', new FileOperationsTool());
    this.tools.set('bash', new BashTool());
  }

  async isReady(): Promise<boolean> {
    return await this.llmProvider.isAvailable();
  }

  async chat(message: string): Promise<string> {
    this.addMessage('user', message);

    const context = this.buildContext();
    const systemPrompt = this.getSystemPrompt();
    const fullPrompt = `${systemPrompt}\n\nContext:\n${context}\n\nUser: ${message}\n\nAssistant:`;

    try {
      const response = await this.llmProvider.generateResponse(fullPrompt);
      this.addMessage('assistant', response);
      return response;
    } catch (error) {
      throw new Error(`Failed to generate response: ${error}`);
    }
  }

  private addMessage(role: 'user' | 'assistant' | 'system', content: string): void {
    this.chatHistory.push({
      role,
      content,
      timestamp: new Date()
    });

    // Keep only last 20 messages to avoid context overflow
    if (this.chatHistory.length > 20) {
      this.chatHistory = this.chatHistory.slice(-20);
    }
  }

  private buildContext(): string {
    const recentMessages = this.chatHistory.slice(-5);
    return recentMessages
      .map(msg => `${msg.role}: ${msg.content}`)
      .join('\n');
  }

  private getSystemPrompt(): string {
    return `You are Jean-Claude (jc), an AI coding assistant similar to Claude Code. You help developers with:
- Writing and editing code
- Debugging issues
- Running commands
- Managing files
- Git operations
- Explaining code

You have access to the following tools:
${Array.from(this.tools.keys()).map(name => `- ${name}: ${this.tools.get(name)?.description}`).join('\n')}

Always be concise, direct, and helpful. When asked to perform file operations or run commands, use the appropriate tools.
Current working directory: ${process.cwd()}`;
  }

  async executeTool(toolName: string, args: any): Promise<any> {
    const tool = this.tools.get(toolName);
    if (!tool) {
      throw new Error(`Tool '${toolName}' not found`);
    }

    return await tool.execute(args);
  }

  getAvailableTools(): string[] {
    return Array.from(this.tools.keys());
  }

  clearHistory(): void {
    this.chatHistory = [];
  }
}