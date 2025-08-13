import { Tool, CommandResult } from '../types';
import { BashTool } from './bash';

export class GitTool implements Tool {
  name = 'git';
  description = 'Git version control operations';
  private bashTool = new BashTool();

  async execute(operation: string, args: string[] = []): Promise<CommandResult> {
    const command = `git ${operation} ${args.join(' ')}`.trim();
    return await this.bashTool.execute(command);
  }

  async status(): Promise<CommandResult> {
    return await this.execute('status', ['--porcelain']);
  }

  async add(files: string[] = ['.']): Promise<CommandResult> {
    return await this.execute('add', files);
  }

  async commit(message: string): Promise<CommandResult> {
    return await this.execute('commit', ['-m', `"${message}"`]);
  }

  async push(remote = 'origin', branch?: string): Promise<CommandResult> {
    const args = [remote];
    if (branch) args.push(branch);
    return await this.execute('push', args);
  }

  async pull(remote = 'origin', branch?: string): Promise<CommandResult> {
    const args = [remote];
    if (branch) args.push(branch);
    return await this.execute('pull', args);
  }

  async branch(name?: string): Promise<CommandResult> {
    const args = name ? [name] : ['--list'];
    return await this.execute('branch', args);
  }

  async checkout(branch: string): Promise<CommandResult> {
    return await this.execute('checkout', [branch]);
  }

  async diff(files?: string[]): Promise<CommandResult> {
    return await this.execute('diff', files || []);
  }

  async log(count = 10): Promise<CommandResult> {
    return await this.execute('log', ['--oneline', `-${count}`]);
  }

  async isRepo(): Promise<boolean> {
    const result = await this.execute('rev-parse', ['--git-dir']);
    return result.success;
  }

  async getCurrentBranch(): Promise<string | null> {
    const result = await this.execute('branch', ['--show-current']);
    return result.success ? result.output.trim() : null;
  }

  async getRemoteUrl(remote = 'origin'): Promise<string | null> {
    const result = await this.execute('remote', ['get-url', remote]);
    return result.success ? result.output.trim() : null;
  }
}