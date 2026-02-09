# Conceitos Avançados do Angular - Projeto Task Manager

Este projeto foi desenvolvido como um exemplo prático e educacional dos conceitos mais avançados do Angular, servindo como referência de estudo para desenvolvedores que desejam aprofundar seus conhecimentos no framework.

## 📚 Índice de Conceitos Implementados

### 1. Clean Code e Princípios SOLID

#### Single Responsibility Principle (SRP)
- **Localização**: `src/app/core/services/`
- **Exemplo**: Cada service tem uma única responsabilidade
  - `AuthService`: Apenas autenticação
  - `NotificationService`: Apenas notificações
  - `TaskRepositoryService`: Apenas operações de task

#### Open/Closed Principle (OCP)
- **Localização**: `src/app/core/services/abstract-repository.service.ts`
- **Implementação**: Repository abstrato extensível sem modificação
- **Benefício**: Novos repositórios podem ser criados sem alterar código existente

#### Liskov Substitution Principle (LSP)
- **Localização**: `src/app/store/reducers/`
- **Implementação**: Reducers podem ser substituídos sem quebrar funcionalidade
- **Exemplo**: Diferentes implementações de repository seguem a mesma interface

#### Interface Segregation Principle (ISP)
- **Localização**: `src/app/core/models/`
- **Implementação**: Interfaces específicas e focadas
- **Exemplo**: `CreateTaskDto`, `UpdateTaskDto` - interfaces específicas para cada operação

#### Dependency Inversion Principle (DIP)
- **Localização**: Todo o projeto
- **Implementação**: Dependency Injection do Angular
- **Exemplo**: Services injetados via `inject()` function

### 2. Design Patterns

#### Observer Pattern
- **Localização**: `src/app/core/services/notification.service.ts`
- **Implementação**: RxJS Subjects e Observables
- **Uso**: Sistema de notificações reativo

```typescript
// Exemplo de uso
private readonly notificationsSubject = new Subject<Notification>();
get notifications$(): Observable<Notification> {
  return this.notificationsSubject.asObservable();
}
```

#### Singleton Pattern
- **Localização**: Services com `providedIn: 'root'`
- **Implementação**: Angular DI garante instância única
- **Exemplo**: `AuthService`, `NotificationService`

#### Factory Pattern
- **Localização**: `src/app/shared/components/atoms/button/button.component.ts`
- **Implementação**: `ButtonPresets` para criar botões pré-configurados
- **Benefício**: Criação simplificada de objetos complexos

#### Repository Pattern
- **Localização**: `src/app/core/services/abstract-repository.service.ts`
- **Implementação**: Abstração de acesso a dados
- **Benefício**: Separação entre lógica de negócio e acesso a dados

#### Template Method Pattern
- **Localização**: `src/app/core/services/abstract-repository.service.ts`
- **Implementação**: Métodos abstratos que definem o esqueleto do algoritmo
- **Exemplo**: `findById()`, `create()`, `update()`, `delete()`

#### Strategy Pattern
- **Localização**: `src/app/core/guards/auth.guard.ts`
- **Implementação**: Diferentes estratégias de autenticação
- **Exemplo**: `roleGuard()`, `permissionGuard()`, `ownershipGuard()`

#### Command Pattern
- **Localização**: `src/app/store/actions/task.actions.ts`
- **Implementação**: NgRx Actions como comandos
- **Benefício**: Encapsulamento de operações como objetos

### 3. Design System e Componentização

#### Atomic Design
- **Localização**: `src/app/shared/components/`
- **Estrutura**:
  - `atoms/`: Componentes básicos (Button, Input)
  - `molecules/`: Combinações de atoms
  - `organisms/`: Componentes complexos
  - `templates/`: Layouts de página

#### Design Tokens
- **Localização**: `src/app/shared/design-tokens/tokens.ts`
- **Implementação**: Sistema centralizado de cores, tipografia, espaçamento
- **Benefício**: Consistência visual e facilidade de manutenção

```typescript
// Exemplo de uso de tokens
export const colors = {
  primary: {
    500: '#2196f3', // Main primary
    // ... outras variações
  }
} as const;
```

#### Component Patterns
- **OnPush Change Detection**: Performance otimizada
- **Input/Output Pattern**: Comunicação clara entre componentes
- **Content Projection**: Flexibilidade com `ng-content`
- **Host Binding/Listener**: Interação com elemento host

### 4. Dependency Injection Avançado

