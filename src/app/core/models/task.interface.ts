/**
 * Interface para Task - Demonstra TypeScript avançado com Generics e Union Types
 *
 * Conceitos aplicados:
 * - Interface Segregation Principle (ISP)
 * - TypeScript: Interfaces, Union Types, Generics
 * - Domain-Driven Design (DDD)
 */

// Enum para status da task - Type Safety
export enum TaskStatus {
  TODO = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  DONE = 'DONE',
  CANCELLED = 'CANCELLED'
}

// Enum para prioridade - Demonstra uso de enums
export enum TaskPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

// Interface base para entidades - DDD Entity Pattern
export interface BaseEntity {
  readonly id: string;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

// Interface para auditoria - Separation of Concerns
export interface AuditableEntity extends BaseEntity {
  readonly createdBy: string;
  readonly updatedBy: string;
}

// Interface principal da Task - Clean Architecture
export interface Task extends AuditableEntity {
  readonly title: string;
  readonly description: string;
  readonly status: TaskStatus;
  readonly priority: TaskPriority;
  readonly dueDate: Date | null;
  readonly assignedTo: string | null;
  readonly tags: readonly string[];
  readonly estimatedHours: number | null;
  readonly actualHours: number | null;
  readonly parentTaskId: string | null;
  readonly subtasks: readonly string[];
}

// DTO para criação de task - Command Pattern
export interface CreateTaskDto {
  readonly title: string;
  readonly description: string;
  readonly priority: TaskPriority;
  readonly dueDate: Date | null;
  readonly assignedTo: string | null;
  readonly tags: readonly string[];
  readonly estimatedHours: number | null;
  readonly parentTaskId: string | null;
}

// DTO para atualização de task - Partial Type Utility
export interface UpdateTaskDto extends Partial<Omit<CreateTaskDto, 'parentTaskId'>> {
  readonly status?: TaskStatus;
  readonly actualHours?: number | null;
}

// Interface para filtros - Query Object Pattern
export interface TaskFilters {
  readonly status?: TaskStatus[];
  readonly priority?: TaskPriority[];
  readonly assignedTo?: string[];
  readonly tags?: string[];
  readonly dueDateFrom?: Date;
  readonly dueDateTo?: Date;
  readonly search?: string;
}

// Interface para paginação - Repository Pattern
export interface PaginationParams {
  readonly page: number;
  readonly limit: number;
  readonly sortBy?: keyof Task;
  readonly sortOrder?: 'asc' | 'desc';
}

// Response paginado - Generic Type
export interface PaginatedResponse<T> {
  readonly data: readonly T[];
  readonly total: number;
  readonly page: number;
  readonly limit: number;
  readonly totalPages: number;
}

// Type alias para response de tasks
export type TasksResponse = PaginatedResponse<Task>;

// Generic API Response interface
export interface ApiResponse<T> {
  readonly data: T;
  readonly total?: number;
  readonly page?: number;
  readonly limit?: number;
  readonly totalPages?: number;
  readonly message?: string;
  readonly timestamp: Date;
}

// Union type para diferentes tipos de notificação
export type TaskNotificationType = 'created' | 'updated' | 'deleted' | 'status_changed' | 'due_soon';

// Interface para eventos de task - Event Sourcing Pattern
export interface TaskEvent {
  readonly id: string;
  readonly taskId: string;
  readonly type: TaskNotificationType;
  readonly payload: Record<string, unknown>;
  readonly timestamp: Date;
  readonly userId: string;
}

// Generic interface para Result Pattern - Error Handling
export interface Result<T, E = Error> {
  readonly success: boolean;
  readonly data?: T;
  readonly error?: E;
}

// Type guards para validação de tipos
export const isTask = (obj: unknown): obj is Task => {
  return typeof obj === 'object' &&
         obj !== null &&
         'id' in obj &&
         'title' in obj &&
         'status' in obj;
};

// Utility types para diferentes cenários
export type TaskSummary = Pick<Task, 'id' | 'title' | 'status' | 'priority' | 'dueDate'>;
export type TaskDetails = Omit<Task, 'subtasks'> & { subtasks: Task[] };
