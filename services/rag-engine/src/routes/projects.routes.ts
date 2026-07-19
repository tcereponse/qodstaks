import { Router } from 'express';
import { projectService } from '../services/project.service';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();

// Create Project
router.post('/', asyncHandler(async (req, res) => {
    const project = await projectService.createProject(req.body);
    res.status(201).json(project);
}));

// List Projects
router.get('/', asyncHandler(async (_req, res) => {
    const projects = await projectService.listProjects();
    res.json(projects);
}));

// Add Knowledge
router.post('/:id/knowledge', asyncHandler(async (req, res) => {
    const { content, kind, metadata } = req.body;
    await projectService.addKnowledge(req.params.id, content, kind, metadata);
    res.json({ success: true });
}));

// Generate Artifact
router.post('/:id/artifacts', asyncHandler(async (req, res) => {
    const { type, prompt, options } = req.body;
    const artifact = await projectService.generateArtifact(req.params.id, type, prompt, options);
    res.json(artifact);
}));

// Poll Artifacts
router.get('/:id/artifacts', asyncHandler(async (req, res) => {
    const { status } = req.query;
    if (status === 'ready') {
        const artifacts = await projectService.getReadyArtifacts(req.params.id);
        res.json({ items: artifacts });
    } else {
        res.status(400).json({ error: 'Only status=ready is supported for now' });
    }
}));

// Sync/Mark as synced (for agent to confirm)
router.patch('/:id/artifacts/:artifactId/synced', asyncHandler(async (req, res) => {
    await projectService.markArtifactAsSynced(req.params.artifactId);
    res.json({ success: true });
}));

export default router;
