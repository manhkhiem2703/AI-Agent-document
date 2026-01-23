# 📚 Auto Documentation System

Hệ thống tự động tạo tài liệu cho project sử dụng AI và GitHub Actions.

## 🚀 Tính năng

- ✅ Tự động tạo docs khi push code
- 🌍 Hỗ trợ đa ngôn ngữ (English/Vietnamese)  
- 🔧 Cấu hình linh hoạt theo branch
- 📄 Deploy tự động lên GitHub Pages
- 🧠 Cache thông minh để tối ưu performance
- 📝 Comment tự động trên Pull Request

## 📋 Cấu hình theo Branch

### Main Branch
- **Scope**: Full documentation (architecture + modules)
- **Language**: Both English & Vietnamese
- **Auto-commit**: ✅ Enabled
- **Deploy**: ✅ GitHub Pages

### Develop Branch  
- **Scope**: Architecture only
- **Language**: Vietnamese
- **Auto-commit**: ✅ Enabled
- **Deploy**: ❌ Disabled

### Release Branches (`release/*`)
- **Scope**: Full documentation
- **Language**: Both English & Vietnamese
- **Auto-commit**: ✅ Enabled
- **Deploy**: ❌ Disabled

### Feature Branches (`feature/*`)
- **Scope**: Modules only
- **Language**: English
- **Auto-commit**: ❌ Disabled (PR comment only)
- **Only changed files**: ✅ Enabled

## 🛠️ Setup

### 1. Thêm GitHub Secrets

Vào `Settings > Secrets and variables > Actions` và thêm:

```
GEMINI_API_KEY=your_gemini_api_key_here
```

### 2. Enable GitHub Pages

1. Vào `Settings > Pages`
2. Source: `GitHub Actions`
3. Save

### 3. Cấu hình Branch Protection (Optional)

Để đảm bảo docs luôn được tạo:

1. Vào `Settings > Branches`
2. Add rule cho `main` branch
3. Require status checks: `generate-docs`

## 📁 Cấu trúc File

```
.github/workflows/
├── docs-generate.yml    # Tự động tạo docs
└── deploy-docs.yml      # Deploy lên GitHub Pages

scripts/
└── generate-docs.sh     # Script tạo docs theo config

.docagent.config.json    # Cấu hình theo branch
docs/                    # Thư mục chứa docs được tạo
├── architecture.md      # Tài liệu kiến trúc (EN)
├── architecture.vi.md   # Tài liệu kiến trúc (VI)
└── modules/            # Tài liệu modules
    ├── module1.md
    └── module1.vi.md
```

## 🎯 Cách sử dụng

### Tự động (Khuyến nghị)
Chỉ cần push code lên branch được cấu hình, docs sẽ tự động được tạo.

### Thủ công
```bash
# Tạo docs cho branch hiện tại
./scripts/generate-docs.sh

# Tạo docs cho branch cụ thể  
./scripts/generate-docs.sh main

# Tạo docs thủ công với options
npx @khiem_enhance/ai-doc-agent generate --only architecture --vietnamese
```

## 🔧 Tùy chỉnh Config

Sửa file `.docagent.config.json` để thay đổi cấu hình:

```json
{
  "branches": {
    "your-branch": {
      "generateDocs": true,
      "language": "both",     // "en" | "vi" | "both"
      "scope": "all",         // "architecture" | "modules" | "all"  
      "maxFiles": 10,
      "maxChars": 20000,
      "autoCommit": true,
      "deployToPages": false
    }
  }
}
```

## 📖 Xem Documentation

- **GitHub Pages**: https://your-username.github.io/your-repo
- **Raw files**: Trong thư mục `docs/`

## 🐛 Troubleshooting

### Lỗi API Key
```bash
# Kiểm tra API key
npx @khiem_enhance/ai-doc-agent doctor
```

### Lỗi Permission
Đảm bảo workflow có quyền write:
```yaml
permissions:
  contents: write
  pages: write
```

### Docs không được tạo
1. Kiểm tra branch có trong config không
2. Kiểm tra paths trigger có đúng không
3. Xem logs trong Actions tab

## 🤝 Contributing

1. Fork repo
2. Tạo feature branch
3. Push code (docs sẽ tự động tạo)
4. Tạo Pull Request
5. Xem docs preview trong PR comment

---

*Powered by AI Doc Agent & GitHub Actions* 🤖