#!/usr/bin/env python3
"""
Skill Generator Script
Generates skill structure from user specifications
"""

import os
import sys
import json
import argparse
from pathlib import Path

def generate_skill(name, description, category, scripts=None, references=None):
    """Generate a complete skill structure"""
    
    # Validate name (kebab-case)
    if not all(c.islower() or c.isdigit() or c == '-' for c in name):
        print("Error: Skill name must be kebab-case (lowercase with hyphens)")
        return False
    
    if ' ' in name or '_' in name:
        print("Error: Skill name cannot contain spaces or underscores")
        return False
    
    # Create skill directory
    skill_dir = Path(name)
    skill_dir.mkdir(exist_ok=True)
    
    # Create subdirectories
    (skill_dir / "scripts").mkdir(exist_ok=True)
    (skill_dir / "references").mkdir(exist_ok=True)
    (skill_dir / "assets").mkdir(exist_ok=True)
    
    # Generate SKILL.md
    skill_md = f"""---
name: {name}
description: {description}
---

# {name.replace('-', ' ').title()}

## Overview

[Brief description of what this skill does]

## When to Use This Skill

Use this skill when:
- User mentions [trigger phrase 1]
- User mentions [trigger phrase 2]
- User asks to [specific task]

## Instructions

### Step 1: [First Step]
[Description of first step]

### Step 2: [Second Step]
[Description of second step]

## Examples

### Example 1: [Scenario]
User says: "[Phrase user might say]"
Actions:
1. [Action 1]
2. [Action 2]
Result: [Expected outcome]

## Troubleshooting

### Error: [Common error]
Cause: [Why it happens]
Solution: [How to fix]

## Requirements

- [Requirement 1]
- [Requirement 2]

## Category

{category}
"""
    
    with open(skill_dir / "SKILL.md", "w") as f:
        f.write(skill_md)
    
    print(f"✅ Created skill: {name}")
    print(f"   Location: {skill_dir}/")
    print(f"   Files: SKILL.md, scripts/, references/, assets/")
    
    return True

def main():
    parser = argparse.ArgumentParser(description="Generate a new skill structure")
    parser.add_argument("name", help="Skill name in kebab-case")
    parser.add_argument("--description", "-d", help="Skill description")
    parser.add_argument("--category", "-c", default="general", help="Skill category")
    parser.add_argument("--interactive", "-i", action="store_true", help="Interactive mode")
    
    args = parser.parse_args()
    
    if args.interactive:
        print("\n🎯 Skill Builder - Interactive Mode\n")
        name = input("Skill name (kebab-case): ").strip()
        description = input("Description (what it does + when to use): ").strip()
        category = input("Category: ").strip() or "general"
        
        generate_skill(name, description, category)
    else:
        if not args.description:
            print("Error: --description required in non-interactive mode")
            sys.exit(1)
        
        generate_skill(args.name, args.description, args.category)

if __name__ == "__main__":
    main()
