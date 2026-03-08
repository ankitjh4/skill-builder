# Example Skills Reference

This file contains example skills you can use as templates or inspiration.

## Example 1: Simple TTS Skill

### SKILL.md
```yaml
---
name: hindi-tts
description: Converts text to Hindi speech using Sarvam AI. Use when user asks to "speak Hindi", "Hindi TTS", "text to speech Hindi", or wants to convert Hindi text to audio.
---

# Hindi Text-to-Speech

## Quick Start

```bash
python3 scripts/tts.py "नमस्ते" --output hello.mp3
```

## Supported Languages

- hi-IN (Hindi)
- en-IN (English)
- And 21 more Indian languages

## Options

| Parameter | Description |
|-----------|-------------|
| --language | Language code (default: hi-IN) |
| --speaker | Voice speaker name |
| --output | Output file path |
```

## Example 2: MCP-Enhanced Skill

### SKILL.md
```yaml
---
name: linear-sprint
description: Manages Linear project sprints. Use when user mentions "sprint", "Linear tasks", "create tickets", or "project planning".
metadata:
  author: Your Name
  version: 1.0.0
  mcp-server: linear
---

# Linear Sprint Management

## Prerequisites

- Linear MCP server connected
- API key configured

## Workflow

### 1. Fetch Current Sprint
Get active sprint details from Linear

### 2. Analyze Capacity
Calculate team velocity and capacity

### 3. Create Tasks
Create tasks with proper estimates and labels

## Commands

- `sprint status` - Show current sprint
- `sprint create` - Create new sprint
- `sprint plan` - Plan sprint from backlog
```

## Example 3: Multi-Service Coordination

### SKILL.md
```yaml
---
name: design-to-dev-handoff
description: Coordinates design-to-development workflow across Figma, Linear, and Slack. Use when user says "handoff design", "design specs", or "transfer to engineering".
---

# Design to Development Handoff

## Overview

This skill orchestrates the complete handoff process from design to development.

## Workflow

### Phase 1: Figma Export
1. Fetch design files from Figma
2. Export assets (icons, images, components)
3. Generate design specifications

### Phase 2: Documentation
1. Create handoff document
2. List all components and states
3. Document responsive behavior

### Phase 3: Task Creation
1. Create Linear tasks for each component
2. Attach design links to tasks
3. Assign to engineering team

### Phase 4: Notification
1. Post to Slack channel
2. Include summary and links
3. Tag relevant team members

## Error Handling

If Figma export fails:
- Check API key validity
- Verify file permissions
- Try individual asset export

If Linear task creation fails:
- Verify MCP connection
- Check rate limits
- Retry with smaller batches
```

## Example 4: Document Creation Skill

### SKILL.md
```yaml
---
name: pptx-presentation
description: Creates PowerPoint presentations from outlines. Use when user says "create presentation", "make slides", "build deck", or uploads a document for slide conversion.
---

# PowerPoint Presentation Creator

## Templates

Use templates from `assets/templates/`

## Workflow

### 1. Parse Outline
- Extract structure from input
- Identify slide types needed

### 2. Apply Template
- Match content to template sections
- Apply brand styling

### 3. Generate Slides
- Create title slide
- Create content slides
- Add speaker notes

### 4. Review
- Check formatting consistency
- Verify all content included

## Quality Checklist

Before finalizing:
- [ ] All slides have content
- [ ] Consistent styling
- [ ] No placeholder text
- [ ] Speaker notes added
- [ ] File saves correctly

## Dependencies

- python-pptx library
- Template files in assets/
```

## YAML Frontmatter Templates

### Minimal
```yaml
---
name: skill-name
description: What it does and when to use it
---
```

### With Metadata
```yaml
---
name: skill-name
description: What it does and when to use it
license: MIT
metadata:
  author: Your Name
  version: 1.0.0
  category: productivity
---
```

### With Compatibility
```yaml
---
name: skill-name
description: What it does and when to use it
compatibility: Requires Node.js 18+ and npm
metadata:
  author: Your Name
  mcp-server: service-name
---
```

## Trigger Phrase Examples

| Skill Type | Trigger Phrases |
|------------|-----------------|
| TTS | "speak", "text to speech", "convert to audio" |
| Translation | "translate to", "convert language", "in Hindi" |
| Project Management | "create task", "plan sprint", "project setup" |
| Document | "create document", "write report", "make summary" |
| Research | "research", "find information", "investigate" |
| Code | "write code", "create function", "build app" |

## Error Message Templates

```markdown
### Error: API Key Missing
Cause: No API key configured
Solution: Add API key to environment variables

### Error: Connection Failed
Cause: MCP server not connected
Solution: Verify MCP connection in settings

### Error: Rate Limited
Cause: Too many API requests
Solution: Add delay between requests, use caching
```
