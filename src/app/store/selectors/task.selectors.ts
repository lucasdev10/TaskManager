/**
 * Task Selectors - Memoized State Selectors com NgRx
 *
 * Conceitos aplicados:
 * - Memoization: Cache de resultados para performance
 * - Reselect Pattern: Seletores compostos e reutilizáveis
 * - Derived State: Estado derivado de outros estados
 * - Pure Functions: Seletores como funções puras
 * - Performance Optimization: Evita recálculos desnecessários
 */

import { createSelector, createFeatureSelector } from '@ngrx/store';
import { TaskState, AppState } from '../models/app-state.interface';
import { Task, TaskStatus, TaskPriority, TaskFilters, PaginationParams } from '../../core/models';

/**
 * Feature Selector para o estado de tasks
 *
 * Ponto de entrada para todos os seletores de task
 */
export const selectTaskState = createFeatureSelector<TaskState>('tasks');

/**
 * Seletores básicos - Acessam propriedades diretas do estado
 */
export const selectTaskEntities = createSelector(
  selectTaskState,
  (state: TaskState) => state.entities
);

export const selectTaskIds = createSelector(
  selectTaskState,
  (state: TaskState) => state.ids
);

export const selectSelectedTaskId = createSelector(
  selectTaskState,
  (state: TaskState) => state.selectedTaskId
);

export const selectTaskFilters = createSelector(
  selectTaskState,
  (state: TaskState) => state.filters
);

export const selectTaskPagination = createSelector(
  selectTaskState,
  (state: TaskState) => state.pagination
);

export const selectTaskTotalCount = createSelector(
  selectTaskState,
  (state: TaskState) => state.totalCount
);

export const selectTaskLoading = createSelector(
  selectTaskState,
  (state: TaskState) => state.isLoading
);

export const selectTaskError = createSelector(
  selectTaskState,
  (state: TaskState) => state.error
);

export const selectTaskLastUpdated = createSelector(
  selectTaskState,
  (state: TaskState) => state.lastUpdated
);

/**
 * Seletores derivados - Computam valores baseados no estado
 *
 * Demonstra memoization: só recalcula quando dependências mudam
 */

// Todas as tasks como array
export const selectAllTasks = createSelector(
  selectTaskEntities,
  selectTaskIds,
  (entities: Record<string, Task>, ids: string[]) => ids.map((id: string) => entities[id])
);

// Task selecionada
export const selectSelectedTask = createSelector(
  selectTaskEntities,
  selectSelectedTaskId,
  (entities: Record<string, Task>, selectedId: string | null) => selectedId ? entities[selectedId] || null : null
);

// Tasks filtradas (aplicando filtros ativos)
export const selectFilteredTasks = createSelector(
  selectAllTasks,
  selectTaskFilters,
  (tasks: Task[], filters: Partial<TaskFilters>) => {
    if (!filters || Object.keys(filters).length === 0) {
      return tasks;
    }

    return tasks.filter((task: Task) => {
      // Filtro por status
      if (filters.status?.length && !filters.status.includes(task.status)) {
        return false;
      }

      // Filtro por prioridade
      if (filters.priority?.length && !filters.priority.includes(task.priority)) {
        return false;
      }

      // Filtro por assignee
      if (filters.assignedTo?.length) {
        if (!task.assignedTo || !filters.assignedTo.includes(task.assignedTo)) {
          return false;
        }
      }

      // Filtro por tags
      if (filters.tags?.length) {
        const hasMatchingTag = filters.tags.some((tag: string) =>
          task.tags.includes(tag)
        );
        if (!hasMatchingTag) {
          return false;
        }
      }

      // Filtro por data de vencimento
      if (filters.dueDateFrom && task.dueDate) {
        if (new Date(task.dueDate) < new Date(filters.dueDateFrom)) {
          return false;
        }
      }

      if (filters.dueDateTo && task.dueDate) {
        if (new Date(task.dueDate) > new Date(filters.dueDateTo)) {
          return false;
        }
      }

      // Filtro por busca textual
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        const matchesTitle = task.title.toLowerCase().includes(searchLower);
        const matchesDescription = task.description.toLowerCase().includes(searchLower);

        if (!matchesTitle && !matchesDescription) {
          return false;
        }
      }

      return true;
    });
  }
);

