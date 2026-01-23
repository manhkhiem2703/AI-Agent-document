#!/usr/bin/env node
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const docServer_1 = require("./docServer");
const commander_1 = require("commander");
const program = new commander_1.Command();
program
    .name('doc-agent-server')
    .description('Local documentation generation server')
    .version('1.0.0');
program
    .command('start')
    .option('-p, --port <port>', 'Server port', '3000')
    .option('-s, --scan <path>', 'Auto-scan path for repositories', process.cwd())
    .description('Start the documentation server')
    .action(async (options) => {
    const port = parseInt(options.port);
    const server = new docServer_1.DocAgentServer(port);
    // Handle graceful shutdown
    process.on('SIGINT', () => {
        console.log('\n🛑 Shutting down Doc Agent Server...');
        server.stop();
        process.exit(0);
    });
    process.on('SIGTERM', () => {
        console.log('\n🛑 Shutting down Doc Agent Server...');
        server.stop();
        process.exit(0);
    });
    server.start();
});
program
    .command('scan')
    .argument('[path]', 'Path to scan for repositories', process.cwd())
    .description('Scan for repositories with doc config')
    .action((scanPath) => {
    console.log(`🔍 Scanning ${scanPath} for repositories...`);
    const fs = require('fs');
    const path = require('path');
    const scanDir = (dir, depth = 0) => {
        const found = [];
        if (depth > 3)
            return found;
        try {
            const items = fs.readdirSync(dir);
            if (items.includes('.docagent.config.json')) {
                found.push(dir);
                console.log(`📁 Found: ${dir}`);
            }
            for (const item of items) {
                if (item.startsWith('.') && item !== '.docagent.config.json')
                    continue;
                if (item === 'node_modules')
                    continue;
                const itemPath = path.join(dir, item);
                const stat = fs.statSync(itemPath);
                if (stat.isDirectory()) {
                    found.push(...scanDir(itemPath, depth + 1));
                }
            }
        }
        catch (error) {
            // Ignore permission errors
        }
        return found;
    };
    const found = scanDir(scanPath);
    console.log(`\n✅ Found ${found.length} repositories with doc config`);
    if (found.length > 0) {
        console.log('\n🚀 To start watching these repositories, run:');
        console.log('  doc-agent-server start');
    }
});
program
    .command('init')
    .argument('[path]', 'Repository path', process.cwd())
    .description('Initialize doc config in a repository')
    .action((repoPath) => {
    const fs = require('fs');
    const path = require('path');
    const configPath = path.join(repoPath, '.docagent.config.json');
    if (fs.existsSync(configPath)) {
        console.log('⚠️ Config file already exists');
        return;
    }
    const defaultConfig = {
        branches: {
            main: {
                generateDocs: true,
                language: "both",
                scope: "all",
                maxFiles: 10,
                maxChars: 20000,
                autoCommit: true,
                deployToPages: true
            },
            develop: {
                generateDocs: true,
                language: "vi",
                scope: "architecture",
                maxFiles: 8,
                maxChars: 15000,
                autoCommit: true,
                deployToPages: false
            },
            "feature/*": {
                generateDocs: true,
                language: "en",
                scope: "modules",
                maxFiles: 5,
                maxChars: 10000,
                autoCommit: false,
                deployToPages: false,
                onlyChanged: true
            }
        },
        defaultConfig: {
            generateDocs: true,
            language: "en",
            scope: "architecture",
            maxFiles: 5,
            maxChars: 8000,
            autoCommit: false,
            deployToPages: false
        },
        ai: {
            provider: "gemini",
            model: "gemini-2.5-flash"
        },
        paths: {
            include: [
                "src/**",
                "lib/**",
                "components/**",
                "pages/**",
                "utils/**",
                "services/**"
            ],
            exclude: [
                "node_modules/**",
                "dist/**",
                "build/**",
                "*.test.*",
                "*.spec.*"
            ]
        }
    };
    fs.writeFileSync(configPath, JSON.stringify(defaultConfig, null, 2));
    console.log(`✅ Created config file: ${configPath}`);
    console.log('\n🚀 To start watching this repository, run:');
    console.log('  doc-agent-server start');
});
if (require.main === module) {
    program.parse();
}
