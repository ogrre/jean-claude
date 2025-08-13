#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import inquirer from 'inquirer';
import { JeanClaude } from './core/jean-claude';
import { JeanClaudeConfig } from './types';

const program = new Command();

program
  .name('jean-claude')
  .alias('jc')
  .description('Jean-Claude - An open-source AI coding assistant')
  .version('0.1.0');

program
  .command('chat')
  .description('Start interactive chat mode')
  .option('-m, --model <model>', 'Ollama model to use', 'llama3.1')
  .option('-u, --url <url>', 'Ollama server URL', 'http://localhost:11434')
  .action(async (options) => {
    console.log(chalk.blue('🤖 Jean-Claude - AI Coding Assistant\n'));

    const config: JeanClaudeConfig = {
      llmProvider: 'ollama',
      ollamaModel: options.model,
      ollamaUrl: options.url
    };

    const jc = new JeanClaude(config);

    console.log('Checking Ollama connection...');
    const isReady = await jc.isReady();
    
    if (!isReady) {
      console.log(chalk.red('❌ Cannot connect to Ollama. Make sure it\'s running:'));
      console.log('   ollama serve');
      console.log(`   Model: ${options.model}`);
      console.log(`   URL: ${options.url}`);
      process.exit(1);
    }

    console.log(chalk.green('✅ Connected to Ollama'));
    console.log(chalk.gray('Type "exit" to quit, "clear" to clear history\n'));

    await startInteractiveChat(jc);
  });

program
  .command('ask <question>')
  .description('Ask a single question')
  .option('-m, --model <model>', 'Ollama model to use', 'llama3.1')
  .option('-u, --url <url>', 'Ollama server URL', 'http://localhost:11434')
  .action(async (question, options) => {
    const config: JeanClaudeConfig = {
      llmProvider: 'ollama',
      ollamaModel: options.model,
      ollamaUrl: options.url
    };

    const jc = new JeanClaude(config);

    const isReady = await jc.isReady();
    if (!isReady) {
      console.log(chalk.red('❌ Cannot connect to Ollama'));
      process.exit(1);
    }

    try {
      const response = await jc.chat(question);
      console.log(chalk.cyan('\n🤖 Jean-Claude:'));
      console.log(response);
    } catch (error) {
      console.log(chalk.red(`Error: ${error}`));
      process.exit(1);
    }
  });

program
  .command('models')
  .description('List available Ollama models')
  .option('-u, --url <url>', 'Ollama server URL', 'http://localhost:11434')
  .action(async (options) => {
    const { OllamaProvider } = await import('./llm/ollama');
    const provider = new OllamaProvider(options.url);

    try {
      const models = await provider.listModels();
      console.log(chalk.blue('Available Ollama models:'));
      models.forEach(model => {
        console.log(`  • ${model}`);
      });
    } catch (error) {
      console.log(chalk.red('❌ Cannot connect to Ollama'));
      console.log('Make sure Ollama is running: ollama serve');
    }
  });

async function startInteractiveChat(jc: JeanClaude): Promise<void> {
  while (true) {
    const { message } = await inquirer.prompt([
      {
        type: 'input',
        name: 'message',
        message: chalk.green('You:'),
        prefix: ''
      }
    ]);

    if (message.toLowerCase() === 'exit' || message.toLowerCase() === 'quit') {
      console.log(chalk.yellow('👋 Goodbye!'));
      break;
    }

    if (message.toLowerCase() === 'clear') {
      jc.clearHistory();
      console.log(chalk.gray('Chat history cleared.\n'));
      continue;
    }

    if (!message.trim()) {
      continue;
    }

    try {
      console.log(chalk.gray('Thinking...\n'));
      const response = await jc.chat(message);
      
      console.log(chalk.cyan('🤖 Jean-Claude:'));
      console.log(response);
      console.log('');
    } catch (error) {
      console.log(chalk.red(`Error: ${error}`));
    }
  }
}

if (require.main === module) {
  program.parse();
}

export { program };