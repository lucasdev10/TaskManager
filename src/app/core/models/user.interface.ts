/**
 * Interface para User - Demonstra conceitos avançados de TypeScript
 *
 * Conceitos aplicados:
 * - Domain-Driven Design (DDD)
 * - Value Objects
 * - TypeScript: Branded Types, Template Literal Types
 */

// Branded type para Email - Type Safety
export type Email = string & { readonly __brand: 'Email' };

// Branded type para UserId - Domain Modeling
export type UserId = string & { readonly __brand: 'UserId' };

// Enum para roles - RBAC (Role-Based Access Control)
export enum UserRole {
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  DEVELOPER = 'DEVELOPER',
  VIEWER = 'VIEWER'
}

// Enum para status do usuário
export enum UserStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
  PENDING = 'PENDING'
}

// Value Object para Avatar
export interface Avatar {
  readonly url: string;
  readonly alt: string;
  readonly size: 'small' | 'medium' | 'large';
}

// Value Object para Preferences
export interface UserPreferences {
  readonly theme: 'light' | 'dark' | 'auto';
  readonly language: 'pt-BR' | 'en-US' | 'es-ES';
  readonly timezone: string;
  readonly notifications: {
    readonly email: boolean;
    readonly push: boolean;
    readonly taskReminders: boolean;
    readonly weeklyReport: boolean;
  };
  readonly dashboard: {
    readonly defaultView: 'kanban' | 'list' | 'calendar';
    readonly tasksPerPage: number;
    readonly showCompletedTasks: boolean;
  };
}

// Interface principal do User
export interface User {
  readonly id: UserId;
  readonly email: Email;
  readonly firstName: string;
  readonly lastName: string;
  readonly role: UserRole;
  readonly status: UserStatus;
  readonly avatar: Avatar | null;
  readonly preferences: UserPreferences;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly lastLoginAt: Date | null;
}

// DTO para criação de usuário
export interface CreateUserDto {
  readonly email: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly role: UserRole;
}

// DTO para atualização de usuário
export interface UpdateUserDto extends Partial<Omit<CreateUserDto, 'email'>> {
  readonly status?: UserStatus;
  readonly preferences?: Partial<UserPreferences>;
}

// Interface para autenticação
export interface AuthCredentials {
  readonly email: string;
  readonly password: string;
}

// Interface para token JWT
export interface AuthToken {
  readonly accessToken: string;
  readonly refreshToken: string;
  readonly expiresIn: number;
  readonly tokenType: 'Bearer';
}

// Interface para dados do usuário autenticado
export interface AuthUser extends Omit<User, 'id'> {
  readonly id: UserId;
  readonly permissions: readonly string[];
}

// Type para permissões - Template Literal Types
export type Permission =
  | `task:${TaskAction}`
  | `user:${UserAction}`
  | `project:${ProjectAction}`
  | 'admin:all';

type TaskAction = 'create' | 'read' | 'update' | 'delete' | 'assign';
type UserAction = 'create' | 'read' | 'update' | 'delete' | 'manage_roles';
type ProjectAction = 'create' | 'read' | 'update' | 'delete' | 'manage_members';

// Utility functions para trabalhar com User
export const createEmail = (email: string): Email => {
  // Validação de email seria feita aqui
  if (!email.includes('@')) {
    throw new Error('Invalid email format');
  }
  return email as Email;
};

export const createUserId = (id: string): UserId => {
  return id as UserId;
};

export const getUserFullName = (user: User): string => {
  return `${user.firstName} ${user.lastName}`;
};

export const getUserInitials = (user: User): string => {
  return `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();
};

// Type guards
export const isUser = (obj: unknown): obj is User => {
  return typeof obj === 'object' &&
         obj !== null &&
         'id' in obj &&
         'email' in obj &&
         'role' in obj;
};

// Utility types
export type UserSummary = Pick<User, 'id' | 'firstName' | 'lastName' | 'email' | 'role'>;
export type PublicUser = Omit<User, 'preferences' | 'email'>;
