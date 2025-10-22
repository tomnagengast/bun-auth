---
name: bun-usage
description: This skill should be used when working with Bun, a fast JavaScript runtime and toolkit. Use this skill for tasks involving Bun runtime execution, package management, bundling, testing, or when users ask about Bun-specific features, APIs, or best practices. Trigger when users mention "bun" commands, Bun's APIs, or request help with Bun installation, configuration, or usage.
---

# Bun Usage

## Overview

This skill provides comprehensive guidance for working with Bun, a fast all-in-one JavaScript runtime and toolkit. Bun is designed as a drop-in replacement for Node.js with significantly better performance, built-in TypeScript/JSX support, and integrated tooling for package management, bundling, and testing.

## Core Capabilities

Bun provides four main capabilities that are often used together:

### 1. Runtime Execution

Execute JavaScript, TypeScript, and JSX files directly without configuration:

```bash
bun run index.ts
bun run app.jsx
bun index.js
```

Key features:

- **Native transpilation**: TypeScript and JSX work out of the box with no build step
- **Fast startup**: Processes start approximately 4x faster than Node.js
- **Path mapping**: Automatically respects `tsconfig.json` path mappings
- **Watch mode**: Use `bun --watch` for automatic reloading during development
- **Hot reloading**: Use `bun --hot` for hot module replacement

For environment variables, Bun automatically loads `.env` files. Support for `.env.local`, `.env.development`, and other variants is built-in.

### 2. Package Management

Install and manage dependencies with Bun's fast package manager:

```bash
bun install              # Install all dependencies from package.json
bun add <package>        # Add a package
bun add -d <package>     # Add as dev dependency
bun remove <package>     # Remove a package
bunx <package>           # Execute a package without installing
```

Bun's package manager is Node.js-compatible and works with existing `package.json` files. It's significantly faster than npm, yarn, or pnpm.

For workspaces and monorepos, Bun supports the standard `workspaces` field in `package.json`.

### 3. Bundling

Bundle applications for production deployment:

```bash
bun build ./index.ts --outdir ./dist           # Basic bundling
bun build ./index.ts --outdir ./dist --minify  # Minified bundle
bun build --compile ./index.ts                 # Standalone executable
```

Key bundling features:

- **HTML support**: Import HTML files and Bun automatically bundles frontend assets
- **Cross-compilation**: Create executables for Linux, macOS, and Windows
- **Full-stack executables**: Bundle both frontend and backend into single binary
- **Sourcemaps**: Use `--sourcemap` for debugging production builds
- **Bytecode**: Use `--bytecode` for approximately 2x faster startup

For production deployments, use:

```bash
bun build --compile --minify --sourcemap --bytecode ./index.ts
```

### 4. Testing

Run tests with Bun's built-in test runner:

```bash
bun test                    # Run all tests
bun test <file>            # Run specific test file
bun test --watch           # Watch mode
```

Write tests using the `bun:test` module:

```typescript
import { test, expect, describe } from "bun:test";

describe("example", () => {
  test("addition", () => {
    expect(1 + 1).toBe(2);
  });
});
```

The test runner is Jest-compatible and approximately 100x faster.

## Common Workflows

### Starting a New Project

Initialize a new project with:

```bash
bun init
```

This scaffolds a TypeScript configuration, entry point, and installs type definitions.

For React projects:

```bash
bun init --react
```

This provides template options including Tailwind CSS and shadcn/ui configurations.

### Running Scripts from package.json

Execute package.json scripts with:

```bash
bun run <script-name>
```

This has approximately 28x faster overhead compared to npm.

### Creating Standalone Executables

Compile applications into single binaries:

```bash
bun build --compile ./index.ts --outfile myapp
```

The resulting executable includes the Bun runtime and all dependencies. Cross-compilation targets include:

- Linux x64/arm64
- Windows x64
- macOS (Intel and Apple Silicon)

### Working with Databases

Bun provides native database integrations:

**SQLite**:

```typescript
import { Database } from "bun:sqlite";
const db = new Database("mydb.sqlite");
```

Can also import SQLite databases directly:

```typescript
import db from "./mydb.sqlite" with { type: "sqlite" };
```

**Redis**:
Bun includes a built-in Redis client for caching and data storage.

**PostgreSQL/MySQL**:
Recent versions added support for PostgreSQL and MySQL connections.

### Web Standards and APIs

Bun implements comprehensive Web-standard APIs:

- **Fetch API**: `fetch()` for HTTP requests
- **WebSocket**: For real-time communication
- **Streams**: `ReadableStream`, `WritableStream`, `TransformStream`
- **Crypto**: Web Crypto API for cryptographic operations
- **HTTP Server**: Native server creation with `Bun.serve()`

Example HTTP server:

```typescript
Bun.serve({
  port: 3000,
  fetch(req) {
    return new Response("Hello from Bun!");
  },
});
```

### Node.js Compatibility

Bun maintains "ongoing effort" toward full Node.js API compatibility. Most common modules are fully implemented:

- `node:fs` - File system operations
- `node:path` - Path utilities
- `node:http` / `node:https` - HTTP clients and servers
- `node:net` - TCP networking
- `node:stream` - Stream utilities
- `node:crypto` - Cryptographic functions
- `node:buffer` - Buffer operations

Some advanced features have incomplete support:

- Module registration hooks
- Certain inspector APIs
- Trace events

For compatibility questions, consult the reference documentation.

## Installation and Setup

Installation varies by platform:

**macOS/Linux (curl)**:

```bash
curl -fsSL https://bun.sh/install | bash
```

**npm** (all platforms):

```bash
npm install -g bun
```

