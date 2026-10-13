#!/usr/bin/env python3
"""
Test script to verify deployment readiness
"""

import requests
import json
import os
from pathlib import Path

def test_local_deployment():
    """Test the local deployment"""
    print("🧪 Testing Portfolio Deployment Readiness\n")
    
    # Test 1: Check required files
    print("📁 Checking required files...")
    required_files = [
        "index.html", "script.js", "styles.css",
        "backend/main.py", "backend/requirements.txt",
        "vercel.json", "package.json", "README.md"
    ]
    
    for file in required_files:
        if Path(file).exists():
            print(f"   ✅ {file}")
        else:
            print(f"   ❌ {file} - MISSING!")
    
    # Test 2: Check backend API (if running)
    print("\n🔌 Testing Backend API...")
    try:
        response = requests.get("http://localhost:8001/api/health", timeout=5)
        if response.status_code == 200:
            print("   ✅ API Health Check - OK")
            
            # Test visitor counter
            try:
                response = requests.post("http://localhost:8001/api/visitors/increment", timeout=5)
                if response.status_code == 200:
                    print("   ✅ Visitor Counter - OK")
                else:
                    print("   ⚠️  Visitor Counter - Issues")
            except:
                print("   ⚠️  Visitor Counter - Could not test")
                
            # Test GitHub API
            try:
                response = requests.get("http://localhost:8001/api/github/repos", timeout=10)
                if response.status_code == 200:
                    print("   ✅ GitHub Integration - OK")
                else:
                    print("   ⚠️  GitHub Integration - Issues")
            except:
                print("   ⚠️  GitHub Integration - Could not test")
                
        else:
            print("   ❌ API Health Check - FAILED")
    except requests.exceptions.RequestException:
        print("   ⚠️  Backend not running (start with: cd backend && python main.py)")
    
    # Test 3: Check frontend (if running)
    print("\n🌐 Testing Frontend...")
    try:
        response = requests.get("http://localhost:3000", timeout=5)
        if response.status_code == 200:
            print("   ✅ Frontend Server - OK")
            if "Eyosias" in response.text:
                print("   ✅ Content Loading - OK")
            else:
                print("   ❌ Content Loading - FAILED")
        else:
            print("   ❌ Frontend Server - FAILED")
    except requests.exceptions.RequestException:
        print("   ⚠️  Frontend not running (start with: python -m http.server 3000)")
    
    # Test 4: Check assets
    print("\n🖼️  Checking Assets...")
    assets_dir = Path("assets")
    if assets_dir.exists():
        asset_count = len(list(assets_dir.glob("*")))
        print(f"   ✅ Assets directory exists ({asset_count} files)")
        
        # Check for CV
        if (assets_dir / "Eyosias-CV.pdf").exists():
            print("   ✅ CV file present")
        else:
            print("   ⚠️  CV file missing - update assets/Eyosias-CV.pdf")
    else:
        print("   ❌ Assets directory missing")
    
    # Test 5: Deployment configs
    print("\n⚙️  Checking Deployment Configs...")
    configs = {
        "vercel.json": "Vercel deployment",
        "netlify.toml": "Netlify deployment", 
        "Dockerfile": "Docker deployment",
        "package.json": "NPM/Node.js compatibility"
    }
    
    for config_file, description in configs.items():
        if Path(config_file).exists():
            print(f"   ✅ {config_file} - {description}")
        else:
            print(f"   ⚠️  {config_file} - {description} (optional)")
    
    print(f"\n🎉 Deployment readiness check complete!")
    print(f"📖 See DEPLOYMENT.md for deployment instructions")

if __name__ == "__main__":
    test_local_deployment()