# cache

## Purpose
The `cache` module provides a mechanism for storing and retrieving textual content (likely documentation) on the file system. Its primary purpose is to improve performance by allowing previously generated documentation or intermediate results to be saved and later retrieved using a unique identifier, avoiding regeneration.

## Responsibilities
-   Generating unique, deterministic cache keys based on various input parameters (kind, name, file list, payload).
-   Storing content into cache files on the local file system.
-   Retrieving cached content from the file system.
-   Managing the `.ai-doc-cache` directory for storing cache files.

## Main Files
-   `src/cache/docCache.ts`: Contains all functions related to cache key generation, reading from, and writing to the cache.

## Execution Flow

1.  **Generate Cache Key (`getCacheKey`)**:
    *   To interact with the cache (read or write), a unique key must first be generated.
    *   The `getCacheKey` function takes an object with `kind` (e.g., "architecture", "module"), `name`, `fileList` (a string representing relevant files), and `payload` (additional arbitrary data contributing to uniqueness).
    *   These parts are concatenated into a single string, and a SHA-1 hash is computed to produce a compact, deterministic cache key.

2.  **Read from Cache (`readCache`)**:
    *   To retrieve cached content, the `readCache` function is called with a `key` (obtained from `getCacheKey`).
    *   It constructs the full path to the potential cache file within the `.ai-doc-cache` directory (e.g., `.ai-doc-cache/<key>.md`).
    *   It checks if the file exists using `fs.existsSync`.
    *   If the file exists, its content is read as a UTF-8 string and returned.
    *   If the file does not exist, `null` is returned.

3.  **Write to Cache (`writeCache`)**:
    *   To store new content, the `writeCache` function is called with a `key` and the `content` to be cached.
    *   It first ensures that the `.ai-doc-cache` directory exists at the root of the project, creating it recursively if it does not.
    *   The provided `content` is then written as a UTF-8 string to the file specified by the key within the cache directory (e.g., `.ai-doc-cache/<key>.md`).

## Edge Cases / Constraints
-   **Cache Directory Access**: The module assumes the necessary file system permissions to create and write files within the `.ai-doc-cache` directory in the current working directory.
-   **File Naming Convention**: Cache files are always stored with a `.md` extension, e.g., `<key>.md`. This implies that the cached content is expected to be Markdown, though the module itself simply handles it as a string.
-   **Hash Collisions**: The module relies on SHA-1 for key generation. While highly improbable for typical use, theoretical hash collisions could lead to different inputs mapping to the same cache file. The current implementation does not explicitly mitigate this.
-   **Cache Invalidation**: The module does not provide built-in mechanisms for cache invalidation (e.g., time-based expiry or explicit deletion of entries). Cache invalidation is implicitly handled by generating a new key if any of the `parts` used in `getCacheKey` change.
-   **Error Handling**: Basic file system errors (e.g., permissions issues during directory creation or file writing/reading) are not explicitly caught or re-thrown by this module, relying on Node.js's default error handling for file system operations.
-   **`fileList` and `payload` Types**: The `fileList` and `payload` parameters for `getCacheKey` are expected to be strings. If complex objects or arrays need to influence the cache key, they must be deterministically stringified before being passed to `getCacheKey`.