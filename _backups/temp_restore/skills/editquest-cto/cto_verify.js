
const fs = require('fs');
const path = require('path');

/**
 * EditQuest CTO - Project Rigor Auditor
 */
function auditProject(projectPath) {
    console.log(`\n--- [EDITQUEST CTO] AUDITING PROJECT: ${path.basename(projectPath)} ---`);

    const checks = [
        { file: 'BLUEPRINT.md', msg: 'Blueprint Source of Truth' },
        { file: 'LLMDOC.md', msg: 'AI Development Standard' },
        { file: 'TASK.md', msg: 'Task Tracking' },
        { file: '.tiger/PULSE.md', msg: 'Project Tactical Memory' },
        { file: '.tiger/SKILLS_MAP.md', msg: 'Skill Routing Map' }
    ];

    let score = 0;
    checks.forEach(check => {
        const fullPath = path.join(projectPath, check.file);
        if (fs.existsSync(fullPath)) {
            console.log(`✅ [PASS] ${check.msg} found.`);
            score++;
        } else {
            console.log(`❌ [FAIL] ${check.msg} MISSING.`);
        }
    });

    console.log(`\n--- RIGOR SCORE: ${score}/${checks.length} ---`);
    if (score < checks.length) {
        console.log("⚠️ [WARNING] Project does not meet the NUCLEAR standard. Complete missing documents.");
    } else {
        console.log("🚀 [SUCCESS] Project is fully compliant with the CTO Master Vision.");
    }
}

// Simple CLI usage
const target = process.argv[2] || process.cwd();
auditProject(target);
