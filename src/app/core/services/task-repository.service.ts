/**
 * Task Repository Service - Implementação concreta do Repository Pattern
 *
 * Conceitos aplicados:
 * - Repository Pattern
 * - Dependency Injection
 * - RxJS e Programação Reativa
 * - Error Handling
 * - Clean Architecture
 */

import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map, delay, of } from 'rxjs';
import { AbstractRepositoryService } from './abstract-repository.service';
import {
  Task,
  CreateTaskDto,
  UpdateTaskDto,
  TaskFilters,
  PaginatedResponse,
  PaginationParams,
  TaskStatus,
  TaskPriority,
  ApiResponse
} from '../models';
import { v4 as uuidv4 } from 'uuid';

/**
 * Implementação concreta do Repository para Tasks
 *
 * Demonstra:
 * - Dependency Injection com inject()
 * - Template Method Pattern (herda de AbstractRepositoryService)
 * - Strategy Pattern para diferentes tipos de busca
 * - Observer Pattern com RxJS
 */
@Injectable({
  providedIn: 'root'
})
export class TaskRepositoryService extends AbstractRepositoryService<Task, string> {

  // Dependency Injection usando a nova sintaxe inject()
  private readonly http = inject(HttpClient);

  // Base URL para a API - poderia vir de um service de configuração
  private readonly baseUrl = '/api/tasks';

  // Mock data para demonstração (em produção viria de uma API real)
  private mockTasks: Task[] = [
    {
      id: '1',
      title: 'Implementar autenticação JWT',
      description: 'Criar sistema de autenticação usando JWT tokens com refresh token',
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.HIGH,
      dueDate: new Date('2024-03-15'),
      assignedTo: 'dev-001',
      tags: ['authentication', 'security', 'backend'],
      estimatedHours: 16,
      actualHours: 8,
      parentTaskId: null,
      subtasks: ['2'],
      createdAt: new Date('2024-02-01'),
      updatedAt: new Date('2024-02-10'),
      createdBy: 'manager-001',
      updatedBy: 'dev-001'
    },
    {
      id: '2',
      title: 'Criar middleware de validação JWT',
      description: 'Implementar middleware para validar tokens JWT em todas as rotas protegidas',
      status: TaskStatus.TODO,
      priority: TaskPriority.MEDIUM,
      dueDate: new Date('2024-03-10'),
      assignedTo: 'dev-001',
      tags: ['authentication', 'middleware'],
      estimatedHours: 4,
      actualHours: null,
      parentTaskId: '1',
      subtasks: [],
      createdAt: new Date('2024-02-01'),
      updatedAt: new Date('2024-02-01'),
      createdBy: 'manager-001',
      updatedBy: 'manager-001'
    }
  ];

  /**
   * Implementação do método abstrato fetchById
   * Strategy Pattern: diferentes estratégias de busca
   */
  protected fetchById(id: string): Observable<Task | null> {
    // Em produção, faria uma chamada HTTP real
    // return this.http.get<ApiResponse<Task>>(`${this.baseUrl}/${id}`)
    //   .pipe(map(response => response.data || null));

    // Mock implementation para demonstração
    return of(this.mockTasks.find(task => task.id === id) || null).pipe(
      delay(500) // Simula latência de rede
    );
  }

  /**
   * Implementação do método abstrato fetchAll
   */
  protected fetchAll(): Observable<readonly Task[]> {
    // Mock implementation
    return of([...this.mockTasks]).pipe(
      delay(300)
    );
  }

  /**
   * Implementação do método abstrato fetchPaginated
   */
  protected override fetchPaginated(params: PaginationParams): Observable<PaginatedResponse<Task>> {
    // Em produção:
    // const httpParams = this.buildHttpParams(params);
    // return this.http.get<PaginatedResponse<Task>>(this.baseUrl, { params: httpParams });

    // Mock implementation com paginação
    const startIndex = (params.page - 1) * params.limit;
    const endIndex = startIndex + params.limit;
    const paginatedTasks = this.mockTasks.slice(startIndex, endIndex);

    const response: PaginatedResponse<Task> = {
      data: paginatedTasks,
      total: this.mockTasks.length,
      page: params.page,
      limit: params.limit,
      totalPages: Math.ceil(this.mockTasks.length / params.limit)
    };

    return of(response).pipe(delay(400));
  }

  /**
   * Implementação do método abstrato performCreate
   */
  protected performCreate(taskDto: CreateTaskDto): Observable<Task> {
    // Em produção:
    // return this.http.post<ApiResponse<Task>>(this.baseUrl, taskDto)
    //   .pipe(map(response => response.data!));

    // Mock implementation
    const newTask: Task = {
      id: uuidv4(),
      ...taskDto,
      status: TaskStatus.TODO,
      actualHours: null,
      subtasks: [],
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: 'current-user', // Em produção viria do contexto de autenticação
      updatedBy: 'current-user'
    };

    this.mockTasks.push(newTask);
    return of(newTask).pipe(delay(600));
  }