// Tasks ordenadas (aplicando ordenação)
export const selectSortedTasks = createSelector(
  selectFilteredTasks,
  selectTaskPagination,
  (tasks: Task[], pagination: PaginationParams) => {
    if (!pagination.sortBy) {
      return tasks;
    }

    const sortedTasks = [...tasks].sort((a: Task, b: Task) => {
      const aValue = a[pagination.sortBy!];
      const bValue = b[pagination.sortBy!];

      // Tratamento especial para diferentes tipos
      if (aValue instanceof Date && bValue instanceof Date) {
        return pagination.sortOrder === 'asc'
          ? aValue.getTime() - bValue.getTime()
          : bValue.getTime() - aValue.getTime();
      }

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return pagination.sortOrder === 'asc'
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }

      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return pagination.sortOrder === 'asc'
          ? aValue - bValue
          : bValue - aValue;
      }

      // Fallback para outros tipos
      return 0;
    });

    return sortedTasks;
  }
);

// Tasks paginadas (aplicando paginação)
export const selectPaginatedTasks = createSelector(
  selectSortedTasks,
  selectTaskPagination,
  (tasks: Task[], pagination: PaginationParams) => {
    const startIndex = (pagination.page - 1) * pagination.limit;
    const endIndex = startIndex + pagination.limit;
    return tasks.slice(startIndex, endIndex);
  }
);

/**
 * Seletores por status - Demonstra seletores especializados
 */
export const selectTasksByStatus = (status: TaskStatus) => createSelector(
  selectAllTasks,
  (tasks: Task[]) => tasks.filter((task: Task) => task.status === status)
);

export const selectTodoTasks = selectTasksByStatus(TaskStatus.TODO);
export const selectInProgressTasks = selectTasksByStatus(TaskStatus.IN_PROGRESS);
export const selectDoneTasks = selectTasksByStatus(TaskStatus.DONE);
export const selectCancelledTasks = selectTasksByStatus(TaskStatus.CANCELLED);

/**
 * Seletores por prioridade
 */
export const selectTasksByPriority = (priority: TaskPriority) => createSelector(
  selectAllTasks,
  (tasks: Task[]) => tasks.filter((task: Task) => task.priority === priority)
);

export const selectHighPriorityTasks = selectTasksByPriority(TaskPriority.HIGH);
export const selectCriticalTasks = selectTasksByPriority(TaskPriority.CRITICAL);

/**
 * Seletores de estatísticas - Demonstra computação de métricas
 */
export const selectTaskStatistics = createSelector(
  selectAllTasks,
  (tasks: Task[]) => {
    const total = tasks.length;
    const byStatus = tasks.reduce((acc: Record<TaskStatus, number>, task: Task) => {
      acc[task.status] = (acc[task.status] || 0) + 1;
      return acc;
    }, {} as Record<TaskStatus, number>);

    const byPriority = tasks.reduce((acc: Record<TaskPriority, number>, task: Task) => {
      acc[task.priority] = (acc[task.priority] || 0) + 1;
      return acc;
    }, {} as Record<TaskPriority, number>);

    const completionRate = total > 0
      ? ((byStatus[TaskStatus.DONE] || 0) / total) * 100
      : 0;

    const overdueTasks = tasks.filter((task: Task) =>
      task.dueDate &&
      new Date(task.dueDate) < new Date() &&
      task.status !== TaskStatus.DONE
    ).length;

    return {
      total,
      byStatus,
      byPriority,
      completionRate: Math.round(completionRate * 100) / 100,
      overdueTasks
    };
  }
);

/**
 * Seletores de performance - Otimizações específicas
 */
export const selectTasksCount = createSelector(
  selectTaskIds,
  (ids: string[]) => ids.length
);

export const selectHasAnyTasks = createSelector(
  selectTasksCount,
  (count: number) => count > 0
);

export const selectIsTaskSelected = createSelector(
  selectSelectedTaskId,
  (selectedId: string | null) => selectedId !== null
);

/**
 * Seletores para subtasks - Demonstra relacionamentos
 */
export const selectSubtasks = (parentId: string) => createSelector(
  selectAllTasks,
  (tasks: Task[]) => tasks.filter((task: Task) => task.parentTaskId === parentId)
);