**Homebrew** (macOS):

```bash
brew install bun
```

**Windows** (PowerShell):

```powershell
powershell -c "irm bun.sh/install.ps1|iex"
```

Verify installation:

```bash
bun --version
```

If encountering "command not found" errors, manually add the installation directory to system PATH.

Minimum requirements:

- Windows 10 version 1809 or higher
- Linux kernel 5.1 or higher
- macOS 10.15 or higher

## Performance Characteristics

Bun's key performance advantages:

1. **Startup time**: Approximately 4x faster than Node.js
2. **Memory overhead**: Lower memory usage due to JavaScriptCore engine
3. **Package installation**: Significantly faster than npm, yarn, or pnpm
4. **Test execution**: Approximately 100x faster than Jest
5. **Script execution**: Approximately 28x faster overhead for package.json scripts

## Best Practices

### Development

1. **Use watch mode** during development: `bun --watch index.ts`
2. **Leverage native TypeScript** - no need for separate build tools
3. **Use hot reloading** for faster iteration: `bun --hot index.ts`
4. **Take advantage of Web standards** for better compatibility

### Production

1. **Compile with optimization flags**: `--minify --sourcemap --bytecode`
2. **Test Node.js compatibility** for critical features before deploying
3. **Use standalone executables** for simplified deployment
4. **Enable sourcemaps** for debugging production issues

### Project Structure

1. **Initialize with `bun init`** for proper TypeScript configuration
2. **Use workspaces** for monorepos
3. **Leverage bundled resources** with HTML imports for full-stack apps

## Reference Documentation

This skill includes comprehensive reference documentation in the `references/` directory:

### references/llms.txt

Condensed documentation summary covering key sections:

- Runtime features
- Package manager capabilities
- Bundler functionality
- Test runner usage
- Core APIs (HTTP, WebSockets, databases, file I/O)
- CLI commands and tools
- Recent version improvements

**When to use**: For quick lookups of Bun features, capabilities, and command syntax.

### references/llms-full.txt

Comprehensive overview of Bun's architecture and design:

- What Bun is and its key advantages
- Installation and setup instructions
- Core capabilities in depth
- Advanced features (executables, databases, web standards)
- Development workflow recommendations
- Node.js compatibility status
- Production considerations and deployment strategies

**When to use**: For in-depth understanding of Bun's design philosophy, architecture decisions, compatibility considerations, or when troubleshooting complex issues.

### references/bun-v1.3.md

Detailed release notes for Bun 1.3, the biggest release yet:

- Full-stack development server with hot reloading and built-in routing
- MySQL client alongside PostgreSQL and SQLite (`Bun.sql`)
- Redis client with pub/sub support (`Bun.redis`)
- Enhanced WebSocket support with compression and subprotocol negotiation
- Workspaces improvements (isolated installs, catalogs, `minimumRelease`)
- Security scanner API and package vulnerability auditing
- Interactive package updates (`bun update --interactive`)
- VS Code test runner integration
- Concurrent test execution
- Cookie API for `Bun.serve()`
- YAML parsing and stringification
- Cryptography performance improvements (400x faster in some cases)
- Extensive Node.js compatibility improvements across all core modules
- Performance optimizations (10-30% memory reduction, faster builds, improved GC)

**When to use**: When users ask about specific Bun 1.3 features, new APIs introduced in v1.3, or need detailed examples of recent capabilities like full-stack servers, database clients, Redis integration, or testing improvements.

To reference these files, use the Read tool:

```
Read references/llms.txt
Read references/llms-full.txt
Read references/bun-v1.3.md
```

Load these references when users ask specific questions about Bun features, APIs, or compatibility that require detailed information beyond this overview.

## Common Issues and Solutions

### "command not found: bun"

Add Bun's installation directory to system PATH. Default locations:

- macOS/Linux: `~/.bun/bin`
- Windows: `%USERPROFILE%\.bun\bin`

### TypeScript Path Mappings Not Working

Ensure `tsconfig.json` is properly configured. Bun automatically respects path mappings without additional configuration.

### Module Compatibility Issues

Check Node.js compatibility status in the reference documentation. Some advanced Node.js features may have incomplete support.

### Slow Performance on Older CPUs

Bun automatically selects appropriate binary variants during installation, including baseline builds for older CPUs (Nehalem architecture and above).

### Runtime Errors After Dependency Changes

Restart the Bun server after installing or updating dependencies, especially those with native bindings. Native modules require a fresh runtime to be properly loaded.

### Debugging Runtime Issues

To get deeper stack traces and bypass script wrappers, run the entry file directly:

```bash
bun run path/to/entry-file.ts
```

This provides more detailed error information than running through package.json scripts.

### Module Cache Issues

As a last resort for unexplained module resolution or caching problems, clear Bun's module cache:

```bash
rm -rf ~/.cache/bun/*
```

Only use this when absolutely necessary, as it will require re-downloading and re-processing modules.

## Framework Integration

Bun works with popular JavaScript frameworks:

- **React**: Use `bun init --react` for starter templates
- **Next.js**: Compatible with Bun runtime
- **Remix**: Full support for Remix applications
- **Express**: Node.js compatibility enables Express usage
- **Hono**: Native Bun support with optimal performance

For framework-specific guidance, consult the framework's documentation and Bun's integration guides.

## Additional Resources

- Official documentation: https://bun.sh/docs
- GitHub repository: https://github.com/oven-sh/bun
- Discord community: https://bun.sh/discord
- 100+ guides available in official documentation

When users encounter issues or request features not covered here, consult the reference documentation files or direct them to official Bun resources.
