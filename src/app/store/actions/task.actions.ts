/**
 * Task Actions - NgRx Actions com Command Pattern
 *
 * Conceitos aplicados:
 * - Command Pattern: Actions como comandos encapsulados
 * - Type Safety: Strongly typed actions
 * - Action Groups: Organização de actions relacionadas
 * - Payload Types: Tipagem específica para cada action
 */

import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Task, TaskFilters, PaginationParams, ApiResponse, TaskStatus } from '../../core/models';

/**
 * Task Actions usando createActionGroup (NgRx 15+)
 *
 * Benefícios:
 * - Organização automática de actions relacionadas
 * - Type safety automático
 * - Menos boilerplate code
 * - Melhor developer experience
 */
export const TaskActions = createActionGroup({
  source: 'Task',
  events: {
    // Load Tasks
    'Load Tasks': props<{
      filters?: Partial<TaskFilters>;
      pagination?: Partial<PaginationParams>;
    }>(),
    'Load Tasks Success': props<{
      response: ApiResponse<Task[]>;
    }>(),
    'Load Tasks Failure': props<{
      error: string;
    }>(),

    // Load Single Task
    'Load Task': props<{ id: string }>(),
    'Load Task Success': props<{ task: Task }>(),
    'Load Task Failure': props<{ error: string }>(),

    // Create Task
    'Create Task': props<{
      task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>;
    }>(),
    'Create Task Success': props<{ task: Task }>(),
    'Create Task Failure': props<{ error: string }>(),

    // Update Task
    'Update Task': props<{
      id: string;
      updates: Partial<Task>;
    }>(),
    'Update Task Success': props<{ task: Task }>(),
    'Update Task Failure': props<{ error: string }>(),

    // Delete Task
    'Delete Task': props<{ id: string }>(),
    'Delete Task Success': props<{ id: string }>(),
    'Delete Task Failure': props<{ error: string }>(),

    // Bulk Operations
    'Bulk Update Tasks': props<{
      ids: string[];
      updates: Partial<Task>;
    }>(),
    'Bulk Update Tasks Success': props<{ tasks: Task[] }>(),
    'Bulk Update Tasks Failure': props<{ error: string }>(),

    'Bulk Delete Tasks': props<{ ids: string[] }>(),
    'Bulk Delete Tasks Success': props<{ ids: string[] }>(),
    'Bulk Delete Tasks Failure': props<{ error: string }>(),

    // Selection
    'Select Task': props<{ id: string }>(),
    'Clear Selection': emptyProps(),

    // Filters
    'Set Filters': props<{ filters: Partial<TaskFilters> }>(),
    'Clear Filters': emptyProps(),
    'Add Filter': props<{ key: string; value: any }>(),
    'Remove Filter': props<{ key: string }>(),

    // Pagination
    'Set Pagination': props<{ pagination: Partial<PaginationParams> }>(),
    'Change Page': props<{ page: number }>(),
    'Change Page Size': props<{ limit: number }>(),
    'Change Sort': props<{
      sortBy: keyof Task;
      sortOrder: 'asc' | 'desc';
    }>(),

    // Cache Management
    'Invalidate Cache': emptyProps(),
    'Refresh Tasks': emptyProps(),

    // Optimistic Updates
    'Optimistic Update Task': props<{
      id: string;
      updates: Partial<Task>;
    }>(),
    'Revert Optimistic Update': props<{
      id: string;
      originalTask: Task;
    }>(),

    // Real-time Updates (WebSocket/SSE)
    'Task Updated Externally': props<{ task: Task }>(),
    'Task Deleted Externally': props<{ id: string }>(),
    'Task Created Externally': props<{ task: Task }>(),

    // Subtasks
    'Load Subtasks': props<{ parentId: string }>(),
    'Load Subtasks Success': props<{ subtasks: Task[] }>(),
    'Load Subtasks Failure': props<{ error: string }>(),

    // Search
    'Search Tasks': props<{ query: string }>(),
    'Search Tasks Success': props<{ results: Task[] }>(),
    'Search Tasks Failure': props<{ error: string }>(),
    'Clear Search': emptyProps(),
  }
});

/**
 * Task API Actions - Actions específicas para API
 *
 * Separação de concerns: Actions de UI vs Actions de API
 */
