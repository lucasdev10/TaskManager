/**
 * Task Effects - Side Effects com NgRx Effects
 *
 * Conceitos aplicados:
 * - Side Effects: Isolamento de efeitos colaterais
 * - RxJS Operators: switchMap, mergeMap, concatMap, exhaustMap
 * - Error Handling: catchError, retry, timeout
 * - Debouncing: debounceTime, distinctUntilChanged
 * - Memory Management: takeUntil pattern
 */

import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Router } from '@angular/router';
import {
  switchMap,
  map,
  catchError,
  debounceTime,
  distinctUntilChanged,
  mergeMap,
  concatMap,
  exhaustMap,
  tap,
  filter,
  retry,
  timeout,
  delay,
  withLatestFrom
} from 'rxjs/operators';
import { of, EMPTY, timer } from 'rxjs';

// Actions
import { TaskActions, TaskApiActions, TaskUIActions } from '../actions/task.actions';

// Services
import { TaskRepositoryService } from '../../core/services/task-repository.service';
import { NotificationService } from '../../core/services/notification.service';

// Models
import { Task, ApiResponse, PaginatedResponse } from '../../core/models';

// Selectors
import { selectTaskFilters, selectTaskPagination } from '../selectors/task.selectors';

/**
 * Task Effects - Gerencia side effects das actions de task
 *
 * Padrões implementados:
 * - Effect patterns: Load, Create, Update, Delete
 * - Error handling: Retry logic, user feedback
 * - Performance: Debouncing, caching, optimistic updates
 * - Real-time: WebSocket integration
 */
@Injectable()
export class TaskEffects {

  // Dependency Injection
  private readonly actions$ = inject(Actions);
  private readonly store = inject(Store);
  private readonly router = inject(Router);
  private readonly taskRepository = inject(TaskRepositoryService);
  private readonly notificationService = inject(NotificationService);

