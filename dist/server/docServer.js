"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DocAgentServer = void 0;
const express_1 = __importDefault(require("express"));
const chokidar = __importStar(require("chokidar"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const generate_1 = require("../commands/generate");
class DocAgentServer {
    constructor(port = 3000) {
        this.watchedRepos = new Map();
        this.configFileName = '.docagent.config.json';
        this.app = (0, express_1.default)();
        this.port = port;
        this.setupMiddleware();
        this.setupRoutes();
    }
    setupMiddleware() {
        this.app.use(express_1.default.json());
        this.app.use(express_1.default.static('public'));
    }
    setupRoutes() {
        // Serve dashboard
        this.app.get('/', (req, res) => {
            res.redirect('/dashboard');
        });
        this.app.get('/dashboard', (req, res) => {
            res.sendFile('dashboard.html', { root: 'public' });
        });
        // Health check
        this.app.get('/health', (req, res) => {
            res.json({
                status: 'ok',
                watchedRepos: Array.from(this.watchedRepos.keys()),
                timestamp: new Date().toISOString()
            });
        });
        // Add repository to watch
        this.app.post('/watch', (req, res) => {
            const { repoPath } = req.body;
            if (!repoPath) {
                return res.status(400).json({ error: 'repoPath is required' });
            }
            try {
                this.addRepository(repoPath);
                res.json({ message: `Started watching ${repoPath}` });
            }
            catch (error) {
                res.status(500).json({ error: error.message });
            }
        });
        // Remove repository from watch
        this.app.delete('/watch/:repoId', (req, res) => {
            const repoId = decodeURIComponent(req.params.repoId);
            if (this.watchedRepos.has(repoId)) {
                this.removeRepository(repoId);
                res.json({ message: `Stopped watching ${repoId}` });
            }
            else {
                res.status(404).json({ error: 'Repository not found' });
            }
        });
        // List watched repositories
        this.app.get('/repos', (req, res) => {
            const repos = Array.from(this.watchedRepos.entries()).map(([path, config]) => ({
                path,
                config: config.config,
                isActive: !!config.watcher
            }));
            res.json({ repos });
        });
        // Manually trigger docs generation
        this.app.post('/generate/:repoId', async (req, res) => {
            const repoId = decodeURIComponent(req.params.repoId);
            const repo = this.watchedRepos.get(repoId);
            if (!repo) {
                return res.status(404).json({ error: 'Repository not found' });
            }
            try {
                await this.generateDocsForRepo(repoId, repo);
                res.json({ message: `Documentation generated for ${repoId}` });
            }
            catch (error) {
                res.status(500).json({ error: error.message });
            }
        });
        // Scan for repositories with config
        this.app.post('/scan', (req, res) => {
            const { basePath } = req.body;
            const found = this.scanForRepositories(basePath || process.cwd());
            res.json({ found, message: `Found ${found.length} repositories with doc config` });
        });
    }
    // Scan directories for .docagent.config.json files
    scanForRepositories(basePath) {
        const found = [];
        const scanDir = (dir, depth = 0) => {
            if (depth > 3)
                return; // Limit depth to avoid infinite recursion
            try {
                const items = fs_1.default.readdirSync(dir);
                // Check if current directory has config
                if (items.includes(this.configFileName)) {
                    found.push(dir);
                    console.log(`📁 Found doc config in: ${dir}`);
                }
                // Recursively scan subdirectories
                for (const item of items) {
                    if (item.startsWith('.') && item !== '.docagent.config.json')
                        continue;
                    if (item === 'node_modules')
                        continue;
                    const itemPath = path_1.default.join(dir, item);
                    const stat = fs_1.default.statSync(itemPath);
                    if (stat.isDirectory()) {
                        scanDir(itemPath, depth + 1);
                    }
                }
            }
            catch (error) {
                // Ignore permission errors
            }
        };
        scanDir(basePath);
        return found;
    }
    // Add repository to watch list
    addRepository(repoPath) {
        const configPath = path_1.default.join(repoPath, this.configFileName);
        if (!fs_1.default.existsSync(configPath)) {
            throw new Error(`Config file not found: ${configPath}`);
        }
        const config = JSON.parse(fs_1.default.readFileSync(configPath, 'utf8'));
        // Stop existing watcher if any
        if (this.watchedRepos.has(repoPath)) {
            this.removeRepository(repoPath);
        }
        // Create file watcher
        const watchPaths = config.paths?.include || ['src/**', 'lib/**', 'components/**'];
        const watcher = chokidar.watch(watchPaths, {
            cwd: repoPath,
            ignored: config.paths?.exclude || ['node_modules/**', 'dist/**', '.git/**'],
            ignoreInitial: true,
            persistent: true
        });
        // Setup event handlers
        watcher.on('change', (filePath) => {
            console.log(`📝 File changed: ${path_1.default.join(repoPath, filePath)}`);
            this.handleFileChange(repoPath, filePath);
        });
        watcher.on('add', (filePath) => {
            console.log(`➕ File added: ${path_1.default.join(repoPath, filePath)}`);
            this.handleFileChange(repoPath, filePath);
        });
        watcher.on('unlink', (filePath) => {
            console.log(`🗑️ File deleted: ${path_1.default.join(repoPath, filePath)}`);
            this.handleFileChange(repoPath, filePath);
        });
        this.watchedRepos.set(repoPath, { path: repoPath, config, watcher });
        console.log(`👀 Started watching: ${repoPath}`);
    }
    // Remove repository from watch list
    removeRepository(repoPath) {
        const repo = this.watchedRepos.get(repoPath);
        if (repo?.watcher) {
            repo.watcher.close();
        }
        this.watchedRepos.delete(repoPath);
        console.log(`🛑 Stopped watching: ${repoPath}`);
    }
    // Handle file changes
    async handleFileChange(repoPath, filePath) {
        const repo = this.watchedRepos.get(repoPath);
        if (!repo)
            return;
        // Debounce: wait a bit before generating docs
        clearTimeout(repo.debounceTimer);
        repo.debounceTimer = setTimeout(async () => {
            try {
                console.log(`🚀 Generating docs for: ${repoPath}`);
                await this.generateDocsForRepo(repoPath, repo);
            }
            catch (error) {
                console.error(`❌ Error generating docs for ${repoPath}:`, error);
            }
        }, 2000); // 2 second debounce
    }
    // Generate documentation for a repository
    async generateDocsForRepo(repoPath, repo) {
        const originalCwd = process.cwd();
        try {
            // Change to repo directory
            process.chdir(repoPath);
            const config = repo.config;
            const currentBranch = this.getCurrentBranch(repoPath);
            const branchConfig = this.getBranchConfig(config, currentBranch);
            if (!branchConfig.generateDocs) {
                console.log(`ℹ️ Docs generation disabled for branch: ${currentBranch}`);
                return;
            }
            console.log(`📚 Generating docs for ${repoPath} (${currentBranch})`);
            await (0, generate_1.generateDocs)({
                output: 'docs',
                only: branchConfig.scope || 'architecture',
                maxFiles: branchConfig.maxFiles || 8,
                maxChars: branchConfig.maxChars || 15000,
                maxModules: branchConfig.maxModules || 3,
                language: branchConfig.language === 'vi' ? 'vi' : 'en',
                vietnamese: branchConfig.language === 'both'
            });
            console.log(`✅ Docs generated successfully for: ${repoPath}`);
        }
        finally {
            // Restore original directory
            process.chdir(originalCwd);
        }
    }
    // Get current git branch
    getCurrentBranch(repoPath) {
        try {
            const { execSync } = require('child_process');
            const branch = execSync('git branch --show-current', {
                cwd: repoPath,
                encoding: 'utf8'
            }).trim();
            return branch || 'main';
        }
        catch {
            return 'main';
        }
    }
    // Get configuration for current branch
    getBranchConfig(config, branch) {
        // Try exact match first
        if (config.branches?.[branch]) {
            return config.branches[branch];
        }
        // Try wildcard patterns
        for (const [pattern, branchConfig] of Object.entries(config.branches || {})) {
            if (pattern.includes('*')) {
                const regex = new RegExp(pattern.replace('*', '.*'));
                if (regex.test(branch)) {
                    return branchConfig;
                }
            }
        }
        // Return default config
        return config.defaultConfig || {
            generateDocs: true,
            language: 'en',
            scope: 'architecture',
            maxFiles: 5,
            maxChars: 8000
        };
    }
    // Start the server
    start() {
        this.app.listen(this.port, () => {
            console.log(`🚀 Doc Agent Server running on http://localhost:${this.port}`);
            console.log(`📊 Dashboard: http://localhost:${this.port}/dashboard`);
            // Auto-scan current directory for repositories
            const found = this.scanForRepositories(process.cwd());
            found.forEach(repoPath => {
                try {
                    this.addRepository(repoPath);
                }
                catch (error) {
                    console.error(`❌ Failed to watch ${repoPath}:`, error);
                }
            });
        });
    }
    // Stop the server
    stop() {
        // Close all watchers
        for (const repo of this.watchedRepos.values()) {
            if (repo.watcher) {
                repo.watcher.close();
            }
        }
        this.watchedRepos.clear();
    }
}
exports.DocAgentServer = DocAgentServer;
