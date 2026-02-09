/**
 * Task Reducer - Pure Functions para State Management
 *
 * Conceitos aplicados:
 * - Pure Functions: Sem side effects
 * - Immutability: Estado sempre imutável
 * - Reducer Pattern: Função que reduz actions em novo estado
 * - Normalization: Estado normalizado para performance
 * - Type Safety: Strongly typed reducer
 */

import { createReducer, on } from '@ngrx/store';
import { TaskActions, TaskApiActions } from '../actions/task.actions';
import { TaskState, initialTaskState, addEntity, updateEntity, removeEntity } from '../models/app-state.interface';
import { Task } from '../../core/models';

/**
 * Task Reducer implementando padrão Redux
 *
 * Características:
 * - Pure Function: Mesmo input sempre produz mesmo output
 * - Immutable: Nunca modifica o estado existente
 * - Predictable: Comportamento previsível e testável
 */
export const taskReducer = createReducer(
  initialTaskState,

  // Load Tasks Actions
  on(TaskActions.loadTasks, (state: TaskState, { filters, pagination }) => ({
    ...state,
    isLoading: true,
    error: null,
    filters: filters ? { ...state.filters, ...filters } : state.filters,
    pagination: pagination ? { ...state.pagination, ...pagination } : state.pagination
  })),

  on(TaskActions.loadTasksSuccess, (state: TaskState, { response }) => {
    // Normalização do estado - converte array em entities map
    const entities = response.data.reduce((acc: Record<string, Task>, task: Task) => ({
      ...acc,
      [task.id]: task
    }), {});

    const ids = response.data.map((task: Task) => task.id);

    return {
      ...state,
      entities: { ...state.entities, ...entities },
      ids: [...new Set([...state.ids, ...ids])], // Remove duplicatas
      totalCount: response.total || response.data.length,
      isLoading: false,
      error: null,
      lastUpdated: new Date()
    };
  }),

  on(TaskActions.loadTasksFailure, (state: TaskState, { error }) => ({
    ...state,
    isLoading: false,
    error
  })),

  // Load Single Task Actions
  on(TaskActions.loadTask, (state: TaskState, { id }) => ({
    ...state,
    isLoading: true,
    error: null
  })),

  on(TaskActions.loadTaskSuccess, (state: TaskState, { task }) => {
    const updatedState = addEntity(state, task);
    return {
      ...state,
      entities: updatedState.entities,
      ids: updatedState.ids,
      isLoading: false,
      error: null
    };
  }),

  on(TaskActions.loadTaskFailure, (state: TaskState, { error }) => ({
    ...state,
    isLoading: false,
    error
  })),

  // Create Task Actions
  on(TaskActions.createTask, (state: TaskState) => ({
    ...state,
    isLoading: true,
    error: null
  })),

  on(TaskActions.createTaskSuccess, (state: TaskState, { task }) => {
    const updatedState = addEntity(state, task);
    return {
      ...state,
      entities: updatedState.entities,
      ids: updatedState.ids,
      totalCount: state.totalCount + 1,
      isLoading: false,
      error: null,
      lastUpdated: new Date()
    };
  }),

  on(TaskActions.createTaskFailure, (state: TaskState, { error }) => ({
    ...state,
    isLoading: false,
    error
  })),

  // Update Task Actions
  on(TaskActions.updateTask, (state: TaskState) => ({
    ...state,
    isLoading: true,
    error: null
  })),

  on(TaskActions.updateTaskSuccess, (state: TaskState, { task }) => {
    const updatedState = updateEntity(state, task.id, task);
    return {
      ...state,
      entities: updatedState.entities,
      ids: updatedState.ids,
      isLoading: false,
      error: null,
      lastUpdated: new Date()
    };
  }),

  on(TaskActions.updateTaskFailure, (state: TaskState, { error }) => ({
    ...state,
    isLoading: false,
    error
  })),

  // Delete Task Actions
  on(TaskActions.deleteTask, (state: TaskState) => ({
    ...state,
    isLoading: true,
    error: null
  })),

  on(TaskActions.deleteTaskSuccess, (state: TaskState, { id }) => {
    const updatedState = removeEntity(state, id);
    return {
      ...state,
      entities: updatedState.entities,
      ids: updatedState.ids,
      totalCount: Math.max(0, state.totalCount - 1),
      selectedTaskId: state.selectedTaskId === id ? null : state.selectedTaskId,
      isLoading: false,
      error: null,
      lastUpdated: new Date()
    };
  }),

  on(TaskActions.deleteTaskFailure, (state: TaskState, { error }) => ({
    ...state,
    isLoading: false,
    error
  })),

  // Bulk Operations
  on(TaskActions.bulkUpdateTasks, (state: TaskState) => ({
    ...state,
    isLoading: true,
    error: null
  })),

  on(TaskActions.bulkUpdateTasksSuccess, (state: TaskState, { tasks }) => {
    const updatedEntities = { ...state.entities };
    tasks.forEach((task: Task) => {
      updatedEntities[task.id] = task;
    });

    return {
      ...state,
      entities: updatedEntities,
      isLoading: false,
      error: null,
      lastUpdated: new Date()
    };
  }),

  on(TaskActions.bulkUpdateTasksFailure, (state: TaskState, { error }) => ({
    ...state,
    isLoading: false,
    error
  })),

  on(TaskActions.bulkDeleteTasks, (state: TaskState) => ({
    ...state,
    isLoading: true,
    error: null
  })),

  on(TaskActions.bulkDeleteTasksSuccess, (state: TaskState, { ids }) => {
    const updatedEntities = { ...state.entities };
    const updatedIds = [...state.ids];

    ids.forEach((id: string) => {
      delete updatedEntities[id];
      const index = updatedIds.indexOf(id);
      if (index > -1) {
        updatedIds.splice(index, 1);
      }
    });

    return {
      ...state,
      entities: updatedEntities,
      ids: updatedIds,
      totalCount: Math.max(0, state.totalCount - ids.length),
      selectedTaskId: ids.includes(state.selectedTaskId || '') ? null : state.selectedTaskId,
      isLoading: false,
      error: null,
      lastUpdated: new Date()
    };
  }),

  on(TaskActions.bulkDeleteTasksFailure, (state: TaskState, { error }) => ({
    ...state,
    isLoading: false,
    error
  })),

  // Selection Actions
  on(TaskActions.selectTask, (state: TaskState, { id }) => ({
    ...state,
    selectedTaskId: id
  })),

  on(TaskActions.clearSelection, (state: TaskState) => ({
    ...state,
    selectedTaskId: null
  })),

  // Filter Actions
  on(TaskActions.setFilters, (state: TaskState, { filters }) => ({
    ...state,
    filters,
    pagination: {
      ...state.pagination,
      page: 1 // Reset para primeira página ao filtrar
    }
  })),

  on(TaskActions.clearFilters, (state: TaskState) => ({
    ...state,
    filters: {},
    pagination: {
      ...state.pagination,
      page: 1
    }
  })),

  on(TaskActions.addFilter, (state: TaskState, { key, value }) => ({
    ...state,
    filters: {
      ...state.filters,
      [key]: value
    },
    pagination: {
      ...state.pagination,
      page: 1
    }
  })),

  on(TaskActions.removeFilter, (state: TaskState, { key }) => {
    const filters = { ...state.filters };
    delete (filters as any)[key]; // Type assertion para permitir delete dinâmico
    return {
      ...state,
      filters,
      pagination: {
        ...state.pagination,
        page: 1
      }
    };
  }),

  // Pagination Actions
  on(TaskActions.setPagination, (state: TaskState, { pagination }) => ({
    ...state,
    pagination: { ...state.pagination, ...pagination }
  })),

  on(TaskActions.changePage, (state: TaskState, { page }) => ({
    ...state,
    pagination: { ...state.pagination, page }
  })),

  on(TaskActions.changePageSize, (state: TaskState, { limit }) => ({
    ...state,
    pagination: {
      ...state.pagination,
      limit,
      page: 1 // Reset para primeira página
    }
  })),

  on(TaskActions.changeSort, (state: TaskState, { sortBy, sortOrder }) => ({
    ...state,
    pagination: {
      ...state.pagination,
      sortBy,
      sortOrder,
      page: 1 // Reset para primeira página
    }
  })),

  // Cache Actions
  on(TaskActions.invalidateCache, (state: TaskState) => ({
    ...state,
    lastUpdated: null
  })),

  on(TaskActions.refreshTasks, (state: TaskState) => ({
    ...state,
    isLoading: true,
    error: null
  })),

  // Optimistic Updates
  on(TaskActions.optimisticUpdateTask, (state: TaskState, { id, updates }) => {
    if (!state.entities[id]) {
      return state;
    }

    const updatedState = updateEntity(state, id, updates);
    return {
      ...state,
      entities: updatedState.entities,
      ids: updatedState.ids
    };
  }),

  on(TaskActions.revertOptimisticUpdate, (state: TaskState, { id, originalTask }) => {
    const updatedState = updateEntity(state, id, originalTask);
    return {
      ...state,
      entities: updatedState.entities,
      ids: updatedState.ids
    };
  }),

  // Real-time Updates
  on(TaskActions.taskUpdatedExternally, (state: TaskState, { task }) => {
    const updatedState = updateEntity(state, task.id, task);
    return {
      ...state,
      entities: updatedState.entities,
      ids: updatedState.ids,
      lastUpdated: new Date()
    };
  }),

  on(TaskActions.taskDeletedExternally, (state: TaskState, { id }) => {
    const updatedState = removeEntity(state, id);
    return {
      ...state,
      entities: updatedState.entities,
      ids: updatedState.ids,
      totalCount: Math.max(0, state.totalCount - 1),
      selectedTaskId: state.selectedTaskId === id ? null : state.selectedTaskId,
      lastUpdated: new Date()
    };
  }),

  on(TaskActions.taskCreatedExternally, (state: TaskState, { task }) => {
    const updatedState = addEntity(state, task);
    return {
      ...state,
      entities: updatedState.entities,
      ids: updatedState.ids,
      totalCount: state.totalCount + 1,
      lastUpdated: new Date()
    };
  }),

  // Subtasks
  on(TaskActions.loadSubtasks, (state: TaskState) => ({
    ...state,
    isLoading: true,
    error: null
  })),

  on(TaskActions.loadSubtasksSuccess, (state: TaskState, { subtasks }) => {
    const entities = subtasks.reduce((acc: Record<string, Task>, task: Task) => ({
      ...acc,
      [task.id]: task
    }), {});

    const ids = subtasks.map((task: Task) => task.id);

    return {
      ...state,
      entities: { ...state.entities, ...entities },
      ids: [...new Set([...state.ids, ...ids])],
      isLoading: false,
      error: null
    };
  }),

  on(TaskActions.loadSubtasksFailure, (state: TaskState, { error }) => ({
    ...state,
    isLoading: false,
    error
  })),

  // Search
  on(TaskActions.searchTasks, (state: TaskState) => ({
    ...state,
    isLoading: true,
    error: null
  })),

  on(TaskActions.searchTasksSuccess, (state: TaskState, { results }) => {
    const entities = results.reduce((acc: Record<string, Task>, task: Task) => ({
      ...acc,
      [task.id]: task
    }), {});

    const ids = results.map((task: Task) => task.id);

    return {
      ...state,
      entities: { ...state.entities, ...entities },
      ids: [...new Set([...state.ids, ...ids])],
      isLoading: false,
      error: null
    };
  }),

  on(TaskActions.searchTasksFailure, (state: TaskState, { error }) => ({
    ...state,
    isLoading: false,
    error
  })),

  on(TaskActions.clearSearch, (state: TaskState) => ({
    ...state,
    filters: {
      ...state.filters,
      search: undefined
    }
  }))
);

