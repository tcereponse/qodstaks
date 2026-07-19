---
name: weather
description: Get current weather for any city (no API key required).
---

# Weather Skill

This skill allows the agent to check the weather using the `wttr.in` service.

## Usage
The agent can use `curl` to fetch weather information:
```bash
curl -s "wttr.in/Paris?format=3"
```

## Example
**User:** Quel temps fait-il à Paris ?
**Agent:** (Uses tool to run curl) Paris: ⛅️ +8°C
