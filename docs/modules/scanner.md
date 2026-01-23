# scanner

## Purpose
The `scanner` module is designed to scan a project directory for source code files, read their contents, and categorize them into logical modules based on their file paths.

## Responsibilities
- **File Discovery:** Locate all relevant source files within a specified project root, excluding common ignore directories.
- **File Reading:** Read the content of files synchronously in UTF-8 encoding.
- **Module Detection:** Organize discovered files into modules according to their path structure relative to the project root.

## Main Files
- **contentReader.ts**  
  Contains the `readFile` function which synchronously reads the content of a file as a UTF-8 string.
  
- **fileScanner.ts**  
  Contains the asynchronous `scanProject` function that uses glob patterns to find all TypeScript and JavaScript files (`*.ts, *.tsx, *.js, *.jsx`) within a root directory, excluding `node_modules` and `dist` folders.
  
- **moduleDetector.ts**  
  Contains the `detectModules` function that groups files into modules based on their path. Files under `src/<module>/...` are assigned to the indicated module name; all other files default to the `"shared"` module.

## Execution Flow
1. **Scanning Files:**  
   Call `scanProject(root)` from `fileScanner.ts` with the project root path. This returns a list of absolute paths to `.ts`, `.tsx`, `.js`, and `.jsx` files, excluding common build and dependency folders.

2. **Detecting Modules:**  
   Provide the list of scanned files and the project root path to `detectModules(files, root)` from `moduleDetector.ts`. This returns an object mapping module names to arrays of file paths.  
   - If a file is under `src/<module>/...`, it is categorized under `<module>`.  
   - Files outside this pattern are grouped under the `"shared"` module.

3. **Reading File Content:**  
   Use `readFile(file)` from `contentReader.ts` to synchronously read and retrieve the textual content of a given file path as UTF-8.

## Edge Cases / Constraints
- The module detection logic assumes a directory structure where modules are direct children of the `src` directory. Files not fitting this pattern are grouped under `"shared"`.
- The file scanning excludes `node_modules` and `dist` directories but does not exclude other possible build or hidden folders unless they match those patterns.
- The file reading utility performs synchronous reads which may block if used on large files or in high-frequency scenarios.
- Only source files with extensions `.ts`, `.tsx`, `.js`, and `.jsx` are considered by the scanner.
- The implementation assumes the project uses POSIX-compatible path separators or handles Windows paths correctly via `path.sep`.