  /**
   * Implementação do método abstrato performUpdate
   */
  protected performUpdate(id: string, updates: Partial<UpdateTaskDto>): Observable<Task> {
    // Mock implementation
    const taskIndex = this.mockTasks.findIndex(task => task.id === id);
    if (taskIndex === -1) {
      throw new Error(`Task with id ${id} not found`);
    }

    const updatedTask: Task = {
      ...this.mockTasks[taskIndex],
      ...updates,
      updatedAt: new Date(),
      updatedBy: 'current-user'
    };

    this.mockTasks[taskIndex] = updatedTask;
    return of(updatedTask).pipe(delay(500));
  }

  /**
   * Implementação do método abstrato performDelete
   */
  protected performDelete(id: string): Observable<void> {
    // Mock implementation
    const taskIndex = this.mockTasks.findIndex(task => task.id === id);
    if (taskIndex === -1) {
      throw new Error(`Task with id ${id} not found`);
    }

    this.mockTasks.splice(taskIndex, 1);
    return of(void 0).pipe(delay(400));
  }

  /**
   * Implementação do método abstrato extractId
   */
  protected extractId(entity: Task): string {
    return entity.id;
  }

  /**
   * Validação específica para criação de tasks
   * Strategy Pattern: diferentes estratégias de validação
   */
  protected override validateForCreate(taskDto: CreateTaskDto): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!taskDto.title?.trim()) {
      errors.push('Title is required');
    }

    if (taskDto.title && taskDto.title.length > 200) {
      errors.push('Title must be less than 200 characters');
    }

    if (taskDto.estimatedHours !== null && taskDto.estimatedHours < 0) {
      errors.push('Estimated hours must be positive');
    }

    if (taskDto.dueDate && taskDto.dueDate < new Date()) {
      errors.push('Due date cannot be in the past');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Método específico para buscar tasks com filtros
   * Demonstra extensibilidade do Repository Pattern
   */
  findByFilters(filters: TaskFilters, pagination?: PaginationParams): Observable<PaginatedResponse<Task>> {
    // Em produção seria uma chamada HTTP com query parameters
    let filteredTasks = [...this.mockTasks];

    // Aplicar filtros
    if (filters.status?.length) {
      filteredTasks = filteredTasks.filter(task =>
        filters.status!.includes(task.status)
      );
    }

    if (filters.priority?.length) {
      filteredTasks = filteredTasks.filter(task =>
        filters.priority!.includes(task.priority)
      );
    }

    if (filters.assignedTo?.length) {
      filteredTasks = filteredTasks.filter(task =>
        task.assignedTo && filters.assignedTo!.includes(task.assignedTo)
      );
    }

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filteredTasks = filteredTasks.filter(task =>
        task.title.toLowerCase().includes(searchLower) ||
        task.description.toLowerCase().includes(searchLower)
      );
    }

    // Aplicar paginação se fornecida
    if (pagination) {
      const startIndex = (pagination.page - 1) * pagination.limit;
      const endIndex = startIndex + pagination.limit;
      const paginatedTasks = filteredTasks.slice(startIndex, endIndex);

      return of({
        data: paginatedTasks,
        total: filteredTasks.length,
        page: pagination.page,
        limit: pagination.limit,
        totalPages: Math.ceil(filteredTasks.length / pagination.limit)
      }).pipe(delay(400));
    }

    return of({
      data: filteredTasks,
      total: filteredTasks.length,
      page: 1,
      limit: filteredTasks.length,
      totalPages: 1
    }).pipe(delay(400));
  }

  /**
   * Método para buscar subtasks de uma task
   */
  findSubtasks(parentId: string): Observable<readonly Task[]> {
    const subtasks = this.mockTasks.filter(task => task.parentTaskId === parentId);
    return of(subtasks).pipe(delay(200));
  }

  /**
   * Método para buscar tasks por texto
   */
  search(query: string): Observable<Task[]> {
    const searchLower = query.toLowerCase();
    const results = this.mockTasks.filter(task =>
      task.title.toLowerCase().includes(searchLower) ||
      task.description.toLowerCase().includes(searchLower) ||
      task.tags.some(tag => tag.toLowerCase().includes(searchLower))
    );
    return of(results).pipe(delay(300));
  }

  /**
   * Método para atualização em lote
   */
  bulkUpdate(ids: string[], updates: Partial<Task>): Observable<Task[]> {
    const updatedTasks: Task[] = [];

    ids.forEach(id => {
      const taskIndex = this.mockTasks.findIndex(task => task.id === id);
      if (taskIndex !== -1) {
        const updatedTask: Task = {
          ...this.mockTasks[taskIndex],
          ...updates,
          updatedAt: new Date(),
          updatedBy: 'current-user'
        };
        this.mockTasks[taskIndex] = updatedTask;
        updatedTasks.push(updatedTask);
      }
    });

    return of(updatedTasks).pipe(delay(600));
  }

  /**
   * Método para exclusão em lote
   */
  bulkDelete(ids: string[]): Observable<void> {
    ids.forEach(id => {
      const taskIndex = this.mockTasks.findIndex(task => task.id === id);
      if (taskIndex !== -1) {
        this.mockTasks.splice(taskIndex, 1);
      }
    });

    return of(void 0).pipe(delay(500));
  }

  /**
   * Método para buscar tasks com paginação e filtros
   */
  override findPaginated(params: PaginationParams & { filters?: Partial<TaskFilters> }): Observable<PaginatedResponse<Task>> {
    let filteredTasks = [...this.mockTasks];

    // Aplicar filtros se fornecidos
    if (params.filters) {
      const filters = params.filters;

      if (filters.status?.length) {
        filteredTasks = filteredTasks.filter(task =>
          filters.status!.includes(task.status)
        );
      }

      if (filters.priority?.length) {
        filteredTasks = filteredTasks.filter(task =>
          filters.priority!.includes(task.priority)
        );
      }

      if (filters.assignedTo?.length) {
        filteredTasks = filteredTasks.filter(task =>
          task.assignedTo && filters.assignedTo!.includes(task.assignedTo)
        );
      }

      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        filteredTasks = filteredTasks.filter(task =>
          task.title.toLowerCase().includes(searchLower) ||
          task.description.toLowerCase().includes(searchLower)
        );
      }

      if (filters.tags?.length) {
        filteredTasks = filteredTasks.filter(task =>
          filters.tags!.some(tag => task.tags.includes(tag))
        );
      }

      if (filters.dueDateFrom) {
        filteredTasks = filteredTasks.filter(task =>
          task.dueDate && new Date(task.dueDate) >= new Date(filters.dueDateFrom!)
        );
      }

      if (filters.dueDateTo) {
        filteredTasks = filteredTasks.filter(task =>
          task.dueDate && new Date(task.dueDate) <= new Date(filters.dueDateTo!)
        );
      }
    }

    // Aplicar ordenação
    if (params.sortBy) {
      filteredTasks.sort((a, b) => {
        const aValue = a[params.sortBy!];
        const bValue = b[params.sortBy!];

        // Handle null/undefined values
        if (aValue == null && bValue == null) return 0;
        if (aValue == null) return 1;
        if (bValue == null) return -1;

        if (aValue < bValue) return params.sortOrder === 'asc' ? -1 : 1;
        if (aValue > bValue) return params.sortOrder === 'asc' ? 1 : -1;
        return 0;
      });
    }

    // Aplicar paginação
    const startIndex = (params.page - 1) * params.limit;
    const endIndex = startIndex + params.limit;
    const paginatedTasks = filteredTasks.slice(startIndex, endIndex);

    const response: PaginatedResponse<Task> = {
      data: paginatedTasks,
      total: filteredTasks.length,
      page: params.page,
      limit: params.limit,
      totalPages: Math.ceil(filteredTasks.length / params.limit)
    };

    return of(response).pipe(delay(400));
  }

  /**
   * Método para atualizar status de uma task
   * Demonstra métodos específicos do domínio
   */
  updateStatus(id: string, status: TaskStatus): Observable<Task> {
    return this.update(id, { status });
  }

  /**
   * Hook sobrescrito para comportamento específico após criação
   */
  protected override onEntityCreated(task: Task): void {
    console.log(`Task created: ${task.title}`);
    // Aqui poderia disparar eventos, notificações, etc.
  }

  /**
   * Hook sobrescrito para comportamento específico após atualização
   */
  protected override onEntityUpdated(task: Task): void {
    console.log(`Task updated: ${task.title}`);
    // Aqui poderia disparar eventos de auditoria, notificações, etc.
  }

  /**
   * Método utilitário para construir HttpParams
   * Utility Pattern
   */
  private buildHttpParams(params: PaginationParams & Partial<TaskFilters>): HttpParams {
    let httpParams = new HttpParams()
      .set('page', params.page.toString())
      .set('limit', params.limit.toString());

    if (params.sortBy) {
      httpParams = httpParams.set('sortBy', params.sortBy);
    }

    if (params.sortOrder) {
      httpParams = httpParams.set('sortOrder', params.sortOrder);
    }

    // Adicionar outros filtros conforme necessário

    return httpParams;
  }
}