export const selectTaskWithSubtasks = (taskId: string) => createSelector(
  selectTaskEntities,
  selectAllTasks,
  (entities: Record<string, Task>, allTasks: Task[]) => {
    const task = entities[taskId];
    if (!task) return null;

    const subtasks = allTasks.filter((t: Task) => t.parentTaskId === taskId);
    return {
      ...task,
      subtasks
    };
  }
);

/**
 * Seletores para busca - Demonstra filtros complexos
 */
export const selectSearchResults = createSelector(
  selectTaskFilters,
  selectFilteredTasks,
  (filters: Partial<TaskFilters>, tasks: Task[]) => {
    if (!filters.search) return [];

    return tasks.map((task: Task) => ({
      task,
      relevance: calculateSearchRelevance(task, filters.search!)
    }))
    .filter((result: { task: Task; relevance: number }) => result.relevance > 0)
    .sort((a: { task: Task; relevance: number }, b: { task: Task; relevance: number }) => b.relevance - a.relevance)
    .map((result: { task: Task; relevance: number }) => result.task);
  }
);

/**
 * Seletores para dashboard - Métricas específicas
 */
export const selectDashboardMetrics = createSelector(
  selectTaskStatistics,
  selectAllTasks,
  (stats: any, tasks: Task[]) => {
    const dueSoon = tasks.filter((task: Task) => {
      if (!task.dueDate || task.status === TaskStatus.DONE) return false;

      const dueDate = new Date(task.dueDate);
      const today = new Date();
      const diffDays = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

      return diffDays <= 3 && diffDays >= 0;
    }).length;

    const avgCompletionTime = calculateAverageCompletionTime(tasks);

    return {
      ...stats,
      dueSoon,
      avgCompletionTime
    };
  }
);

/**
 * Seletores para formulários - Estado de UI
 */
export const selectTaskFormState = createSelector(
  selectSelectedTask,
  selectTaskLoading,
  selectTaskError,
  (selectedTask: Task | null, loading: boolean, error: string | null) => ({
    task: selectedTask,
    isLoading: loading,
    error,
    isEditing: selectedTask !== null
  })
);

/**
 * Seletores para paginação - Informações de navegação
 */
export const selectPaginationInfo = createSelector(
  selectTaskPagination,
  selectSortedTasks,
  (pagination: PaginationParams, filteredTasks: Task[]) => {
    const totalItems = filteredTasks.length;
    const totalPages = Math.ceil(totalItems / pagination.limit);
    const hasNextPage = pagination.page < totalPages;
    const hasPrevPage = pagination.page > 1;

    return {
      ...pagination,
      totalItems,
      totalPages,
      hasNextPage,
      hasPrevPage,
      startItem: (pagination.page - 1) * pagination.limit + 1,
      endItem: Math.min(pagination.page * pagination.limit, totalItems)
    };
  }
);

/**
 * Seletores parametrizados - Factory functions
 */
export const selectTaskById = (id: string) => createSelector(
  selectTaskEntities,
  (entities: Record<string, Task>) => entities[id] || null
);

export const selectTasksByAssignee = (assigneeId: string) => createSelector(
  selectAllTasks,
  (tasks: Task[]) => tasks.filter((task: Task) => task.assignedTo === assigneeId)
);

export const selectTasksByTag = (tag: string) => createSelector(
  selectAllTasks,
  (tasks: Task[]) => tasks.filter((task: Task) => task.tags.includes(tag))
);

/**
 * Utility functions para seletores
 */
function calculateSearchRelevance(task: Task, searchTerm: string): number {
  const term = searchTerm.toLowerCase();
  let relevance = 0;

  // Título tem peso maior
  if (task.title.toLowerCase().includes(term)) {
    relevance += 10;
  }

  // Descrição tem peso menor
  if (task.description.toLowerCase().includes(term)) {
    relevance += 5;
  }

  // Tags têm peso médio
  if (task.tags.some(tag => tag.toLowerCase().includes(term))) {
    relevance += 7;
  }

  return relevance;
}

function calculateAverageCompletionTime(tasks: Task[]): number {
  const completedTasks = tasks.filter(task =>
    task.status === TaskStatus.DONE &&
    task.actualHours !== null
  );

  if (completedTasks.length === 0) return 0;

  const totalHours = completedTasks.reduce((sum, task) =>
    sum + (task.actualHours || 0), 0
  );

  return Math.round((totalHours / completedTasks.length) * 100) / 100;
}
