import os
import shutil
from pathlib import Path

ROOT_DIR = r"e:\Qodstaks"

# Dossiers spécifiques à la racine qui peuvent prendre beaucoup de place
ROOT_DIRS_TO_DELETE = [
    ".pnpm-store",
    "node_modules",
    "_backups",
    "staks-build"
]

# Noms de dossiers générés (caches et builds) à chercher dans les sous-projets
COMMON_CACHE_DIRS = [
    "node_modules",
    "dist",
    "build",
    ".next",
    ".turbo",
    "out",
    "coverage",
    ".cache"
]

# Dossiers principaux dans lesquels on va chercher des sous-projets
WORKSPACES = [
    "apps",
    "packages",
    "services",
    "projects",
    "templates",
    "uiuxqodstaks"
]

def get_size(path):
    total_size = 0
    if os.path.isfile(path):
        total_size = os.path.getsize(path)
    elif os.path.isdir(path):
        for dirpath, _, filenames in os.walk(path):
            for f in filenames:
                fp = os.path.join(dirpath, f)
                if not os.path.islink(fp):
                    try:
                        total_size += os.path.getsize(fp)
                    except:
                        pass
    return total_size

def format_size(size_bytes):
    if size_bytes < 1024 * 1024:
        return f"{size_bytes / 1024:.2f} KB"
    elif size_bytes < 1024 * 1024 * 1024:
        return f"{size_bytes / (1024 * 1024):.2f} MB"
    else:
        return f"{size_bytes / (1024 * 1024 * 1024):.2f} GB"

def main():
    print(f"=== Analyse du projet {ROOT_DIR} en cours... ===")
    root_path = Path(ROOT_DIR)
    
    if not root_path.exists():
        print(f"Erreur : Le dossier {ROOT_DIR} est introuvable.")
        return

    to_delete_paths = []
    total_freed = 0
    
    # 1. Vérifier les gros dossiers à la racine
    for d in ROOT_DIRS_TO_DELETE:
        target = root_path / d
        if target.exists() and target.is_dir():
            size = get_size(target)
            to_delete_paths.append((target, size, f"Racine: {d}"))
            total_freed += size
            
    # 2. Chercher dans les sous-projets (monorepo)
    for workspace in WORKSPACES:
        workspace_path = root_path / workspace
        if workspace_path.exists() and workspace_path.is_dir():
            for sub_project in workspace_path.iterdir():
                if sub_project.is_dir():
                    # Chercher les dossiers de cache dans ce sous-projet
                    for cache_dir in COMMON_CACHE_DIRS:
                        target = sub_project / cache_dir
                        if target.exists() and target.is_dir():
                            size = get_size(target)
                            to_delete_paths.append((target, size, f"Sous-projet: {workspace}/{sub_project.name}/{cache_dir}"))
                            total_freed += size

    if not to_delete_paths:
        print("Aucun dossier lourd ou cache n'a été trouvé. Votre espace est déjà propre !")
        return

    print("\nÉléments trouvés et prêts à être supprimés :")
    for path, size, reason in sorted(to_delete_paths, key=lambda x: x[1], reverse=True):
        print(f" - {reason} : {format_size(size)}")
        
    print(f"\nVous allez libérer un total estimé de : {format_size(total_freed)}")
    print("NOTE : Ces dossiers se recréeront automatiquement (et proprement) la prochaine fois que vous ferez 'pnpm install' ou une compilation.")
    
    confirm = input("\nVoulez-vous supprimer tous ces éléments ? (o/N) : ")
    if confirm.lower() == 'o':
        for path, _, _ in to_delete_paths:
            try:
                shutil.rmtree(path)
                print(f"Supprimé avec succès : {path}")
            except Exception as e:
                print(f"Erreur lors de la suppression de {path}: {e}")
        print("\nNettoyage de Qodstaks terminé ! Vous avez récupéré beaucoup d'espace.")
    else:
        print("Opération annulée.")

if __name__ == '__main__':
    main()
