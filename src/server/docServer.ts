import express from 'express';
import * as chokidar from 'chokidar';
import path from 'path';
import fs from 'fs';
import { generateDocs } from '../commands/generate';

interface RepoConfig {
  path: string;
  config: any;
  watcher?: chokidar.FSWatcher;
}

export class DocAgentServer {
  private app: express.Application;
  private port: number;
  private watchedRepos: Map<string, RepoConfig> = new Map();
  private configFileName = '.docagent.config.json';

  constructor(port: number = 3000) {
    this.app = express();
    this.port = port;
    this.setupMiddleware();
    this.setupRoutes();
  }

  private setupMiddleware() {
    this.app.use(express.json());
    this.app.use(express.static('public'));
  }

  private setupRoutes() {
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
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    });

    // Remove repository from watch
    this.app.delete('/watch/:repoId', (req, res) => {
      const repoId = decodeURIComponent(req.params.repoId);
      
      if (this.watchedRepos.has(repoId)) {
        this.removeRepository(repoId);
        res.json({ message: `Stopped watching ${repoId}` });
      } else {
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
      } catch (error: any) {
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
  private scanForRepositories(basePath: string): string[] {
    const found: string[] = [];
    
    const scanDir = (dir: string, depth: number = 0) => {
      if (depth > 3) return; // Limit depth to avoid infinite recursion
      
      try {
        const items = fs.readdirSync(dir);
        
        // Check if current directory has config
        if (items.includes(this.configFileName)) {
          found.push(dir);
          console.log(`📁 Found doc config in: ${dir}`);
        }
        
        // Recursively scan subdirectories
        for (const item of items) {
          if (item.startsWith('.') && item !== '.docagent.config.json') continue;
          if (item === 'node_modules') continue;
          
          const itemPath = path.join(dir, item);
          const stat = fs.statSync(itemPath);
          
          if (stat.isDirectory()) {
            scanDir(itemPath, depth + 1);
          }
        }
      } catch (error) {
        // Ignore permission errors
      }
    };
    
    scanDir(basePath);
    return found;
  }

  // Add repository to watch list
  public addRepository(repoPath: string) {
    const configPath = path.join(repoPath, this.configFileName);
    
    if (!fs.existsSync(configPath)) {
      throw new Error(`Config file not found: ${configPath}`);
    }

    const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    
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
      console.log(`📝 File changed: ${path.join(repoPath, filePath)}`);
      this.handleFileChange(repoPath, filePath);
    });

    watcher.on('add', (filePath) => {
      console.log(`➕ File added: ${path.join(repoPath, filePath)}`);
      this.handleFileChange(repoPath, filePath);
    });

    watcher.on('unlink', (filePath) => {
      console.log(`🗑️ File deleted: ${path.join(repoPath, filePath)}`);
      this.handleFileChange(repoPath, filePath);
    });

    this.watchedRepos.set(repoPath, { path: repoPath, config, watcher });
    console.log(`👀 Started watching: ${repoPath}`);
  }

  // Remove repository from watch list
  public removeRepository(repoPath: string) {
    const repo = this.watchedRepos.get(repoPath);
    if (repo?.watcher) {
      repo.watcher.close();
    }
    this.watchedRepos.delete(repoPath);
    console.log(`🛑 Stopped watching: ${repoPath}`);
  }

  // Handle file changes
  private async handleFileChange(repoPath: string, filePath: string) {
    const repo = this.watchedRepos.get(repoPath);
    if (!repo) return;

    // Debounce: wait a bit before generating docs
    clearTimeout((repo as any).debounceTimer);
    (repo as any).debounceTimer = setTimeout(async () => {
      try {
        console.log(`🚀 Generating docs for: ${repoPath}`);
        await this.generateDocsForRepo(repoPath, repo);
      } catch (error) {
        console.error(`❌ Error generating docs for ${repoPath}:`, error);
      }
    }, 2000); // 2 second debounce
  }

  // Generate documentation for a repository
  private async generateDocsForRepo(repoPath: string, repo: RepoConfig) {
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
      
      await generateDocs({
        output: 'docs',
        only: branchConfig.scope || 'architecture',
        maxFiles: branchConfig.maxFiles || 8,
        maxChars: branchConfig.maxChars || 15000,
        maxModules: branchConfig.maxModules || 3,
        language: branchConfig.language === 'vi' ? 'vi' : 'en',
        vietnamese: branchConfig.language === 'both'
      });

      console.log(`✅ Docs generated successfully for: ${repoPath}`);
      
    } finally {
      // Restore original directory
      process.chdir(originalCwd);
    }
  }

  // Get current git branch
  private getCurrentBranch(repoPath: string): string {
    try {
      const { execSync } = require('child_process');
      const branch = execSync('git branch --show-current', { 
        cwd: repoPath, 
        encoding: 'utf8' 
      }).trim();
      return branch || 'main';
    } catch {
      return 'main';
    }
  }

  // Get configuration for current branch
  private getBranchConfig(config: any, branch: string) {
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
  public start() {
    this.app.listen(this.port, () => {
      console.log(`🚀 Doc Agent Server running on http://localhost:${this.port}`);
      console.log(`📊 Dashboard: http://localhost:${this.port}/dashboard`);
      
      // Auto-scan current directory for repositories
      const found = this.scanForRepositories(process.cwd());
      found.forEach(repoPath => {
        try {
          this.addRepository(repoPath);
        } catch (error) {
          console.error(`❌ Failed to watch ${repoPath}:`, error);
        }
      });
    });
  }

  // Stop the server
  public stop() {
    // Close all watchers
    for (const repo of this.watchedRepos.values()) {
      if (repo.watcher) {
        repo.watcher.close();
      }
    }
    this.watchedRepos.clear();
  }
}