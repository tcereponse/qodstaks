const fs = require('fs');
const path = require('path');

class SkillMapper {
    constructor(skillsIndexUri, skillsDir) {
        this.indexFile = skillsIndexUri;
        this.skillsDir = skillsDir;
        this.skills = [];
        this.loadIndex();
    }

    loadIndex() {
        try {
            if (fs.existsSync(this.indexFile)) {
                this.skills = JSON.parse(fs.readFileSync(this.indexFile, 'utf8'));
                console.log(`[SKILL MAPPER] Loaded ${this.skills.length} skills from index.`);
            } else {
                console.warn(`[SKILL MAPPER] Index file not found at ${this.indexFile}`);
            }
        } catch (error) {
            console.error("[SKILL MAPPER] Failed to load skills index:", error);
        }
    }

    /**
     * Finds skills that match the user prompt based on keyword matching.
     * In a more advanced version, this could use semantic search.
     */
    findRelevantSkills(prompt, limit = 5) {
        if (!prompt) return [];
        const lowerPrompt = prompt.toLowerCase();

        // Simple scoring based on description and ID
        const scored = this.skills.map(skill => {
            let score = 0;
            const id = skill.id.toLowerCase();
            const desc = (skill.description || "").toLowerCase();

            // Match ID (high priority)
            if (lowerPrompt.includes(id)) score += 10;

            // Match keywords in description
            const keywords = id.split('-');
            keywords.forEach(kw => {
                if (kw.length > 3 && lowerPrompt.includes(kw)) score += 5;
            });

            // Match description snippets
            if (desc.includes(lowerPrompt)) score += 3;

            return { ...skill, score };
        });

        return scored
            .filter(s => s.score > 0)
            .sort((a, b) => b.score - a.score)
            .slice(0, limit);
    }

    getSkillContent(skillId) {
        try {
            const skillPath = path.join(this.skillsDir, skillId, 'SKILL.md');
            if (fs.existsSync(skillPath)) {
                return fs.readFileSync(skillPath, 'utf8');
            }
        } catch (error) {
            console.error(`[SKILL MAPPER] Failed to read skill content for ${skillId}:`, error);
        }
        return null;
    }

    getSkillsIndex() {
        return this.skills;
    }
}

module.exports = SkillMapper;
