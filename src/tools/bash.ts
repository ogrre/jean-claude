import { exec, spawn } from 'child_process';
import { promisify } from 'util';
import { Tool, CommandResult } from '../types';

const execAsync = promisify(exec);

export class BashTool implements Tool {
  name = 'bash';
  description = 'Execute bash commands and scripts';

  async execute(command: string, options?: { cwd?: string; timeout?: number }): Promise<CommandResult> {
    try {
      const { stdout, stderr } = await execAsync(command, {
        cwd: options?.cwd || process.cwd(),
        timeout: options?.timeout || 30000,
        encoding: 'utf8'
      });

      return {
        success: true,
        output: stdout,
        error: stderr || undefined,
        exitCode: 0
      };
    } catch (error: any) {
      return {
        success: false,
        output: error.stdout || '',
        error: error.stderr || error.message,
        exitCode: error.code || 1
      };
    }
  }

  async executeInteractive(command: string, cwd?: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const child = spawn('bash', ['-c', command], {
        stdio: 'inherit',
        cwd: cwd || process.cwd()
      });

      child.on('close', (code) => {
        if (code === 0) {
          resolve();
        } else {
          reject(new Error(`Command exited with code ${code}`));
        }
      });

      child.on('error', (error) => {
        reject(error);
      });
    });
  }

  async which(command: string): Promise<string | null> {
    try {
      const result = await this.execute(`which ${command}`);
      return result.success ? result.output.trim() : null;
    } catch (error) {
      return null;
    }
  }

  async isCommandAvailable(command: string): Promise<boolean> {
    const path = await this.which(command);
    return path !== null;
  }
}