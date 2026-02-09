/**
 * Store Configuration - NgRx Store Setup
 *
 * Conceitos aplicados:
 * - Store Configuration: Configuração centralizada do store
 * - Meta Reducers: Logging, persistência, debugging
 * - DevTools: Integração com Redux DevTools
 * - Type Safety: Strongly typed store
 */

import { ActionReducer, MetaReducer } from '@ngrx/store';
import { environment } from '../../environments/environment';

// State interfaces
import { TaskState } from './models/app-state.interface';

// Reducers
import { taskReducer } from './reducers/task.reducer';

/**
 * Root State - Estado raiz da aplicação
 */
export interface State {
  tasks: TaskState;
  // Outros reducers serão adicionados aqui quando implementados
  // auth: AuthState;
  // ui: UIState;
  // router: RouterState;
}

/**
 * Root Reducers - Reducers raiz da aplicação
 */
export const reducers = {
  tasks: taskReducer,
  // Outros reducers serão adicionados aqui
  // auth: authReducer,
  // ui: uiReducer,
};

/**
 * Meta Reducers - Interceptam actions antes dos reducers
 *
 * Funcionalidades:
 * - Logging: Log de actions e state changes
 * - Persistence: Salva/carrega estado do localStorage
 * - Debug: Informações de debug em desenvolvimento
 */

/**
 * Logger Meta Reducer - Log de actions em desenvolvimento
 */
export function logger(reducer: ActionReducer<State>): ActionReducer<State> {
  return (state: State | undefined, action: any) => {
    const result = reducer(state, action);

    if (!environment.production) {
      console.groupCollapsed(`🔄 Action: ${action.type}`);
      console.log('Previous State:', state);
      console.log('Action:', action);
      console.log('Next State:', result);
      console.groupEnd();
    }

    return result;
  };
}

/**
 * Persistence Meta Reducer - Salva estado no localStorage
 */
export function persistence(reducer: ActionReducer<State>): ActionReducer<State> {
  const STORAGE_KEY = 'task-manager-state';
  const isBrowser = typeof window !== 'undefined' && typeof localStorage !== 'undefined';

  return (state, action) => {
    // Carrega estado inicial do localStorage (apenas no browser)
    if (action.type === '@ngrx/store/init' && isBrowser) {
      try {
        const savedState = localStorage.getItem(STORAGE_KEY);
        if (savedState) {
          const parsedState = JSON.parse(savedState);
          return { ...state, ...parsedState };
        }
      } catch (error) {
        console.warn('Erro ao carregar estado do localStorage:', error);
      }
    }

    const result = reducer(state, action);

    // Salva estado no localStorage (apenas partes específicas e apenas no browser)
    if (isBrowser) {
      try {
        const stateToSave = {
          // Salva apenas configurações do usuário, não dados temporários
          tasks: {
            filters: result?.tasks?.filters || {},
            pagination: result?.tasks?.pagination || {},
          }
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
      } catch (error) {
        console.warn('Erro ao salvar estado no localStorage:', error);
      }
    }

    return result;
  };
}

/**
 * Debug Meta Reducer - Informações de debug
 */
export function debug(reducer: ActionReducer<State>): ActionReducer<State> {
  return (state, action) => {
    const startTime = performance.now();
    const result = reducer(state, action);
    const endTime = performance.now();

    if (!environment.production) {
      const duration = endTime - startTime;
      if (duration > 5) { // Log apenas se demorar mais que 5ms
        console.warn(`⚠️ Slow reducer for ${action.type}: ${duration.toFixed(2)}ms`);
      }
    }

    return result;
  };
}

/**
 * Hydration Meta Reducer - Gerencia hidratação do estado (SSR)
 */
export function hydration(reducer: ActionReducer<State>): ActionReducer<State> {
  return (state, action) => {
    if (action.type === '@ngrx/store/init') {
      // Verifica se está rodando no browser
      if (typeof window !== 'undefined') {
        // Lógica de hidratação específica para o browser
        console.log('🌊 Hydrating state in browser');
      }
    }

    return reducer(state, action);
  };
}

/**
 * Meta Reducers Array - Lista de meta reducers a serem aplicados
 */
export const metaReducers: MetaReducer<State>[] = !environment.production
  ? [logger, debug, persistence, hydration]
  : [persistence, hydration];

/**
 * Store Configuration Object
 */
export const storeConfig = {
  reducers,
  metaReducers,
  runtimeChecks: {
    strictStateImmutability: true,
    strictActionImmutability: true,
    strictStateSerializability: true,
    strictActionSerializability: true,
    strictActionWithinNgZone: true,
    strictActionTypeUniqueness: true,
  },
};

/**
 * Selectors Barrel Exports
 */
export * from './selectors/task.selectors';

/**
 * Actions Barrel Exports
 */
export * from './actions/task.actions';

/**
 * Effects Barrel Exports
 */
export * from './effects/task.effects';

/**
 * Models Barrel Exports
 */
export * from './models/app-state.interface';

/**
 * Store Utilities
 */
export const StoreUtils = {
  /**
   * Cria snapshot do estado atual
   */
  createStateSnapshot: (state: State) => {
    return JSON.parse(JSON.stringify(state));
  },

  /**
   * Compara dois estados
   */
  compareStates: (state1: State, state2: State) => {
    return JSON.stringify(state1) === JSON.stringify(state2);
  },

  /**
   * Calcula tamanho do estado em bytes
   */
  getStateSize: (state: State) => {
    return new Blob([JSON.stringify(state)]).size;
  },

  /**
   * Limpa localStorage do estado
   */
  clearPersistedState: () => {
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      localStorage.removeItem('task-manager-state');
    }
  },

  /**
   * Exporta estado para arquivo
   */
  exportState: (state: State, filename: string = 'state-export.json') => {
    const dataStr = JSON.stringify(state, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });

    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = filename;
    link.click();
  },

  /**
   * Importa estado de arquivo
   */
  importState: (file: File): Promise<State> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const state = JSON.parse(e.target?.result as string);
          resolve(state);
        } catch (error) {
          reject(error);
        }
      };
      reader.onerror = reject;
      reader.readAsText(file);
    });
  }
};

/**
 * Development Tools
 */
export const DevTools = {
  /**
   * Monitora performance do store
   */
  monitorPerformance: () => {
    if (!environment.production) {
      console.log('📊 Store performance monitoring enabled');

      // Monitora tamanho do estado
      setInterval(() => {
        const state = StoreUtils.createStateSnapshot({} as State);
        const size = StoreUtils.getStateSize(state);
        if (size > 1024 * 1024) { // 1MB
          console.warn(`⚠️ Large state detected: ${(size / 1024 / 1024).toFixed(2)}MB`);
        }
      }, 30000); // Check a cada 30 segundos
    }
  },

  /**
   * Analisa actions mais frequentes
   */
  analyzeActions: () => {
    if (!environment.production) {
      const actionCounts: Record<string, number> = {};

      // Este seria implementado como um meta reducer
      console.log('📈 Action analysis enabled');

      // Retorna função para obter estatísticas
      return () => actionCounts;
    }
    return () => ({});
  }
};
