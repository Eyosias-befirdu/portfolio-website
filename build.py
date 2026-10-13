#!/usr/bin/env python3
"""
Production build script for Eyosias Befirdu Portfolio
Optimizes files for deployment
"""

import os
import shutil
import subprocess
import sys
from pathlib import Path

def main():
    """Build the portfolio for production deployment"""
    print("🚀 Building Eyosias Befirdu Portfolio for production...")
    
    # Create build directory
    build_dir = Path("build")
    if build_dir.exists():
        shutil.rmtree(build_dir)
    build_dir.mkdir()
    
    # Copy frontend files
    print("📁 Copying frontend files...")
    frontend_files = ["index.html", "script.js", "styles.css"]
    for file in frontend_files:
        if Path(file).exists():
            shutil.copy2(file, build_dir / file)
            print(f"   ✅ {file}")
    
    # Copy assets directory
    if Path("assets").exists():
        shutil.copytree("assets", build_dir / "assets")
        print("   ✅ assets/")
    
    # Copy backend
    print("📁 Copying backend...")
    if Path("backend").exists():
        shutil.copytree("backend", build_dir / "backend")
        print("   ✅ backend/")
    
    # Copy deployment configs
    print("📁 Copying deployment configs...")
    config_files = [
        "vercel.json", "netlify.toml", "Dockerfile", 
        "nginx.conf", "supervisord.conf", "package.json"
    ]
    for file in config_files:
        if Path(file).exists():
            shutil.copy2(file, build_dir / file)
            print(f"   ✅ {file}")
    
    # Create production environment file
    print("⚙️  Creating production config...")
    with open(build_dir / ".env.production", "w") as f:
        f.write("DATABASE_URL=sqlite:///./portfolio.db\n")
        f.write("GITHUB_USER=Eyosias-befirdu\n")
        f.write("PYTHON_ENV=production\n")
    
    print(f"\n✅ Build complete! Files ready in '{build_dir}' directory")
    print("\n🚀 Ready to deploy with:")
    print("   • Vercel: cd build && vercel --prod")
    print("   • Netlify: cd build && netlify deploy --prod --dir .")
    print("   • Docker: cd build && docker build -t portfolio .")
    
    return 0

if __name__ == "__main__":
    sys.exit(main())