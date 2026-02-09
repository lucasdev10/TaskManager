/**
 * Abstract Repository Service - Repository Pattern + Template Method Pattern
 *
 * Conceitos aplicados:
 * - Repository Pattern
 * - Template Method Pattern
 * - Abstract Factory Pattern
 * - SOLID Principles
 * - Clean Architecture
 */

import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject, throwError, of } from 'rxjs';
import { map, catchError, tap, finalize } from 'rxjs/operators';
import { Repository, PaginatedResponse, PaginationParams } from '../models';

/**
 * Abstract Repository implementando o Repository Pattern
 *
 * Template Method Pattern: Define o esqueleto dos algoritmos de CRUD
 * permitindo que subclasses sobrescrevam etapas específicas
 */
@Injectable()
export abstract class AbstractRepositoryService<T, ID = string> implements Repository<T, ID> {

  // BehaviorSubject para cache local - Observer Pattern
  protected readonly cache$ = new BehaviorSubject<Map<ID, T>>(new Map());

  // Loading state management
  protected readonly loading$ = new BehaviorSubject<boolean>(false);

  // Error handling
  protected readonly error$ = new BehaviorSubject<Error | null>(null);

  /**
   * Template Method: Define o fluxo padrão de busca por ID
   * Subclasses podem sobrescrever métodos específicos
   */
  findById(id: ID): Observable<T | null> {
    this.setLoading(true);
    this.clearError();

    // Primeiro verifica o cache
    const cached = this.getFromCache(id);
    if (cached) {
      this.setLoading(false);
      return of(cached);
    }

    // Se não estiver no cache, busca na API
    return this.fetchById(id).pipe(
      tap(entity => {
        if (entity) {
          this.addToCache(id, entity);
        }
      }),
      catchError(error => this.handleError(error)),
      finalize(() => this.setLoading(false))
    );
  }

  /**
   * Template Method: Define o fluxo padrão de busca de todos os itens
   */
  findAll(): Observable<readonly T[]> {
    this.setLoading(true);
    this.clearError();

    return this.fetchAll().pipe(
      tap(entities => this.updateCache(entities)),
      catchError(error => this.handleError(error)),
      finalize(() => this.setLoading(false))
    );
  }

  /**
   * Template Method: Define o fluxo padrão de busca paginada
   */
  findPaginated(params: PaginationParams): Observable<PaginatedResponse<T>> {
    this.setLoading(true);
    this.clearError();

    return this.fetchPaginated(params).pipe(
      tap(response => this.updateCache(response.data)),
      catchError(error => this.handleError(error)),
      finalize(() => this.setLoading(false))
    );
  }

  /**
   * Template Method: Define o fluxo padrão de criação
   */
  create(entity: Omit<T, 'id' | 'createdAt' | 'updatedAt'>): Observable<T> {
    this.setLoading(true);
    this.clearError();

    // Validação antes da criação
    const validationResult = this.validateForCreate(entity);
    if (!validationResult.isValid) {
      return throwError(() => new Error(validationResult.errors.join(', ')));
    }

    return this.performCreate(entity).pipe(
      tap(created => {
        this.addToCache(this.extractId(created), created);
        this.onEntityCreated(created);
      }),
      catchError(error => this.handleError(error)),
      finalize(() => this.setLoading(false))
    );
  }

  /**
   * Template Method: Define o fluxo padrão de atualização
   */
  update(id: ID, updates: Partial<T>): Observable<T> {
    this.setLoading(true);
    this.clearError();

    // Validação antes da atualização
    const validationResult = this.validateForUpdate(id, updates);
    if (!validationResult.isValid) {
      return throwError(() => new Error(validationResult.errors.join(', ')));
    }

    return this.performUpdate(id, updates).pipe(
      tap(updated => {
        this.addToCache(id, updated);
        this.onEntityUpdated(updated);
      }),
      catchError(error => this.handleError(error)),
      finalize(() => this.setLoading(false))
    );
  }

  /**
   * Template Method: Define o fluxo padrão de exclusão
   */
  delete(id: ID): Observable<void> {
    this.setLoading(true);
    this.clearError();

    return this.performDelete(id).pipe(
      tap(() => {
        this.removeFromCache(id);
        this.onEntityDeleted(id);
      }),
      catchError(error => this.handleError(error)),
      finalize(() => this.setLoading(false))
    );
  }

  // Métodos abstratos que devem ser implementados pelas subclasses
  protected abstract fetchById(id: ID): Observable<T | null>;
  protected abstract fetchAll(): Observable<readonly T[]>;
  protected abstract fetchPaginated(params: PaginationParams): Observable<PaginatedResponse<T>>;
  protected abstract performCreate(entity: Omit<T, 'id' | 'createdAt' | 'updatedAt'>): Observable<T>;
  protected abstract performUpdate(id: ID, updates: Partial<T>): Observable<T>;
  protected abstract performDelete(id: ID): Observable<void>;
  protected abstract extractId(entity: T): ID;

  // Métodos de validação que podem ser sobrescritos
  protected validateForCreate(entity: Omit<T, 'id' | 'createdAt' | 'updatedAt'>): ValidationResult {
    return { isValid: true, errors: [] };
  }

  protected validateForUpdate(id: ID, updates: Partial<T>): ValidationResult {
    return { isValid: true, errors: [] };
  }

  // Hooks que podem ser sobrescritos para comportamentos específicos
  protected onEntityCreated(entity: T): void {
    // Override in subclasses if needed
  }

  protected onEntityUpdated(entity: T): void {
    // Override in subclasses if needed
  }

  protected onEntityDeleted(id: ID): void {
    // Override in subclasses if needed
  }

  // Cache management methods
  protected getFromCache(id: ID): T | null {
    return this.cache$.value.get(id) || null;
  }

  protected addToCache(id: ID, entity: T): void {
    const currentCache = new Map(this.cache$.value);
    currentCache.set(id, entity);
    this.cache$.next(currentCache);
  }

  protected removeFromCache(id: ID): void {
    const currentCache = new Map(this.cache$.value);
    currentCache.delete(id);
    this.cache$.next(currentCache);
  }

  protected updateCache(entities: readonly T[]): void {
    const newCache = new Map<ID, T>();
    entities.forEach(entity => {
      newCache.set(this.extractId(entity), entity);
    });
    this.cache$.next(newCache);
  }

  protected clearCache(): void {
    this.cache$.next(new Map());
  }

  // State management
  protected setLoading(loading: boolean): void {
    this.loading$.next(loading);
  }

  protected setError(error: Error): void {
    this.error$.next(error);
  }

  protected clearError(): void {
    this.error$.next(null);
  }

  // Error handling - Strategy Pattern
  protected handleError(error: unknown): Observable<never> {
    const processedError = this.processError(error);
    this.setError(processedError);
    return throwError(() => processedError);
  }

  protected processError(error: unknown): Error {
    if (error instanceof Error) {
      return error;
    }
    return new Error('An unexpected error occurred');
  }

  // Public getters para observar o estado
  get isLoading$(): Observable<boolean> {
    return this.loading$.asObservable();
  }

  get error(): Observable<Error | null> {
    return this.error$.asObservable();
  }

  get entities$(): Observable<readonly T[]> {
    return this.cache$.pipe(
      map(cache => Array.from(cache.values()))
    );
  }
}

// Interface para resultado de validação
interface ValidationResult {
  isValid: boolean;
  errors: string[];
}
