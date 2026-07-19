---
name: windows_commands_helper
description: Automatically translates Unix/Linux commands to Windows PowerShell equivalents
category: utility
enabled: true
---

# Windows Commands Helper Skill

## Purpose

This skill provides automatic translation of Unix/Linux commands to their Windows PowerShell equivalents. It prevents command execution errors on Windows systems by ensuring all shell commands use Windows-compatible syntax.

## Critical Rules for Windows Systems

When running on Windows (detected via `process.platform === 'win32'`), you MUST use PowerShell syntax instead of Unix commands.

## Command Translation Reference

### File System Operations

#### Creating Directories

❌ **Unix (FORBIDDEN on Windows)**:
```bash
mkdir -p "path/to/dir"
mkdir "dir1" "dir2" "dir3"
```

✅ **Windows PowerShell**:
```powershell
New-Item -ItemType Directory -Force -Path "path\to\dir"

# Multiple directories (one at a time)
New-Item -ItemType Directory -Force -Path "dir1"
New-Item -ItemType Directory -Force -Path "dir2"
New-Item -ItemType Directory -Force -Path "dir3"
```

#### Copying Files/Directories

❌ **Unix (FORBIDDEN)**:
```bash
cp -r source destination
cp file1.txt file2.txt
```

✅ **Windows PowerShell**:
```powershell
Copy-Item -Path "source" -Destination "destination" -Recurse
Copy-Item -Path "file1.txt" -Destination "file2.txt"
```

#### Moving/Renaming

❌ **Unix (FORBIDDEN)**:
```bash
mv oldname newname
mv file.txt /new/path/
```

✅ **Windows PowerShell**:
```powershell
Move-Item -Path "oldname" -Destination "newname"
Move-Item -Path "file.txt" -Destination "C:\new\path\"
```

#### Deleting Files/Directories

❌ **Unix (FORBIDDEN)**:
```bash
rm -rf directory
rm file.txt
```

✅ **Windows PowerShell**:
```powershell
Remove-Item -Path "directory" -Recurse -Force
Remove-Item -Path "file.txt" -Force
```

#### Listing Files

❌ **Unix (FORBIDDEN)**:
```bash
ls -la
ls *.txt
```

✅ **Windows PowerShell**:
```powershell
Get-ChildItem -Force
Get-ChildItem -Filter "*.txt"
```

### Text Processing

#### Reading Files

❌ **Unix (FORBIDDEN)**:
```bash
cat file.txt
head -n 10 file.txt
tail -n 10 file.txt
```

✅ **Windows PowerShell**:
```powershell
Get-Content -Path "file.txt"
Get-Content -Path "file.txt" -TotalCount 10
Get-Content -Path "file.txt" -Tail 10
```

#### Writing to Files

❌ **Unix (FORBIDDEN)**:
```bash
echo "text" > file.txt
echo "text" >> file.txt
```

✅ **Windows PowerShell**:
```powershell
"text" | Out-File -FilePath "file.txt" -Encoding utf8
"text" | Out-File -FilePath "file.txt" -Append -Encoding utf8
```

#### Searching in Files

❌ **Unix (FORBIDDEN)**:
```bash
grep "pattern" file.txt
grep -r "pattern" directory/
```

✅ **Windows PowerShell**:
```powershell
Select-String -Path "file.txt" -Pattern "pattern"
Get-ChildItem -Path "directory" -Recurse | Select-String -Pattern "pattern"
```

### Process Management

#### Finding Processes

❌ **Unix (FORBIDDEN)**:
```bash
ps aux | grep node
```

✅ **Windows PowerShell**:
```powershell
Get-Process -Name "node"
Get-Process | Where-Object {$_.Name -like "*node*"}
```

#### Killing Processes

❌ **Unix (FORBIDDEN)**:
```bash
kill -9 1234
killall node
```

✅ **Windows PowerShell**:
```powershell
Stop-Process -Id 1234 -Force
Get-Process -Name "node" | Stop-Process -Force
```

### Network Operations

#### Port Checking

❌ **Unix (FORBIDDEN)**:
```bash
netstat -an | grep 3000
```

✅ **Windows PowerShell**:
```powershell
Get-NetTCPConnection -LocalPort 3000
netstat -an | findstr "3000"
```

