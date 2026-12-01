'use client';

import * as React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { ITokenPayload } from '@/lib/auth/jwt';
import type { ITaskItemDTO } from '@/lib/admin/types';
import TaskKanbanBoard, { KanbanStatus } from '@/components/admin/TaskKanbanBoard';
import TaskFormDialog from '@/components/admin/TaskFormDialog';
import TaskEditDialog, { TaskUpdatePayload } from '@/components/admin/TaskEditDialog';
import ArchivedTasksModal from '@/components/admin/ArchivedTasksModal';
import TaskDiscussionDrawer from '@/components/admin/TaskDiscussionDrawer';
import { DZFButton, ArchiveIcon } from '@/components';
import { RefreshIcon } from '@/components/ui/DZFIcons';
import { dzfColors } from '@/theme/colors';
import { useVisibilityFocusSync } from '@/lib/sync/useVisibilityFocusSync';
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';

interface TasksWorkspaceClientProps {
  user: ITokenPayload;
  initialTasks: ITaskItemDTO[];
}

export default function TasksWorkspaceClient({
  user,
  initialTasks,
}: TasksWorkspaceClientProps) {
  const [tasks, setTasks] = React.useState<ITaskItemDTO[]>(initialTasks);
  const [archivedTasks, setArchivedTasks] = React.useState<ITaskItemDTO[]>([]);
  const [isCreateOpen, setIsCreateOpen] = React.useState(false);
  const [isArchiveOpen, setIsArchiveOpen] = React.useState(false);
  const [loadingArchived, setLoadingArchived] = React.useState(false);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [selectedEditTask, setSelectedEditTask] = React.useState<ITaskItemDTO | null>(null);
  const [selectedDiscussionTask, setSelectedDiscussionTask] = React.useState<ITaskItemDTO | null>(null);
  const [errorAlert, setErrorAlert] = React.useState<string | null>(null);

  // Fetch archived tasks
  const fetchArchivedTasks = React.useCallback(async () => {
    try {
      setLoadingArchived(true);
      const res = await fetch('/api/admin/tasks?status=archived&limit=100');
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.tasks)) {
          setArchivedTasks(data.tasks);
        }
      }
    } catch (err) {
      console.warn('Failed to load archived tasks:', err);
    } finally {
      setLoadingArchived(false);
    }
  }, []);

  React.useEffect(() => {
    fetchArchivedTasks();
  }, [fetchArchivedTasks]);

  // Sync active operational tasks on explicit Refresh or throttled tab focus
  const fetchRemoteTasks = React.useCallback(
    async (force = false) => {
      if (!force) {
        if (typeof document !== 'undefined' && document.hidden) return;
        if (selectedEditTask || isCreateOpen || isArchiveOpen) return;
      }

      try {
        if (force) setIsRefreshing(true);
        const res = await fetch('/api/admin/tasks?limit=100');
        if (res.ok) {
          const data = await res.json();
          if (data.success && Array.isArray(data.tasks)) {
            setTasks((prev) => {
              const hasChanged = JSON.stringify(prev) !== JSON.stringify(data.tasks);
              return hasChanged ? data.tasks : prev;
            });

            if (selectedDiscussionTask) {
              const updatedCurrent = data.tasks.find(
                (t: ITaskItemDTO) => t.id === selectedDiscussionTask.id
              );
              if (
                updatedCurrent &&
                JSON.stringify(updatedCurrent) !== JSON.stringify(selectedDiscussionTask)
              ) {
                setSelectedDiscussionTask(updatedCurrent);
              }
            }
          }
        }
      } catch (err) {
        console.warn('Task sync warning:', err);
      } finally {
        if (force) setIsRefreshing(false);
      }
    },
    [selectedEditTask, isCreateOpen, isArchiveOpen, selectedDiscussionTask]
  );

  useVisibilityFocusSync(
    () => void fetchRemoteTasks(false),
    {
      enabled: !selectedEditTask && !isCreateOpen && !isArchiveOpen,
      cooldownMs: 60_000,
    }
  );

  const handleUpdateTaskStatus = async (id: string, newStatus: KanbanStatus) => {
    try {
      const res = await fetch(`/api/admin/tasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorAlert(data.error || 'Failed to update task status');
        return;
      }
      if (newStatus === 'archived') {
        // Remove from active lanes and refresh archive retention list
        setTasks((prev) => prev.filter((t) => t.id !== id));
        fetchArchivedTasks();
      } else {
        setTasks((prev) =>
          prev.map((t) => (t.id === id ? { ...t, status: newStatus } : t))
        );
      }
    } catch (err) {
      console.error('Failed to update task status:', err);
      setErrorAlert(err instanceof Error ? err.message : 'Network error updating task status');
    }
  };

  const handleRestoreArchivedTask = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/tasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'completed' }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        const msg = data.error || 'Failed to restore task';
        setErrorAlert(msg);
        throw new Error(msg);
      }
      if (data.task) {
        setTasks((prev) => [data.task, ...prev.filter((t) => t.id !== id)]);
        setArchivedTasks((prev) => prev.filter((t) => t.id !== id));
      }
    } catch (err) {
      console.error('Failed to restore task:', err);
      throw err;
    }
  };

  const handleDeleteTask = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/tasks/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok || !data.success) {
        const msg = data.error || 'Failed to delete task';
        setErrorAlert(msg);
        throw new Error(msg);
      }
      setTasks((prev) => prev.filter((t) => t.id !== id));
      setArchivedTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      console.error('Failed to delete task:', err);
      throw err;
    }
  };

  const handleCreateTask = async (taskData: {
    title: string;
    description?: string;
    priority: 'low' | 'medium' | 'high';
    isPrivate?: boolean;
    dueDate?: string;
    assignedToUsername: string;
    assignedToName: string;
  }) => {
    const res = await fetch('/api/admin/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(taskData),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || 'Failed to create task');
    }
    if (data.task) {
      setTasks((prev) => [data.task, ...prev]);
    }
    setIsCreateOpen(false);
  };

  const handleSaveEditedTask = async (taskId: string, payload: TaskUpdatePayload) => {
    const res = await fetch(`/api/admin/tasks/${taskId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || 'Failed to update task');
    }
    if (data.task) {
      if (data.task.status === 'archived') {
        setTasks((prev) => prev.filter((t) => t.id !== taskId));
        fetchArchivedTasks();
      } else {
        setTasks((prev) => prev.map((t) => (t.id === taskId ? data.task : t)));
      }
    }
    setSelectedEditTask(null);
  };

  const handleAddComment = async (taskId: string, text: string) => {
    const res = await fetch(`/api/admin/tasks/${taskId}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || 'Failed to post note');
    }
    if (data.task) {
      setTasks((prev) => prev.map((t) => (t.id === taskId ? data.task : t)));
      setSelectedDiscussionTask(data.task);
    }
  };

  const handleDeleteComment = async (taskId: string, commentId: string) => {
    const res = await fetch(`/api/admin/tasks/${taskId}/comments/${commentId}`, {
      method: 'DELETE',
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || 'Failed to delete note');
    }
    if (data.task) {
      setTasks((prev) => prev.map((t) => (t.id === taskId ? data.task : t)));
      setSelectedDiscussionTask(data.task);
    }
  };

  const canManage =
    user.role === 'admin' ||
    user.role === 'ima' ||
    user.role === 'country_manager';

  return (
    <Box sx={{ maxWidth: 1400, mx: 'auto', p: { xs: 2, md: 3.5 } }}>
        {/* Breadcrumb & Header Title */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Workspace
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                /
              </Typography>
              <Typography variant="caption" sx={{ color: dzfColors.navy[900], fontWeight: 700 }}>
                Task Board
              </Typography>
            </Box>
            <Typography variant="h5" sx={{ fontWeight: 900, color: dzfColors.navy[900], letterSpacing: '-0.5px' }}>
              Operational Staff Tasks Board
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
              Track institutional tasks, maintenance, and collaborative assignments across workflow lanes.
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
            <DZFButton
              variant="secondary"
              size="small"
              onClick={() => void fetchRemoteTasks(true)}
              disabled={isRefreshing}
              startIcon={<RefreshIcon size={15} />}
              sx={{ fontWeight: 700 }}
            >
              {isRefreshing ? 'Refreshing...' : 'Refresh'}
            </DZFButton>

            <DZFButton
              variant="secondary"
              onClick={() => {
                setIsArchiveOpen(true);
                fetchArchivedTasks();
              }}
              startIcon={<ArchiveIcon size={16} />}
              sx={{ fontWeight: 700 }}
            >
              Archived Tasks {archivedTasks.length > 0 ? `(${archivedTasks.length})` : ''}
            </DZFButton>

            <DZFButton
              variant="primary"
              onClick={() => setIsCreateOpen(true)}
              sx={{ fontWeight: 700 }}
            >
              + Create Task
            </DZFButton>
          </Box>
        </Box>

        {/* 3-Column Drag-and-Drop Kanban Board */}
        <TaskKanbanBoard
          tasks={tasks}
          onUpdateStatus={handleUpdateTaskStatus}
          onEditTask={(task) => setSelectedEditTask(task)}
          onDeleteTask={handleDeleteTask}
          onOpenDiscussion={(task) => setSelectedDiscussionTask(task)}
          canManage={canManage}
          currentUsername={user.username}
        />

        {/* Create Task Dialog */}
        <TaskFormDialog
          open={isCreateOpen}
          onClose={() => setIsCreateOpen(false)}
          onSubmit={handleCreateTask}
          currentUser={user}
        />

        {/* Edit Task Dialog */}
        <TaskEditDialog
          open={Boolean(selectedEditTask)}
          task={selectedEditTask}
          onClose={() => setSelectedEditTask(null)}
          onSubmit={handleSaveEditedTask}
          currentUser={user}
        />

        {/* Archived Tasks Drawer / Modal */}
        <ArchivedTasksModal
          open={isArchiveOpen}
          onClose={() => setIsArchiveOpen(false)}
          tasks={archivedTasks}
          loading={loadingArchived}
          onRestoreTask={handleRestoreArchivedTask}
          onDeleteTask={handleDeleteTask}
          currentUsername={user.username}
          canManage={canManage}
        />

        {/* Task Discussion & Operational Notes Drawer */}
        <TaskDiscussionDrawer
          open={Boolean(selectedDiscussionTask)}
          task={selectedDiscussionTask}
          onClose={() => setSelectedDiscussionTask(null)}
          currentUsername={user.username}
          currentUserRole={user.role}
          onAddComment={handleAddComment}
          onDeleteComment={handleDeleteComment}
        />

        {/* Action Error Notification */}
        <Snackbar
          open={Boolean(errorAlert)}
          autoHideDuration={6000}
          onClose={() => setErrorAlert(null)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert
            onClose={() => setErrorAlert(null)}
            severity="error"
            variant="filled"
            sx={{ width: '100%', borderRadius: 2, fontWeight: 700 }}
          >
            {errorAlert}
          </Alert>
        </Snackbar>
      </Box>
  );
}

