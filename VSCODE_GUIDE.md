# 🔧 VSCode Debug & Run Configuration Guide

Complete guide for running and debugging the API Benchmark Pro project in VSCode.

---

## 📋 Quick Start

### 🚀 Run Full Stack (Easiest Way)

1. Press `F5` or click **Run and Debug** in VSCode sidebar
2. Select **"🚀 Full Stack (Backend + Frontend)"** from dropdown
3. Click the green play button
4. Wait for both services to start
5. Browser will auto-open to `http://localhost:5173`

---

## 🎯 Launch Configurations

### Individual Configurations

#### Backend

1. **🚀 Run Backend (Dev)**
   - Starts backend in development mode
   - Auto-restart on file changes (nodemon)
   - Runs on `http://localhost:3000`
   - **Use when**: You only need the backend API

2. **🔍 Debug Backend**
   - Same as Run Backend but with debugger attached
   - Set breakpoints in TypeScript files
   - Inspect variables, step through code
   - **Use when**: Debugging backend issues

#### Frontend

3. **🎨 Run Frontend (Dev)**
   - Starts Vite dev server
   - Hot module replacement (HMR)
   - Runs on `http://localhost:5173`
   - Auto-opens browser
   - **Use when**: You only need the frontend UI

4. **🔍 Debug Frontend (Chrome)**
   - Opens Chrome with debugger
   - Set breakpoints in React components
   - Inspect React state and props
   - **Use when**: Debugging frontend issues
   - **Note**: Frontend must already be running

#### CLI Tool

5. **🧪 Run CLI Tool**
   - Runs a smoke test against Petstore API
   - Quick way to test CLI functionality
   - **Use when**: Testing CLI commands

6. **🧪 Debug CLI Tool**
   - Runs CLI with debugger attached
   - Set breakpoints in CLI code
   - **Use when**: Debugging CLI issues

#### Testing

7. **🧪 Run Backend Tests**
   - Runs Jest tests
   - Shows test results in terminal
   - **Use when**: Running all tests

8. **🐛 Debug Backend Tests**
   - Runs tests with debugger
   - Set breakpoints in test files
   - **Use when**: Debugging failing tests

### Compound Configurations

9. **🚀 Full Stack (Backend + Frontend)**
   - Starts both backend and frontend together
   - Most common configuration
   - **Keyboard shortcut**: F5 (when selected as default)

10. **🔍 Debug Full Stack**
    - Starts both with debuggers attached
    - Debug backend and frontend simultaneously
    - **Use when**: Debugging full-stack issues

---

## 🛠️ VSCode Tasks

Access via `Terminal > Run Task...` or `Ctrl+Shift+P` → "Tasks: Run Task"

### Installation Tasks

- **Install All Dependencies** - Installs for root, backend, frontend, CLI
- **Install Backend Dependencies** - `npm install` in backend/
- **Install Frontend Dependencies** - `npm install` in frontend/
- **Install CLI Dependencies** - `npm install` in cli/

### Build Tasks

- **Build Backend** - Compiles TypeScript to JavaScript
- **Build Frontend** - Creates production build
- **Keyboard shortcut**: `Ctrl+Shift+B` (Build Backend is default)

### Linting Tasks

- **Lint Backend** - Runs ESLint on backend code
- **Lint Frontend** - Runs ESLint on frontend code

### Testing Tasks

- **Test Backend** - Runs Jest tests

### Docker Tasks

- **Docker: Start All Services** - `docker-compose up -d`
- **Docker: Stop All Services** - `docker-compose down`
- **Docker: View Logs** - `docker-compose logs -f`
- **Start MongoDB (Docker)** - Starts MongoDB container
- **Stop MongoDB (Docker)** - Stops and removes MongoDB container

### CLI Tasks

- **CLI: Run Smoke Test** - Quick smoke test
- **CLI: Run Load Test** - Full load test

---

## 🐛 Debugging Tips

### Backend Debugging

1. **Set Breakpoints**
   - Click in the gutter (left of line numbers)
   - Red dot appears
   - Code will pause when hit

2. **Debug Console**
   - Type variable names to inspect
   - Execute code on the fly
   - Example: `benchmark.results.summary`

3. **Call Stack**
   - See the sequence of function calls
   - Click to jump to different stack frames

4. **Variables Panel**
   - See all variables in current scope
   - Expand objects to inspect properties