#### Inject Function (Angular 14+)
- **Localização**: Todo o projeto
- **Implementação**: Nova sintaxe funcional para DI
- **Exemplo**:

```typescript
export class TaskComponent {
  private readonly store = inject(Store);
  private readonly router = inject(Router);
}
```

#### Providers Configuration
- **Localização**: `src/app/app.config.ts`
- **Implementação**: Configuração moderna de providers
- **Benefício**: Tree-shaking e performance melhorada

### 5. RxJS e Programação Reativa

#### Observables e Subjects
- **Localização**: `src/app/core/services/`
- **Implementação**: BehaviorSubject, Subject, Observable
- **Padrões**: Hot vs Cold Observables

#### Operators Avançados
- **Localização**: `src/app/store/effects/task.effects.ts`
- **Implementação**: 
  - `switchMap`: Cancela requisições anteriores
  - `mergeMap`: Múltiplas requisições simultâneas
  - `concatMap`: Execução sequencial
  - `exhaustMap`: Ignora novas até completar atual

```typescript
// Exemplo de uso avançado
loadTasks$ = createEffect(() =>
  this.actions$.pipe(
    ofType(TaskActions.loadTasks),
    debounceTime(300),
    distinctUntilChanged(),
    switchMap(({ filters, pagination }) =>
      this.taskRepository.findPaginated(pagination).pipe(
        map(response => TaskActions.loadTasksSuccess({ response })),
        catchError(error => of(TaskActions.loadTasksFailure({ error }))),
        retry({ count: 2, delay: 1000 })
      )
    )
  )
);
```

### 6. State Management com NgRx

#### Store Architecture
- **Localização**: `src/app/store/`
- **Implementação**: Redux pattern com NgRx
- **Estrutura**:
  - Actions: Eventos da aplicação
  - Reducers: Funções puras para mudança de estado
  - Effects: Side effects (API calls)
  - Selectors: Queries do estado

#### Memoized Selectors
- **Localização**: `src/app/store/selectors/task.selectors.ts`
- **Implementação**: Seletores com cache automático
- **Benefício**: Performance otimizada

```typescript
// Exemplo de selector composto
export const selectFilteredTasks = createSelector(
  selectAllTasks,
  selectTaskFilters,
  (tasks, filters) => {
    // Lógica de filtro complexa
    return filteredTasks;
  }
);
```

#### Effects para Side Effects
- **Localização**: `src/app/store/effects/task.effects.ts`
- **Implementação**: Isolamento de efeitos colaterais
- **Padrões**: Error handling, retry logic, debouncing

### 7. Lazy Loading e Performance

#### Route-based Code Splitting
- **Localização**: `src/app/app.routes.ts`
- **Implementação**: Módulos carregados sob demanda
- **Benefício**: Redução do bundle inicial

```typescript
// Exemplo de lazy loading
{
  path: 'tasks',
  loadChildren: () => import('./features/tasks/tasks.routes').then(m => m.taskRoutes)
}
```

#### OnPush Change Detection
- **Localização**: Todos os componentes
- **Implementação**: `ChangeDetectionStrategy.OnPush`
- **Benefício**: Performance otimizada

#### Preloading Strategies
- **Localização**: `src/app/app.config.ts`
- **Implementação**: `PreloadAllModules`
- **Benefício**: Carregamento inteligente de módulos

### 8. Routing e Guards Avançados

#### Functional Guards (Angular 15+)
- **Localização**: `src/app/core/guards/auth.guard.ts`
- **Implementação**: Guards funcionais em vez de classes
- **Benefício**: Mais simples e funcional

```typescript
// Exemplo de functional guard
export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  return authService.isAuthenticated$;
};
```

#### Composite Guards
- **Implementação**: Combinação de múltiplos guards
- **Exemplo**: `compositeGuard([authGuard, roleGuard(['ADMIN'])])`

#### Dynamic Guards
- **Implementação**: Guards criados dinamicamente baseados em configuração
- **Exemplo**: `createDynamicGuard({ requireAuth: true, requiredRoles: ['ADMIN'] })`

### 9. Forms Avançados

#### ControlValueAccessor
- **Localização**: `src/app/shared/components/atoms/input/input.component.ts`
- **Implementação**: Integração completa com Angular Forms
- **Benefício**: Componentes customizados que funcionam com forms

#### Custom Validators
- **Localização**: `src/app/shared/components/atoms/input/input.component.ts`
- **Implementação**: Validadores específicos (CPF, CNPJ, senha forte)
- **Exemplo**:

