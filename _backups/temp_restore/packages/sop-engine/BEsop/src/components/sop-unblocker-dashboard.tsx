/**
 * SOP Unblocker Dashboard
 * Main interface for managing projects, running diagnostics, and viewing SOPs
 */

'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  FolderKanban,
  Scan,
  PlayCircle,
  FileText,
  Activity,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  FolderOpen,
  Plus,
} from 'lucide-react';

interface Project {
  id: string;
  name: string;
  rootPath: string;
  type: string;
  lastScanAt: string | null;
  createdAt: string;
}

interface Run {
  id: string;
  projectId: string;
  status: string;
  createdAt: string;
}

interface Sop {
  id: string;
  projectId: string;
  summary: string;
  createdAt: string;
  version: number;
}

export default function SOPUnblockerDashboard() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [runs, setRuns] = useState<Run[]>([]);
  const [sops, setSops] = useState<Sop[]>([]);
  const [loading, setLoading] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [selectedTab, setSelectedTab] = useState('projects');
  const [customPath, setCustomPath] = useState('');
  const [showPathInput, setShowPathInput] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [errorHint, setErrorHint] = useState('');

  // Load projects on mount
  useEffect(() => {
    loadProjects();
    loadRuns();
    loadSops();
  }, []);

  const loadProjects = async (rescan = false) => {
    setLoading(true);
    try {
      const url = rescan ? '/api/projects?rescan=true' : '/api/projects';
      const response = await fetch(url);
      const data = await response.json();
      if (data.success) {
        setProjects(data.data);
      }
    } catch (error) {
      console.error('Error loading projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadRuns = async () => {
    try {
      // TODO: Implement runs API
      setRuns([]);
    } catch (error) {
      console.error('Error loading runs:', error);
    }
  };

  const loadSops = async () => {
    try {
      const response = await fetch('/api/sops');
      const data = await response.json();
      if (data.success) {
        setSops(data.data);
      }
    } catch (error) {
      console.error('Error loading SOPs:', error);
    }
  };

  const handleScanProjects = async () => {
    setScanning(true);
    await loadProjects(true);
    setScanning(false);
  };

  const handleLoadCustomPath = async () => {
    if (!customPath.trim()) return;

    // Clear previous errors
    setErrorMessage('');
    setErrorHint('');

    setLoading(true);
    try {
      const response = await fetch('/api/projects/scan-single', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: customPath }),
      });

      const data = await response.json();
      if (data.success) {
        setCustomPath('');
        setShowPathInput(false);
        await loadProjects();
      } else {
        setErrorMessage(data.error?.message || 'Impossible de charger le projet');
        setErrorHint(data.error?.hint || '');
      }
    } catch (error) {
      console.error('Error loading custom path:', error);
      setErrorMessage('Erreur lors du chargement du projet');
      setErrorHint('Vérifiez le chemin et réessayez');
    } finally {
      setLoading(false);
    }
  };

  const handleRunPipeline = async (projectId: string) => {
    try {
      const response = await fetch('/api/unblock/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId }),
      });

      const data = await response.json();
      if (data.success) {
        // Refresh data after pipeline starts
        setTimeout(() => {
          loadRuns();
          loadSops();
        }, 2000);
      }
    } catch (error) {
      console.error('Error running pipeline:', error);
    }
  };

  const getProjectTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      expo: 'bg-blue-500/10 text-blue-500',
      'react-web': 'bg-cyan-500/10 text-cyan-500',
      electron: 'bg-purple-500/10 text-purple-500',
      'node-ts': 'bg-green-500/10 text-green-500',
      unknown: 'bg-gray-500/10 text-gray-500',
    };

    return colors[type] || colors.unknown;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <FolderKanban className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">SOP Unblocker</h1>
                <p className="text-sm text-muted-foreground">
                  AI-powered project debugging and SOP management
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={() => setShowPathInput(!showPathInput)}
              >
                <FolderOpen className="w-4 h-4 mr-2" />
                Charger depuis le disque
              </Button>
              <Button onClick={handleScanProjects} disabled={scanning}>
                {scanning ? (
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Scan className="w-4 h-4 mr-2" />
                )}
                Scan Projects
              </Button>
            </div>
          </div>

          {/* Custom Path Input */}
          {showPathInput && (
            <div className="mt-4 space-y-3">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={customPath}
                  onChange={(e) => setCustomPath(e.target.value)}
                  placeholder="/chemin/vers/votre/projet"
                  className="flex-1 px-4 py-2 border rounded-md bg-background text-foreground"
                  onKeyDown={(e) => e.key === 'Enter' && handleLoadCustomPath()}
                />
                <Button onClick={handleLoadCustomPath} disabled={loading || !customPath.trim()}>
                  {loading ? (
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Plus className="w-4 h-4 mr-2" />
                  )}
                  Ajouter
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setShowPathInput(false);
                    setErrorMessage('');
                    setErrorHint('');
                  }}
                >
                  Annuler
                </Button>
              </div>

              {/* Error Message */}
              {errorMessage && (
                <div className="p-3 bg-destructive/10 border border-destructive rounded-md">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="font-medium text-destructive">{errorMessage}</p>
                      {errorHint && (
                        <p className="mt-1 text-sm text-muted-foreground">{errorHint}</p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
          <TabsList>
            <TabsTrigger value="projects">Projects</TabsTrigger>
            <TabsTrigger value="runs">Pipeline Runs</TabsTrigger>
            <TabsTrigger value="sops">SOPs</TabsTrigger>
            <TabsTrigger value="logs">Logs</TabsTrigger>
          </TabsList>

          {/* Projects Tab */}
          <TabsContent value="projects" className="space-y-6">
            <div className="grid gap-4">
              {projects.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <Scan className="w-12 h-12 text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">No projects found</p>
                    <Button onClick={handleScanProjects} className="mt-4" disabled={scanning}>
                      <Scan className="w-4 h-4 mr-2" />
                      Scan for Projects
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                projects.map((project) => (
                  <Card key={project.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <CardTitle>{project.name}</CardTitle>
                            <Badge className={getProjectTypeBadge(project.type)}>
                              {project.type}
                            </Badge>
                          </div>
                          <CardDescription className="text-xs">
                            {project.rootPath}
                          </CardDescription>
                        </div>
                        <Button
                          size="sm"
                          onClick={() => handleRunPipeline(project.id)}
                          disabled={loading}
                        >
                          <PlayCircle className="w-4 h-4 mr-2" />
                          Diagnose
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Activity className="w-4 h-4" />
                          <span>Last scan: {project.lastScanAt ? new Date(project.lastScanAt).toLocaleDateString() : 'Never'}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          {/* Runs Tab */}
          <TabsContent value="runs" className="space-y-6">
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Activity className="w-12 h-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No pipeline runs yet</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Diagnose a project to start the unblocker pipeline
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          {/* SOPs Tab */}
          <TabsContent value="sops" className="space-y-6">
            <div className="grid gap-4">
              {sops.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <FileText className="w-12 h-12 text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">No SOPs created yet</p>
                    <p className="text-sm text-muted-foreground mt-2">
                      Run the pipeline on a project to generate SOPs automatically
                    </p>
                  </CardContent>
                </Card>
              ) : (
                sops.map((sop) => (
                  <Card key={sop.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <CardTitle className="text-lg">{sop.summary.slice(0, 100)}...</CardTitle>
                            <Badge variant="outline">v{sop.version}</Badge>
                          </div>
                          <CardDescription className="text-xs">
                            Created: {new Date(sop.createdAt).toLocaleString()}
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          {/* Logs Tab */}
          <TabsContent value="logs" className="space-y-6">
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <AlertTriangle className="w-12 h-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No logs available</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Run the pipeline to see real-time logs
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t py-6">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>SOP Unblocker System - AI-powered project debugging</p>
        </div>
      </footer>
    </div>
  );
}
