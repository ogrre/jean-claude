import fs from 'fs/promises';
import path from 'path';
import { Tool, FileOperation } from '../types';

export class FileOperationsTool implements Tool {
  name = 'file-operations';
  description = 'Read, write, edit, and manage files';

  async execute(operation: FileOperation): Promise<any> {
    switch (operation.type) {
      case 'read':
        return this.readFile(operation.path);
      case 'write':
        return this.writeFile(operation.path, operation.content || '');
      case 'edit':
        return this.editFile(operation.path, operation.content || '');
      case 'delete':
        return this.deleteFile(operation.path);
      default:
        throw new Error(`Unknown operation type: ${operation.type}`);
    }
  }

  private async readFile(filePath: string): Promise<string> {
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      return content;
    } catch (error) {
      throw new Error(`Failed to read file ${filePath}: ${error}`);
    }
  }

  private async writeFile(filePath: string, content: string): Promise<void> {
    try {
      await fs.mkdir(path.dirname(filePath), { recursive: true });
      await fs.writeFile(filePath, content, 'utf-8');
    } catch (error) {
      throw new Error(`Failed to write file ${filePath}: ${error}`);
    }
  }

  private async editFile(filePath: string, content: string): Promise<void> {
    try {
      const exists = await fs.access(filePath).then(() => true).catch(() => false);
      if (!exists) {
        throw new Error(`File ${filePath} does not exist`);
      }
      await fs.writeFile(filePath, content, 'utf-8');
    } catch (error) {
      throw new Error(`Failed to edit file ${filePath}: ${error}`);
    }
  }

  private async deleteFile(filePath: string): Promise<void> {
    try {
      await fs.unlink(filePath);
    } catch (error) {
      throw new Error(`Failed to delete file ${filePath}: ${error}`);
    }
  }

  async listFiles(dirPath: string, recursive = false): Promise<string[]> {
    try {
      const entries = await fs.readdir(dirPath, { withFileTypes: true });
      const files: string[] = [];

      for (const entry of entries) {
        const fullPath = path.join(dirPath, entry.name);
        if (entry.isFile()) {
          files.push(fullPath);
        } else if (entry.isDirectory() && recursive) {
          const subFiles = await this.listFiles(fullPath, recursive);
          files.push(...subFiles);
        }
      }

      return files;
    } catch (error) {
      throw new Error(`Failed to list files in ${dirPath}: ${error}`);
    }
  }
}