```typescript
static strongPassword(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  if (!value) return null;
  
  const errors: string[] = [];
  if (value.length < 8) errors.push('Mínimo 8 caracteres');
  if (!/[A-Z]/.test(value)) errors.push('Uma letra maiúscula');
  // ... mais validações
  
  return errors.length > 0 ? { strongPassword: { message: errors.join(', ') } } : null;
}
```

### 10. Pipes e Directives Customizados

#### Custom Pipes
- **Localização**: `src/app/shared/pipes/task-status.pipe.ts`
- **Implementação**: 
  - Pure pipes para performance
  - Memoization para cache
  - Internacionalização

#### Custom Directives
- **Localização**: `src/app/shared/directives/click-outside.directive.ts`
- **Implementação**:
  - Event handling avançado
  - Zone.js integration
  - Memory management

```typescript
// Exemplo de directive avançada
@Directive({
  selector: '[clickOutside]',
  standalone: true
})
export class ClickOutsideDirective implements OnInit, OnDestroy {
  @Output() clickOutside = new EventEmitter<MouseEvent>();
  
  ngOnInit(): void {
    this.ngZone.runOutsideAngular(() => {
      fromEvent<MouseEvent>(document, 'click')
        .pipe(takeUntil(this.destroy$))
        .subscribe(event => {
          if (this.shouldEmitEvent(event)) {
            this.ngZone.run(() => this.clickOutside.emit(event));
          }
        });
    });
  }
}
```

### 11. TypeScript Avançado

#### Branded Types
- **Localização**: `src/app/core/models/user.interface.ts`
- **Implementação**: Type safety adicional
- **Exemplo**:

```typescript
export type Email = string & { readonly __brand: 'Email' };
export type UserId = string & { readonly __brand: 'UserId' };
```

#### Template Literal Types
- **Implementação**: Types dinâmicos baseados em strings
- **Exemplo**:

```typescript
export type Permission = 
  | `task:${TaskAction}`
  | `user:${UserAction}`
  | 'admin:all';
```

#### Utility Types
- **Implementação**: Uso extensivo de utility types
- **Exemplo**: `Partial<T>`, `Pick<T, K>`, `Omit<T, K>`, `Record<K, V>`

#### Generics Avançados
- **Localização**: `src/app/core/services/abstract-repository.service.ts`
- **Implementação**: Repository genérico reutilizável

### 12. Testes (Estrutura Preparada)

#### Unit Tests
- **Framework**: Vitest (configurado)
- **Padrões**: AAA (Arrange, Act, Assert)
- **Mocking**: Services e dependencies

#### Integration Tests
- **Ferramentas**: Angular Testing Utilities
- **Foco**: Interação entre componentes

#### E2E Tests
- **Framework**: Cypress (configurado)
- **Cobertura**: Fluxos críticos da aplicação

### 13. Arquitetura Modular

#### Core Module Pattern
- **Localização**: `src/app/core/`
- **Conteúdo**: Services singleton, guards, interceptors
- **Princípio**: Carregado apenas uma vez

#### Shared Module Pattern
- **Localização**: `src/app/shared/`
- **Conteúdo**: Componentes, pipes, directives reutilizáveis
- **Princípio**: Importado por feature modules

#### Feature Modules
- **Estrutura**: Módulos específicos por funcionalidade
- **Benefício**: Organização e lazy loading

### 14. Performance Optimization

#### Change Detection Strategy
- **Implementação**: OnPush em todos os componentes
- **Benefício**: Redução de ciclos de detecção

#### TrackBy Functions
- **Uso**: Em *ngFor para performance
- **Exemplo**:

```typescript
trackByTaskId(index: number, task: Task): string {
  return task.id;
}
```

#### Lazy Loading
- **Implementação**: Módulos e componentes sob demanda
- **Benefício**: Redução do bundle inicial

#### Preloading Strategies
- **Configuração**: Carregamento inteligente de recursos
- **Tipos**: PreloadAllModules, custom strategies

### 15. Accessibility (A11y)

#### ARIA Labels
- **Implementação**: Em todos os componentes interativos
- **Exemplo**: `aria-label`, `aria-describedby`, `role`

#### Keyboard Navigation
- **Suporte**: Navegação completa por teclado
- **Implementação**: Focus management, skip links

#### Screen Reader Support
- **Implementação**: Estrutura semântica adequada
- **Ferramentas**: ARIA live regions, landmarks

