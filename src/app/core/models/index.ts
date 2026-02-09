/**
 * Barrel exports para models - Clean Code
 *
 * Conceitos aplicados:
 * - Barrel Pattern
 * - Clean Code: Organização de imports
 * - Separation of Concerns
 */

// Task related exports
export * from './task.interface';

// User related exports
export * from './user.interface';

export interface ApiError {
  readonly code: string;
  readonly message: string;
  readonly details?: Record<string, unknown>;
}

// HTTP Status codes enum
export enum HttpStatusCode {
  OK = 200,
  CREATED = 201,
  NO_CONTENT = 204,
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  CONFLICT = 409,
  INTERNAL_SERVER_ERROR = 500
}

// Generic repository interface - Repository Pattern
export interface Repository<T, ID = string> {
  findById(id: ID): Observable<T | null>;
  findAll(): Observable<readonly T[]>;
  create(entity: Omit<T, 'id' | 'createdAt' | 'updatedAt'>): Observable<T>;
  update(id: ID, updates: Partial<T>): Observable<T>;
  delete(id: ID): Observable<void>;
}

// Import Observable for the interface
import { Observable } from 'rxjs';

// Event interface - Event-Driven Architecture
export interface DomainEvent {
  readonly id: string;
  readonly type: string;
  readonly aggregateId: string;
  readonly payload: Record<string, unknown>;
  readonly timestamp: Date;
  readonly version: number;
}