/**
 * Utility functions para o reducer
 * Demonstra composição de funções puras
 */
export const taskReducerUtils = {
  /**
   * Adiciona múltiplas tasks ao estado
   */
  addTasks: (state: TaskState, tasks: Task[]): TaskState => {
    const entities = { ...state.entities };
    const ids = [...state.ids];

    tasks.forEach(task => {
      entities[task.id] = task;
      if (!ids.includes(task.id)) {
        ids.push(task.id);
      }
    });

    return { ...state, entities, ids };
  },

  /**
   * Remove múltiplas tasks do estado
   */
  removeTasks: (state: TaskState, taskIds: string[]): TaskState => {
    const entities = { ...state.entities };
    const ids = [...state.ids];

    taskIds.forEach(id => {
      delete entities[id];
      const index = ids.indexOf(id);
      if (index > -1) {
        ids.splice(index, 1);
      }
    });

    return { ...state, entities, ids };
  },

  /**
   * Limpa todo o estado de tasks
   */
  clearTasks: (state: TaskState): TaskState => ({
    ...state,
    entities: {},
    ids: [],
    totalCount: 0,
    selectedTaskId: null,
    lastUpdated: null
  }),

  /**
   * Verifica se uma task existe no estado
   */
  hasTask: (state: TaskState, id: string): boolean => {
    return id in state.entities;
  },

  /**
   * Obtém task por ID
   */
  getTask: (state: TaskState, id: string): Task | undefined => {
    return state.entities[id];
  },

  /**
   * Obtém todas as tasks como array
   */
  getAllTasks: (state: TaskState): Task[] => {
    return state.ids.map(id => state.entities[id]);
  }
};