5. **Watch Expressions**
   - Add expressions to monitor
   - Updates automatically as you step through code

### Frontend Debugging

1. **Chrome DevTools**
   - Opens automatically when debugging
   - Use React DevTools extension for better debugging

2. **Console Logs**
   - Appear in Chrome DevTools Console
   - Also visible in VSCode Debug Console

3. **Network Tab**
   - Monitor API calls to backend
   - Inspect request/response data

4. **React DevTools**
   - Install Chrome extension
   - Inspect component hierarchy
   - View props and state

### Common Debugging Scenarios

#### Debugging API Endpoint

```typescript
// backend/src/controllers/benchmark.controller.ts

public runBenchmark = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const benchmarkData: CreateBenchmarkDto = req.body;
    // 🔴 Set breakpoint here
    const userId = (req as any).user?.id;

    const benchmark = await this.benchmarkService.runBenchmark({
      ...benchmarkData,
      userId,
    });
    // 🔴 Or here to inspect result

    res.status(202).json({ success: true, data: benchmark });
  } catch (error) {
    // 🔴 Or here to catch errors
    logger.error('Run benchmark error:', error);
    next(error);
  }
};
```

#### Debugging React Component

```tsx
// frontend/src/pages/NewBenchmark.tsx

const handleRunBenchmark = async () => {
  if (!parsedSpec) return;

  try {
    // 🔴 Set breakpoint here
    const result = await benchmarkService.runBenchmark({
      spec: { source: 'object', data: parsedSpec },
      config,
    });

    // 🔴 Or here to inspect result
    setBenchmarkId(result._id);
    setStep('running');
  } catch (err: any) {
    // 🔴 Or here to catch errors
    setError(err.message || 'Failed to start benchmark');
  }
};
```

---

## ⚙️ Settings Explained

The `.vscode/settings.json` file configures:

### Auto-Formatting
- **Format on save**: Automatically formats code when you save
- **Prettier**: Default formatter for TS, JS, JSON files
- **ESLint**: Auto-fixes linting issues on save

### TypeScript
- Uses workspace TypeScript version
- Better IntelliSense and type checking

### File Exclusions
- Hides `node_modules`, `dist`, `.git` from file explorer
- Faster search and better performance

### ESLint Integration
- Separate working directories for backend/frontend
- Validates TypeScript and React files

### Debug Settings
- Smart auto-attach for Node debugging
- Auto-attach to Node processes

---

## 🔑 Keyboard Shortcuts

| Action | Windows/Linux | macOS |
|--------|---------------|-------|
| Start Debugging | `F5` | `F5` |
| Stop Debugging | `Shift+F5` | `Shift+F5` |
| Restart Debugging | `Ctrl+Shift+F5` | `Cmd+Shift+F5` |
| Step Over | `F10` | `F10` |
| Step Into | `F11` | `F11` |
| Step Out | `Shift+F11` | `Shift+F11` |
| Continue | `F5` | `F5` |
| Toggle Breakpoint | `F9` | `F9` |
| Run Task | `Ctrl+Shift+B` | `Cmd+Shift+B` |
| Open Debug Console | `Ctrl+Shift+Y` | `Cmd+Shift+Y` |

---

## 📝 Common Workflows

### 1. First Time Setup

```
1. Open VSCode in project folder
2. Run Task: "Install All Dependencies"
3. Run Task: "Start MongoDB (Docker)"
4. Press F5 → Select "🚀 Full Stack (Backend + Frontend)"
5. Wait for services to start
6. Browser opens to http://localhost:5173
```

### 2. Daily Development

```
1. Open VSCode
2. Press F5 (launches full stack)
3. Code and save (auto-format on save)
4. Hot reload updates automatically
5. Set breakpoints as needed
```

### 3. Debugging an Issue

```
1. Identify where the issue occurs (backend or frontend)
2. Open the relevant file
3. Set breakpoint on the suspected line
4. Start appropriate debug configuration
5. Trigger the issue
6. Code pauses at breakpoint
7. Inspect variables, step through code
8. Fix issue
9. Save file (auto-restarts with fix)
```

### 4. Running Tests

```
1. Terminal > Run Task > "Test Backend"
   OR
2. Press F5 → Select "🧪 Run Backend Tests"
3. View results in terminal
4. If test fails, use "🐛 Debug Backend Tests"
```

