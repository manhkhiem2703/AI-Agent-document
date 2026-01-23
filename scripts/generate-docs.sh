#!/bin/bash

# Auto Documentation Generator Script
# Usage: ./scripts/generate-docs.sh [branch-name]

set -e

BRANCH_NAME=${1:-$(git branch --show-current)}
CONFIG_FILE=".docagent.config.json"

echo "🚀 Generating documentation for branch: $BRANCH_NAME"

# Check if config file exists
if [[ ! -f "$CONFIG_FILE" ]]; then
    echo "⚠️ Config file not found, using default settings"
    npx @khiem_enhance/ai-doc-agent generate --only architecture --max-files 5 --max-chars 8000
    exit 0
fi

# Read config for current branch
get_config() {
    local key=$1
    local branch_key="branches.\"$BRANCH_NAME\".$key"
    local wildcard_key=""
    
    # Check for wildcard patterns
    if [[ "$BRANCH_NAME" == release/* ]]; then
        wildcard_key="branches.\"release/*\".$key"
    elif [[ "$BRANCH_NAME" == feature/* ]]; then
        wildcard_key="branches.\"feature/*\".$key"
    fi
    
    # Try exact match first, then wildcard, then default
    local value=$(jq -r "
        if .$branch_key != null then .$branch_key
        elif .$wildcard_key != null then .$wildcard_key  
        else .defaultConfig.$key
        end" "$CONFIG_FILE")
    
    echo "$value"
}

# Get configuration
GENERATE_DOCS=$(get_config "generateDocs")
LANGUAGE=$(get_config "language")
SCOPE=$(get_config "scope")
MAX_FILES=$(get_config "maxFiles")
MAX_CHARS=$(get_config "maxChars")
AUTO_COMMIT=$(get_config "autoCommit")
ONLY_CHANGED=$(get_config "onlyChanged")

echo "📋 Configuration:"
echo "  - Generate docs: $GENERATE_DOCS"
echo "  - Language: $LANGUAGE"
echo "  - Scope: $SCOPE"
echo "  - Max files: $MAX_FILES"
echo "  - Max chars: $MAX_CHARS"
echo "  - Auto commit: $AUTO_COMMIT"
echo "  - Only changed: $ONLY_CHANGED"

# Exit if docs generation is disabled
if [[ "$GENERATE_DOCS" != "true" ]]; then
    echo "ℹ️ Documentation generation disabled for this branch"
    exit 0
fi

# Build command
CMD="node dist/cli.js generate"
CMD="$CMD --only $SCOPE"
CMD="$CMD --max-files $MAX_FILES"
CMD="$CMD --max-chars $MAX_CHARS"

# Add language options
if [[ "$LANGUAGE" == "both" ]]; then
    CMD="$CMD --language en"
    GENERATE_VI=true
elif [[ "$LANGUAGE" == "vi" ]]; then
    CMD="$CMD --language vi"
    GENERATE_VI=false
else
    GENERATE_VI=false
fi

# Add since option for changed files only
if [[ "$ONLY_CHANGED" == "true" ]]; then
    CMD="$CMD --since origin/main"
fi

echo "🔧 Running: $CMD"
eval $CMD

# Generate Vietnamese version if both languages requested
if [[ "$GENERATE_VI" == "true" ]]; then
    echo "🇻🇳 Generating Vietnamese version..."
    CMD_VI="node dist/cli.js generate --only $SCOPE --max-files $MAX_FILES --max-chars $MAX_CHARS --language vi"
    
    if [[ "$ONLY_CHANGED" == "true" ]]; then
        CMD_VI="$CMD_VI --since origin/main"
    fi
    
    echo "🔧 Running: $CMD_VI"
    eval $CMD_VI
fi

# Auto commit if enabled
if [[ "$AUTO_COMMIT" == "true" ]]; then
    echo "📝 Checking for documentation changes..."
    
    if [[ -n $(git status --porcelain docs/) ]]; then
        echo "✅ Documentation changes detected, committing..."
        
        git config --local user.email "action@github.com"
        git config --local user.name "GitHub Action"
        git add docs/
        git commit -m "📚 Auto-update documentation [skip ci]

- Branch: $BRANCH_NAME
- Scope: $SCOPE
- Language: $LANGUAGE
- Generated: $(date +'%Y-%m-%d %H:%M:%S UTC')"
        
        echo "🚀 Documentation committed successfully"
    else
        echo "ℹ️ No documentation changes to commit"
    fi
fi

echo "✅ Documentation generation completed!"