/**
 * App State Interface - State Management com NgRx
 *
 * Conceitos aplicados:
 * - Redux Pattern: Estado centralizado
 * - Immutability: Estado imutável
 * - Type Safety: TypeScript para type safety
 * - Separation of Concerns: Estados separados por domínio
 */

import { Task, User, TaskFilters, PaginationParams } from '../../core/models';

/**
 * Estado global da aplicação
 * Cada slice representa um domínio específico
 */
export interface AppState {
  readonly auth: AuthState;
  readonly tasks: TaskState;
  readonly ui: UiState;
  readonly router: any; // RouterState do @ngrx/router-store
}

/**
 * Estado de autenticação
 * Gerencia usuário logado e estado de loading
 */
export interface AuthState {
  readonly user: User | null;
  readonly isAuthenticated: boolean;
  readonly isLoading: boolean;
  readonly error: string | null;
  readonly redirectUrl: string | null;
}

/**
 * Estado das tasks
 * Implementa padrão de normalização para performance
 */
export interface TaskState {
  readonly entities: { readonly [id: string]: Task };
  readonly ids: string[]; // Changed from readonly string[] to string[]
  readonly selectedTaskId: string | null;
  readonly filters: Partial<TaskFilters>; // Changed from TaskFilters to Partial<TaskFilters>
  readonly pagination: PaginationParams;
  readonly totalCount: number;
  readonly isLoading: boolean;
  readonly error: string | null;
  readonly lastUpdated: Date | null;
}

/**
 * Estado da UI
 * Gerencia estado da interface do usuário
 */
export interface UiState {
  readonly theme: 'light' | 'dark' | 'auto';
  readonly sidebarOpen: boolean;
  readonly notifications: readonly UiNotification[];
  readonly modals: readonly UiModal[];
  readonly loading: { readonly [key: string]: boolean };
  readonly errors: { readonly [key: string]: string | null };
}

/**
 * Interface para notificações da UI
 */
export interface UiNotification {
  readonly id: string;
  readonly type: 'success' | 'error' | 'warning' | 'info';
  readonly message: string;
  readonly timestamp: Date;
  readonly duration?: number;
}

/**
 * Interface para modais da UI
 */
export interface UiModal {
  readonly id: string;
  readonly type: string;
  readonly data?: Record<string, unknown>;
  readonly isOpen: boolean;
}

/**
 * Estados iniciais para cada slice
 */
export const initialAuthState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  redirectUrl: null
};

export const initialTaskState: TaskState = {
  entities: {},
  ids: [],
  selectedTaskId: null,
  filters: {},
  pagination: {
    page: 1,
    limit: 20,
    sortBy: 'createdAt',
    sortOrder: 'desc'
  },
  totalCount: 0,
  isLoading: false,
  error: null,
  lastUpdated: null
};

export const initialUiState: UiState = {
  theme: 'light',
  sidebarOpen: true,
  notifications: [],
  modals: [],
  loading: {},
  errors: {}
};

/**
 * Utility types para trabalhar com estado
 */
export type LoadingState = 'idle' | 'loading' | 'success' | 'error';

export interface AsyncState<T> {
  readonly data: T | null;
  readonly status: LoadingState;
  readonly error: string | null;
}

/**
 * Factory function para criar estado assíncrono
 */
export const createAsyncState = <T>(data: T | null = null): AsyncState<T> => ({
  data,
  status: 'idle',
  error: null
});

/**
 * Utility functions para manipular estado normalizado
 */
export const addEntity = <T extends { id: string }>(
  state: { entities: { [id: string]: T }; ids: string[] },
  entity: T
): { entities: { [id: string]: T }; ids: string[] } => ({
  entities: { ...state.entities, [entity.id]: entity },
  ids: state.ids.includes(entity.id) ? [...state.ids] : [...state.ids, entity.id]
});

export const updateEntity = <T extends { id: string }>(
  state: { entities: { [id: string]: T }; ids: string[] },
  id: string,
  changes: Partial<T>
): { entities: { [id: string]: T }; ids: string[] } => ({
  entities: {
    ...state.entities,
    [id]: { ...state.entities[id], ...changes }
  },
  ids: [...state.ids]
});

export const removeEntity = <T extends { id: string }>(
  state: { entities: { [id: string]: T }; ids: string[] },
  id: string
): { entities: { [id: string]: T }; ids: string[] } => {
  const { [id]: removed, ...entities } = state.entities;
  return {
    entities,
    ids: state.ids.filter(entityId => entityId !== id)
  };
};