#### Color Contrast
- **Implementação**: Cores com contraste adequado
- **Suporte**: High contrast mode

### 16. Internationalization (i18n)

#### Estrutura Preparada
- **Pipes**: Suporte a múltiplos idiomas
- **Tokens**: Traduções centralizadas
- **Exemplo**:

```typescript
const STATUS_TRANSLATIONS: Record<TaskStatus, Record<string, StatusTranslation>> = {
  [TaskStatus.TODO]: {
    'pt-BR': { label: 'A Fazer', description: 'Tarefa ainda não iniciada' },
    'en-US': { label: 'To Do', description: 'Task not started yet' }
  }
};
```

### 17. Error Handling

#### Global Error Handler
- **Localização**: `src/app/app.ts`
- **Implementação**: Captura de erros globais
- **Integração**: Com sistema de notificações

#### HTTP Error Interceptor
- **Estrutura**: Preparada para interceptação de erros HTTP
- **Benefício**: Tratamento centralizado de erros de API

#### Retry Logic
- **Implementação**: Em effects e services
- **Padrões**: Exponential backoff, circuit breaker

### 18. Security

#### Route Guards
- **Implementação**: Proteção baseada em roles e permissões
- **Tipos**: Authentication, authorization, ownership

#### Input Sanitization
- **Implementação**: Validação e sanitização de inputs
- **Proteção**: XSS, injection attacks

#### JWT Token Management
- **Implementação**: Refresh automático, storage seguro
- **Padrões**: Token rotation, secure storage

### 19. DevOps e CI/CD (Estrutura)

#### Build Optimization
- **Configuração**: Bundle analysis, tree-shaking
- **Ferramentas**: Angular CLI, Vite

#### Environment Configuration
- **Implementação**: Múltiplos ambientes
- **Variáveis**: Development, staging, production

#### Linting e Formatting
- **Ferramentas**: ESLint, Prettier
- **Configuração**: Rules customizadas

### 20. Clean Architecture

#### Layers Separation
- **Core**: Regras de negócio
- **Infrastructure**: Acesso a dados
- **Presentation**: UI components
- **Application**: Use cases e orchestration

#### Dependency Direction
- **Princípio**: Dependências apontam para dentro
- **Implementação**: Interfaces e abstrações

## 🚀 Como Estudar Este Projeto

### 1. Ordem Recomendada de Estudo

1. **Fundamentos**: Comece pelos models e interfaces (`src/app/core/models/`)
2. **Services**: Estude os services core (`src/app/core/services/`)
3. **State Management**: Analise o NgRx store (`src/app/store/`)
4. **Components**: Examine os componentes shared (`src/app/shared/components/`)
5. **Routing**: Entenda a estrutura de rotas (`src/app/app.routes.ts`)

### 2. Exercícios Práticos

1. **Crie um novo reducer** para gerenciar estado de usuários
2. **Implemente um novo guard** para verificar permissões específicas
3. **Desenvolva um componente** seguindo o atomic design
4. **Adicione um novo pipe** para formatação de dados
5. **Crie uma directive** para funcionalidade específica

### 3. Conceitos para Aprofundar

1. **RxJS**: Estude os operators em detalhes
2. **NgRx**: Implemente effects mais complexos
3. **TypeScript**: Explore types avançados
4. **Performance**: Analise bundle size e otimizações
5. **Testing**: Implemente testes para cada conceito

## 📖 Recursos Adicionais

### Documentação Oficial
- [Angular Documentation](https://angular.dev)
- [NgRx Documentation](https://ngrx.io)
- [RxJS Documentation](https://rxjs.dev)

### Livros Recomendados
- "Clean Code" by Robert C. Martin
- "Design Patterns" by Gang of Four
- "Angular Development with TypeScript" by Yakov Fain

### Cursos e Tutoriais
- Angular University
- Ultimate Angular
- Pluralsight Angular Path

## 🎯 Próximos Passos

1. **Implementar testes** para todos os conceitos
2. **Adicionar mais features** seguindo os padrões estabelecidos
3. **Otimizar performance** com técnicas avançadas
4. **Implementar PWA** features
5. **Adicionar monitoramento** e analytics

Este projeto serve como uma base sólida para entender e aplicar os conceitos mais avançados do Angular em projetos reais. Cada arquivo contém comentários detalhados explicando os conceitos aplicados e as decisões arquiteturais tomadas.
