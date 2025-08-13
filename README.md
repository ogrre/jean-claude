# Jean-Claude (jc) 🤖

An open-source clone of Claude Code using Ollama - Terminal-based AI coding assistant.

## Features

- 💬 Interactive chat mode with context awareness
- 🔧 File operations (read, write, edit, delete)
- 💻 Bash command execution
- 📝 Git operations
- 🦙 Local LLM support via Ollama
- 🚀 Fast and privacy-focused (runs locally)

## Prerequisites

1. **Node.js 18+**
2. **Ollama** installed and running:
   ```bash
   # Install Ollama
   curl -fsSL https://ollama.com/install.sh | sh
   
   # Start Ollama server
   ollama serve
   
   # Pull a coding model (recommended)
   ollama pull llama3.1
   # or for better code performance
   ollama pull codellama
   ```

## Installation

```bash
# Clone and install
git clone <your-repo>
cd jean-claude
npm install
npm run build

# Global installation
npm link

# Or install locally
npm start -- chat
```

## Usage

### Interactive Chat Mode
```bash
jc chat
# or
jean-claude chat --model codellama --url http://localhost:11434
```

### Quick Questions
```bash
jc ask "How do I create a React component?"
```

### List Available Models
```bash
jc models
```

## Commands

- `jc chat` - Start interactive chat session
- `jc ask <question>` - Ask a single question
- `jc models` - List available Ollama models

### Chat Commands
- `exit` or `quit` - Exit the chat
- `clear` - Clear chat history

## Configuration

Default settings:
- Model: `llama3.1`
- URL: `http://localhost:11434`

## Development

```bash
# Development mode
npm run dev

# Build
npm run build

# Type checking
npm run typecheck

# Linting
npm run lint
```

## Architecture

```
src/
├── core/           # Main Jean-Claude engine
├── llm/           # LLM provider implementations (Ollama)
├── tools/         # Tools (file ops, bash, git)
├── cli/           # CLI interface
└── types/         # TypeScript definitions
```

## Roadmap

- [x] Basic Ollama integration
- [x] File operations
- [x] Bash execution
- [x] Git operations
- [ ] External API support (OpenRouter, Groq)
- [ ] Plugin system
- [ ] Code context awareness
- [ ] IDE integrations

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

MIT License - feel free to use and modify!