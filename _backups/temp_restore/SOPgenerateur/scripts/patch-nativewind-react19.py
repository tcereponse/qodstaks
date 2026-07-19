import os
import glob

def patch_nativewind():
    """Patch NativeWind cssInterop pour React 19 compatibility - gère arrow function ET forwardRef"""
    
    base_paths = [
        r"node_modules\react-native-css-interop\dist\runtime\web\api.js"
    ]
    
    # Trouver toutes les instances pnpm
    pnpm_paths = glob.glob(
        r"node_modules\.pnpm\react-native-css-interop@*\node_modules\react-native-css-interop\dist\runtime\web\api.js"
    )
    
    all_paths = base_paths + pnpm_paths
    patched_count = 0
    
    for file_path in all_paths:
        if not os.path.exists(file_path):
            continue
            
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Vérifier si déjà patché
        if 'class CssInteropComponent extends react_1.Component' in content:
            print(f"⏭️  Already patched: {file_path}")
            continue
        
        patched = False
        
        # Type 1: Arrow function (anciennes versions)
        if 'const CssInteropComponent = (props) =>' in content:
            print(f"🔧 Patching arrow function version: {file_path}")
            patched = patch_arrow_function(file_path, content)
        # Type 2: forwardRef (nouvelles versions)
        elif 'react_1.forwardRef)(function CssInteropComponent' in content:
            print(f"🔧 Patching forwardRef version: {file_path}")
            patched = patch_forwardref(file_path, content)
        else:
            print(f"⚠️  Unknown pattern in: {file_path}")
            continue
        
        if patched:
            patched_count += 1
    
    print(f"\n✅ Patching complete! {patched_count} file(s) patched.")
    return patched_count > 0

def patch_arrow_function(file_path, content):
    """Patch arrow function version"""
    # Remplacer arrow function par classe
    new_content = content.replace(
        '    const CssInteropComponent = (props) => {',
        '    class CssInteropComponent extends react_1.Component {\n        render() {\n            const props = this.props;'
    )
    
    # Fermer render() et classe
    new_content = new_content.replace(
        '    CssInteropComponent.displayName',
        '        }\n    }\n    \n    CssInteropComponent.displayName'
    )
    
    # Supprimer isReactComponent
    new_content = new_content.replace(
        'CssInteropComponent.isReactComponent = false;',
        ''
    )
    
    if new_content != content:
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(new_content)
        print(f"   ✅ Patched successfully")
        return True
    
    print(f"   ❌ Patch failed - no changes made")
    return False

def patch_forwardref(file_path, content):
    """Patch forwardRef version - conversion complète en classe"""
    original_content = content
    
    # Étape 1: Remplacer l'en-tête forwardRef par classe
    new_content = content.replace(
        '    const interopComponent = (0, react_1.forwardRef)(function CssInteropComponent({ ...props }, ref) {',
        '    \n    // React 19: Use Class Component instead of forwardRef\n    class CssInteropComponent extends react_1.Component {\n        render() {\n            const props = this.props;'
    )
    
    # Étape 2: Adapter initialisation props
    new_content = new_content.replace(
        '        props = { ...props, ref };',
        '            let finalProps = { ...props };'
    )
    
    # Étape 3: Remplacer props par finalProps dans les opérations
    new_content = new_content.replace('const source = props[', 'const source = finalProps[')
    new_content = new_content.replace('delete props[', 'delete finalProps[')
    new_content = new_content.replace('assignToTarget)(props,', 'assignToTarget)(finalProps,')
    new_content = new_content.replace('delete props.cssInterop;', 'delete finalProps.cssInterop;')
    new_content = new_content.replace('baseComponent.render(props, props.ref);', 'baseComponent.render(finalProps, finalProps.ref);')
    new_content = new_content.replace('return baseComponent(props);', 'return baseComponent(finalProps);')
    new_content = new_content.replace('createElement)(baseComponent, props);', 'createElement)(baseComponent, finalProps);')
    
    # Étape 4: Fermer render() et classe
    new_content = new_content.replace(
        '    });\n    interopComponent.displayName',
        '        }\n    }\n    \n    CssInteropComponent.displayName'
    )
    
    # Étape 5: Renommer interopComponent en CssInteropComponent
    new_content = new_content.replace(
        'interopComponents.set(baseComponent, interopComponent);',
        'interopComponents.set(baseComponent, CssInteropComponent);'
    )
    new_content = new_content.replace(
        '    return interopComponent;',
        '    return CssInteropComponent;'
    )
    
    if new_content != original_content:
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(new_content)
        print(f"   ✅ Patched successfully")
        return True
    
    print(f"   ❌ Patch failed - no changes made")
    return False

if __name__ == "__main__":
    print("🔧 NativeWind React 19 Patcher - Gère arrow function ET forwardRef\n")
    success = patch_nativewind()
    exit(0 if success else 1)