export const TaskApiActions = createActionGroup({
  source: 'Task API',
  events: {
    // API Success/Failure actions
    'Load Tasks Success': props<{
      response: ApiResponse<Task[]>;
      requestId?: string;
    }>(),
    'Load Tasks Failure': props<{
      error: string;
      requestId?: string;
    }>(),

    // Retry Actions
    'Retry Load Tasks': props<{
      filters?: Partial<TaskFilters>;
      pagination?: Partial<PaginationParams>;
      retryCount: number;
    }>(),

    // Network Status
    'Network Error': props<{ error: string }>(),
    'Network Reconnected': emptyProps(),
  }
});

/**
 * Task UI Actions - Actions específicas para UI
 *
 * Separação de UI state do business state
 */
export const TaskUIActions = createActionGroup({
  source: 'Task UI',
  events: {
    // Modal/Dialog Actions
    'Open Task Modal': props<{ taskId?: string }>(),
    'Close Task Modal': emptyProps(),

    // Form Actions
    'Reset Task Form': emptyProps(),
    'Set Form Dirty': props<{ isDirty: boolean }>(),

    // View Actions
    'Set View Mode': props<{ mode: 'list' | 'grid' | 'kanban' }>(),
    'Toggle Sidebar': emptyProps(),
    'Set Loading State': props<{ isLoading: boolean }>(),

    // Notification Actions
    'Show Success Message': props<{ message: string }>(),
    'Show Error Message': props<{ message: string }>(),
    'Clear Messages': emptyProps(),
  }
});

/**
 * Utility types para actions
 */
export type TaskAction =
  | ReturnType<typeof TaskActions.loadTasks>
  | ReturnType<typeof TaskActions.loadTasksSuccess>
  | ReturnType<typeof TaskActions.loadTasksFailure>
  | ReturnType<typeof TaskActions.createTask>
  | ReturnType<typeof TaskActions.createTaskSuccess>
  | ReturnType<typeof TaskActions.createTaskFailure>
  | ReturnType<typeof TaskActions.updateTask>
  | ReturnType<typeof TaskActions.updateTaskSuccess>
  | ReturnType<typeof TaskActions.updateTaskFailure>
  | ReturnType<typeof TaskActions.deleteTask>
  | ReturnType<typeof TaskActions.deleteTaskSuccess>
  | ReturnType<typeof TaskActions.deleteTaskFailure>;

/**
 * Action Creators Helpers - Factory functions para actions complexas
 */
export const TaskActionCreators = {
  /**
   * Cria action para carregar tasks com filtros padrão
   */
  loadTasksWithDefaults: (overrides?: Partial<TaskFilters>) =>
    TaskActions.loadTasks({
      filters: {
        status: [],
        priority: [],
        ...overrides
      },
      pagination: {
        page: 1,
        limit: 20,
        sortBy: 'createdAt',
        sortOrder: 'desc'
      }
    }),

  /**
   * Cria action para busca com debounce
   */
  searchTasksDebounced: (query: string) =>
    TaskActions.searchTasks({ query: query.trim() }),

  /**
   * Cria action para update otimista
   */
  optimisticUpdate: (id: string, updates: Partial<Task>, originalTask: Task) => [
    TaskActions.optimisticUpdateTask({ id, updates }),
    // Programar revert em caso de erro
    TaskActions.revertOptimisticUpdate({ id, originalTask })
  ],

  /**
   * Cria actions para operações em lote
   */
  bulkOperations: {
    markAsCompleted: (ids: string[]) =>
      TaskActions.bulkUpdateTasks({
        ids,
        updates: { status: TaskStatus.DONE }
      }),

    markAsInProgress: (ids: string[]) =>
      TaskActions.bulkUpdateTasks({
        ids,
        updates: { status: TaskStatus.IN_PROGRESS }
      }),

    assignToUser: (ids: string[], userId: string) =>
      TaskActions.bulkUpdateTasks({
        ids,
        updates: { assignedTo: userId }
      })
  }
};

/**
 * Action Guards - Type guards para actions
 */
export const TaskActionGuards = {
  isLoadAction: (action: any): action is ReturnType<typeof TaskActions.loadTasks> =>
    action.type === TaskActions.loadTasks.type,

  isSuccessAction: (action: any): boolean =>
    action.type.includes('Success'),

  isFailureAction: (action: any): boolean =>
    action.type.includes('Failure'),

  isBulkAction: (action: any): boolean =>
    action.type.includes('Bulk'),

  isOptimisticAction: (action: any): boolean =>
    action.type.includes('Optimistic')
};