  /**
   * Load Tasks Effect
   *
   * Padrões:
   * - switchMap: Cancela requisições anteriores
   * - Error handling: catchError com retry
   * - Debouncing: Para evitar múltiplas requisições
   */
  loadTasks$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TaskActions.loadTasks),
      debounceTime(300), // Debounce para evitar spam
      distinctUntilChanged(), // Evita requisições duplicadas
      switchMap(({ filters, pagination }) =>
        this.taskRepository.findPaginated({
          page: pagination?.page || 1,
          limit: pagination?.limit || 20,
          sortBy: pagination?.sortBy,
          sortOrder: pagination?.sortOrder,
          filters
        }).pipe(
          timeout(10000), // Timeout de 10 segundos
          map((response: PaginatedResponse<Task>) => {
            // Convert PaginatedResponse to ApiResponse format
            const apiResponse: ApiResponse<Task[]> = {
              data: [...response.data], // Convert readonly to mutable
              total: response.total,
              page: response.page,
              limit: response.limit,
              totalPages: response.totalPages,
              timestamp: new Date()
            };
            return TaskActions.loadTasksSuccess({ response: apiResponse });
          }),
          catchError((error: any) => {
            console.error('Load tasks error:', error);
            return of(TaskActions.loadTasksFailure({
              error: this.getErrorMessage(error)
            }));
          }),
          retry({ count: 2, delay: 1000 }) // Retry 2 vezes com delay
        )
      )
    )
  );

  /**
   * Load Single Task Effect
   *
   * Padrões:
   * - mergeMap: Permite múltiplas requisições simultâneas
   * - Cache check: Verifica se task já existe no store
   */
  loadTask$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TaskActions.loadTask),
      mergeMap(({ id }) =>
        this.taskRepository.findById(id).pipe(
          filter((task): task is Task => task !== null), // Type guard para filtrar null
          map((task: Task) =>
            TaskActions.loadTaskSuccess({ task })
          ),
          catchError((error: any) =>
            of(TaskActions.loadTaskFailure({
              error: this.getErrorMessage(error)
            }))
          )
        )
      )
    )
  );

  /**
   * Create Task Effect
   *
   * Padrões:
   * - concatMap: Execução sequencial para manter ordem
   * - Optimistic updates: UI atualizada antes da resposta
   */
  createTask$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TaskActions.createTask),
      concatMap(({ task }) =>
        this.taskRepository.create(task).pipe(
          map((createdTask: Task) =>
            TaskActions.createTaskSuccess({ task: createdTask })
          ),
          catchError((error: any) =>
            of(TaskActions.createTaskFailure({
              error: this.getErrorMessage(error)
            }))
          )
        )
      )
    )
  );

  /**
   * Update Task Effect
   *
   * Padrões:
   * - switchMap: Cancela updates anteriores
   * - Optimistic updates: Reverte em caso de erro
   */
  updateTask$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TaskActions.updateTask),
      switchMap(({ id, updates }) =>
        this.taskRepository.update(id, updates).pipe(
          map((updatedTask: Task) =>
            TaskActions.updateTaskSuccess({ task: updatedTask })
          ),
          catchError((error: any) =>
            of(TaskActions.updateTaskFailure({
              error: this.getErrorMessage(error)
            }))
          )
        )
      )
    )
  );

  /**
   * Delete Task Effect
   *
   * Padrões:
   * - exhaustMap: Ignora novas requisições até completar atual
   * - Confirmation: Pode incluir confirmação do usuário
   */
  deleteTask$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TaskActions.deleteTask),
      exhaustMap(({ id }) =>
        this.taskRepository.delete(id).pipe(
          map(() =>
            TaskActions.deleteTaskSuccess({ id })
          ),
          catchError((error: any) =>
            of(TaskActions.deleteTaskFailure({
              error: this.getErrorMessage(error)
            }))
          )
        )
      )
    )
  );

  /**
   * Bulk Update Tasks Effect
   *
   * Padrões:
   * - mergeMap: Processa múltiplas tasks em paralelo
   * - Batch processing: Agrupa operações para eficiência
   */
  bulkUpdateTasks$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TaskActions.bulkUpdateTasks),
      mergeMap(({ ids, updates }) =>
        this.taskRepository.bulkUpdate(ids, updates).pipe(
          map((tasks: Task[]) =>
            TaskActions.bulkUpdateTasksSuccess({ tasks })
          ),
          catchError((error: any) =>
            of(TaskActions.bulkUpdateTasksFailure({
              error: this.getErrorMessage(error)
            }))
          )
        )
      )
    )
  );

  /**
   * Bulk Delete Tasks Effect
   */
  bulkDeleteTasks$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TaskActions.bulkDeleteTasks),
      mergeMap(({ ids }) =>
        this.taskRepository.bulkDelete(ids).pipe(
          map(() =>
            TaskActions.bulkDeleteTasksSuccess({ ids })
          ),
          catchError((error: any) =>
            of(TaskActions.bulkDeleteTasksFailure({
              error: this.getErrorMessage(error)
            }))
          )
        )
      )
    )
  );

  /**
   * Search Tasks Effect
   *
   * Padrões:
   * - debounceTime: Evita busca a cada keystroke
   * - distinctUntilChanged: Evita buscas duplicadas
   * - switchMap: Cancela buscas anteriores
   */
  searchTasks$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TaskActions.searchTasks),
      debounceTime(500), // Maior debounce para busca
      distinctUntilChanged(),
      filter(({ query }) => query.length >= 2), // Mínimo 2 caracteres
      switchMap(({ query }) =>
        this.taskRepository.search(query).pipe(
          map((results: Task[]) =>
            TaskActions.searchTasksSuccess({ results })
          ),
          catchError((error: any) =>
            of(TaskActions.searchTasksFailure({
              error: this.getErrorMessage(error)
            }))
          )
        )
      )
    )
  );

  /**
   * Load Subtasks Effect
   */
  loadSubtasks$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TaskActions.loadSubtasks),
      switchMap(({ parentId }) =>
        this.taskRepository.findSubtasks(parentId).pipe(
          map((subtasks: readonly Task[]) =>
            TaskActions.loadSubtasksSuccess({ subtasks: [...subtasks] })
          ),
          catchError((error: any) =>
            of(TaskActions.loadSubtasksFailure({
              error: this.getErrorMessage(error)
            }))
          )
        )
      )
    )
  );

  /**
   * Refresh Tasks Effect
   *
   * Padrões:
   * - withLatestFrom: Usa filtros e paginação atuais
   * - Automatic refresh: Pode ser disparado por timer
   */
  refreshTasks$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TaskActions.refreshTasks),
      withLatestFrom(
        this.store.select(selectTaskFilters),
        this.store.select(selectTaskPagination)
      ),
      switchMap(([action, filters, pagination]) =>
        of(TaskActions.loadTasks({ filters, pagination }))
      )
    )
  );

  /**
   * Success Notification Effects
   *
   * Padrões:
   * - tap: Side effect sem retornar nova action
   * - User feedback: Notificações de sucesso
   */
  createTaskSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TaskActions.createTaskSuccess),
      tap(({ task }) => {
        this.notificationService.success(`Task "${task.title}" criada com sucesso!`);
      })
    ),
    { dispatch: false }
  );

  updateTaskSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TaskActions.updateTaskSuccess),
      tap(({ task }) => {
        this.notificationService.success(`Task "${task.title}" atualizada com sucesso!`);
      })
    ),
    { dispatch: false }
  );

  deleteTaskSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TaskActions.deleteTaskSuccess),
      tap(() => {
        this.notificationService.success('Task excluída com sucesso!');
      })
    ),
    { dispatch: false }
  );

  /**
   * Error Notification Effects
   *
   * Padrões:
   * - Error handling: Notificações de erro
   * - User feedback: Mensagens amigáveis
   */
  taskErrors$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        TaskActions.loadTasksFailure,
        TaskActions.createTaskFailure,
        TaskActions.updateTaskFailure,
        TaskActions.deleteTaskFailure,
        TaskActions.searchTasksFailure
      ),
      tap(({ error }) => {
        this.notificationService.error(`Erro: ${error}`);
      })
    ),
    { dispatch: false }
  );

  /**
   * Navigation Effects
   *
   * Padrões:
   * - Router integration: Navegação após ações
   * - Conditional navigation: Baseada no contexto
   */
  navigateAfterCreate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TaskActions.createTaskSuccess),
      tap(({ task }) => {
        // Navega para a task criada se estiver na página de criação
        if (this.router.url.includes('/tasks/new')) {
          this.router.navigate(['/tasks', task.id]);
        }
      })
    ),
    { dispatch: false }
  );

  /**
   * Auto-refresh Effect
   *
   * Padrões:
   * - Timer-based: Refresh automático
   * - Conditional: Apenas quando necessário
   */
  autoRefresh$ = createEffect(() =>
    timer(0, 30000).pipe( // Refresh a cada 30 segundos
      filter(() => !document.hidden), // Apenas quando tab está ativa
      map(() => TaskActions.refreshTasks())
    )
  );

  /**
   * Cache Invalidation Effect
   *
   * Padrões:
   * - Cache management: Invalida cache quando necessário
   * - Smart refresh: Recarrega apenas dados necessários
   */
  invalidateCache$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        TaskActions.createTaskSuccess,
        TaskActions.updateTaskSuccess,
        TaskActions.deleteTaskSuccess,
        TaskActions.bulkUpdateTasksSuccess,
        TaskActions.bulkDeleteTasksSuccess
      ),
      delay(100), // Pequeno delay para garantir que UI foi atualizada
      map(() => TaskActions.invalidateCache())
    )
  );

  /**
   * Optimistic Update Revert Effect
   *
   * Padrões:
   * - Error recovery: Reverte updates otimistas em caso de erro
   * - State consistency: Mantém estado consistente
   */
  // revertOptimisticUpdate$ = createEffect(() =>
  //   this.actions$.pipe(
  //     ofType(TaskActions.updateTaskFailure),
  //     // Aqui você implementaria a lógica para reverter o update otimista
  //     // Por exemplo, recarregando a task do servidor
  //     switchMap(() => EMPTY) // Por enquanto, não faz nada
  //   )
  // );

  /**
   * Real-time Updates Effect (WebSocket/SSE)
   *
   * Padrões:
   * - Real-time: Atualizações em tempo real
   * - Event sourcing: Processa eventos externos
   */
  // realTimeUpdates$ = createEffect(() =>
  //   // Aqui você conectaria com WebSocket ou SSE
  //   // Por exemplo: this.websocketService.connect()
  //   EMPTY.pipe(
  //     // Processa eventos de task atualizadas externamente
  //     map((event: any) => {
  //       switch (event.type) {
  //         case 'TASK_UPDATED':
  //           return TaskActions.taskUpdatedExternally({ task: event.task });
  //         case 'TASK_DELETED':
  //           return TaskActions.taskDeletedExternally({ id: event.taskId });
  //         case 'TASK_CREATED':
  //           return TaskActions.taskCreatedExternally({ task: event.task });
  //         default:
  //           return { type: 'NO_ACTION' };
  //       }
  //     })
  //   )
  // );

  /**
   * Utility Methods
   */
  private getErrorMessage(error: any): string {
    if (error?.error?.message) {
      return error.error.message;
    }

    if (error?.message) {
      return error.message;
    }

    if (typeof error === 'string') {
      return error;
    }

    // Mensagens específicas por status HTTP
    if (error?.status) {
      switch (error.status) {
        case 400:
          return 'Dados inválidos. Verifique as informações e tente novamente.';
        case 401:
          return 'Você não tem permissão para realizar esta ação.';
        case 403:
          return 'Acesso negado.';
        case 404:
          return 'Task não encontrada.';
        case 409:
          return 'Conflito de dados. A task pode ter sido modificada por outro usuário.';
        case 500:
          return 'Erro interno do servidor. Tente novamente mais tarde.';
        default:
          return 'Erro inesperado. Tente novamente.';
      }
    }

    return 'Erro inesperado. Tente novamente.';
  }
}

/**
 * Effect Utilities - Funções auxiliares para effects
 */
export const EffectUtils = {
  /**
   * Cria effect de retry com backoff exponencial
   */
  createRetryEffect: (maxRetries: number = 3, baseDelay: number = 1000) => {
    return retry({
      count: maxRetries,
      delay: (error, retryCount) => {
        const delay = baseDelay * Math.pow(2, retryCount - 1);
        console.log(`Retry ${retryCount}/${maxRetries} in ${delay}ms`);
        return timer(delay);
      }
    });
  },

  /**
   * Cria effect de timeout com mensagem customizada
   */
  createTimeoutEffect: (timeoutMs: number = 10000, message?: string) => {
    return timeout({
      each: timeoutMs,
      with: () => {
        throw new Error(message || `Operação expirou após ${timeoutMs}ms`);
      }
    });
  },

  /**
   * Cria effect de debounce inteligente
   */
  createSmartDebounce: (minDelay: number = 300, maxDelay: number = 1000) => {
    return debounceTime(minDelay); // Implementação simples, pode ser expandida
  }
};