### Environment Variables

#### Setting Variables

❌ **Unix (FORBIDDEN)**:
```bash
export VAR=value
```

✅ **Windows PowerShell**:
```powershell
$env:VAR = "value"
```

#### Reading Variables

❌ **Unix (FORBIDDEN)**:
```bash
echo $VAR
```

✅ **Windows PowerShell**:
```powershell
$env:VAR
Write-Output $env:VAR
```

## Path Separators

### Critical Rule: Use Backslashes on Windows

❌ **Unix paths (FORBIDDEN on Windows)**:
```
/home/user/project/file.txt
./relative/path
../parent/directory
```

✅ **Windows paths**:
```
C:\Users\user\project\file.txt
.\relative\path
..\parent\directory
```

**Note**: PowerShell accepts forward slashes in some contexts, but backslashes are preferred for consistency.

## Usage in Agent Responses

When you need to execute a command on Windows:

1. **Detect the platform**: Assume Windows if the user is using `opencliw` (it's a Windows-focused CLI)
2. **Translate automatically**: Convert any Unix command to its PowerShell equivalent
3. **Use full cmdlet names**: Prefer `New-Item` over `mkdir`, `Copy-Item` over `cp`, etc.
4. **Add `-Force`**: Use `-Force` flag to avoid confirmation prompts
5. **Quote paths**: Always quote paths with spaces: `"C:\Program Files\..."`

## Examples

### Creating a Project Structure

❌ **WRONG (Unix)**:
```bash
mkdir -p src/components src/utils src/services
touch src/index.js
```

✅ **CORRECT (Windows)**:
```powershell
New-Item -ItemType Directory -Force -Path "src\components"
New-Item -ItemType Directory -Force -Path "src\utils"
New-Item -ItemType Directory -Force -Path "src\services"
New-Item -ItemType File -Force -Path "src\index.js"
```

### Installing Dependencies

❌ **WRONG (Unix)**:
```bash
npm install && npm run build
```

✅ **CORRECT (Windows)**:
```powershell
npm install; npm run build
```

**Note**: Use semicolon (`;`) instead of `&&` for command chaining in PowerShell.

## Common Pitfalls

1. **Multiple arguments to `mkdir`**: PowerShell's `New-Item` doesn't accept multiple paths in one call
2. **Recursive flags**: `-r` becomes `-Recurse` in PowerShell
3. **Force flags**: `-f` becomes `-Force` in PowerShell
4. **Wildcards**: Work similarly but use PowerShell's `-Filter` or `-Include` parameters
5. **Piping**: PowerShell uses objects, not text streams

## Integration with OpenClaw

This skill is automatically loaded when OpenClaw detects a Windows system. The agent will:

1. Intercept any Unix command in the response
2. Translate it to PowerShell equivalent
3. Execute the PowerShell command instead
4. Return the result to the user

## Testing

To verify this skill is working:

```powershell
# This should create a directory without errors
New-Item -ItemType Directory -Force -Path "test_windows_skill"

# This should list the directory
Get-ChildItem -Path "test_windows_skill"

# This should delete the directory
Remove-Item -Path "test_windows_skill" -Force
```

## Troubleshooting

### Error: "Parameter binding exception"

**Cause**: Using Unix syntax like `mkdir -p "path1" "path2"`

**Solution**: Use `New-Item` with one path at a time:
```powershell
New-Item -ItemType Directory -Force -Path "path1"
New-Item -ItemType Directory -Force -Path "path2"
```

### Error: "Command not found"

**Cause**: Using Unix commands like `cp`, `mv`, `rm`

**Solution**: Use PowerShell cmdlets: `Copy-Item`, `Move-Item`, `Remove-Item`

### Error: "Access denied"

**Cause**: Missing `-Force` flag

**Solution**: Add `-Force` to bypass confirmation prompts:
```powershell
New-Item -ItemType Directory -Force -Path "protected_dir"
```

## References

- [PowerShell Documentation](https://docs.microsoft.com/en-us/powershell/)
- [PowerShell vs Bash Cheat Sheet](https://mathieubuisson.github.io/powershell-linux-bash/)
- [Windows Command Line Reference](https://ss64.com/ps/)