### 5. Using CLI

```
1. Press F5 → Select "🧪 Run CLI Tool"
   OR
2. Terminal > Run Task > "CLI: Run Smoke Test"
3. View output in terminal
```

### 6. Docker Development

```
1. Terminal > Run Task > "Docker: Start All Services"
2. Wait for services to be ready
3. Access:
   - Frontend: http://localhost:5173
   - Backend: http://localhost:3000
   - MongoDB: localhost:27017
4. Terminal > Run Task > "Docker: View Logs" (to monitor)
5. When done: Terminal > Run Task > "Docker: Stop All Services"
```

---

## 🔍 Troubleshooting

### Issue: "Cannot connect to backend"

**Solution:**
1. Check if backend is running (look for port 3000 in terminal)
2. Verify MongoDB is running
3. Check `.env` file in backend folder
4. Restart debug configuration

### Issue: "Port 3000 already in use"

**Solution:**
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti:3000 | xargs kill -9
```

### Issue: "Breakpoints not hitting"

**Solution:**
1. Make sure you're using the debug configuration (not just run)
2. Check that source maps are enabled
3. Restart the debug session
4. Verify the file you're debugging is actually being executed

### Issue: "Module not found"

**Solution:**
1. Run Task: "Install All Dependencies"
2. Restart VSCode
3. Check if the import path is correct
4. Verify the module is in package.json

### Issue: "ESLint/Prettier not working"

**Solution:**
1. Install VSCode extensions:
   - ESLint
   - Prettier - Code formatter
2. Reload VSCode
3. Check `.vscode/settings.json` exists
4. Run Task: "Lint Backend" or "Lint Frontend"

---

## 📦 Recommended VSCode Extensions

### Essential
- **ESLint** - JavaScript/TypeScript linting
- **Prettier** - Code formatter
- **TypeScript Vue Plugin (Volar)** - Better TS support

### Helpful
- **GitLens** - Enhanced Git integration
- **Docker** - Docker file support
- **Thunder Client** - Test REST APIs (like Postman)
- **Error Lens** - Inline error messages
- **Path Intellisense** - Autocomplete file paths
- **Auto Rename Tag** - Rename HTML/JSX tags
- **ES7+ React/Redux/React-Native snippets** - React snippets

### Debugging
- **Debugger for Chrome** - Debug in Chrome
- **JavaScript Debugger** - Built-in Node debugger

---

## 🎯 Pro Tips

1. **Use Compound Configurations**
   - Most efficient for full-stack development
   - Stops all processes when you stop debugging

2. **Leverage Auto-Restart**
   - nodemon watches for file changes
   - Vite HMR for instant frontend updates
   - No need to manually restart

3. **Console Logs vs Debugger**
   - Use debugger for complex issues
   - Console logs for quick checks
   - Remove console logs before committing

4. **Git Integration**
   - Use Source Control panel (Ctrl+Shift+G)
   - Review changes before committing
   - Write meaningful commit messages

5. **Terminal Management**
   - Split terminals for backend/frontend
   - Use integrated terminal instead of external
   - Name terminals for clarity

---

## 🚀 Advanced Usage

### Custom Launch Configuration

Add to `.vscode/launch.json`:

```json
{
  "name": "My Custom Config",
  "type": "node",
  "request": "launch",
  "runtimeExecutable": "npm",
  "runtimeArgs": ["run", "custom-script"],
  "cwd": "${workspaceFolder}/backend",
  "console": "integratedTerminal"
}
```

### Environment Variables

Add to launch configuration:

```json
"env": {
  "NODE_ENV": "development",
  "DEBUG": "*",
  "MY_VAR": "value"
}
```

### Attach to Running Process

```json
{
  "name": "Attach to Backend",
  "type": "node",
  "request": "attach",
  "port": 9229,
  "restart": true,
  "protocol": "inspector"
}
```

Then start backend with: `node --inspect dist/server.js`

---

## 📖 Additional Resources

- **VSCode Debugging**: https://code.visualstudio.com/docs/editor/debugging
- **Node.js Debugging**: https://code.visualstudio.com/docs/nodejs/nodejs-debugging
- **Chrome Debugging**: https://code.visualstudio.com/docs/nodejs/browser-debugging
- **Tasks**: https://code.visualstudio.com/docs/editor/tasks

---

**Happy Debugging! 🐛✨**
