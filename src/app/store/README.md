# NgRx Store - State Management

## Conceitos Aplicados

### State Management Patterns
- **Redux Pattern**: Fluxo unidirecional de dados
- **Command Query Responsibility Segregation (CQRS)**: Separação entre comandos e queries
- **Event Sourcing**: Armazenamento de eventos para reconstruir estado
- **Immutability**: Estado imutável para previsibilidade

### NgRx Core Concepts
- **Store**: Único ponto de verdade para o estado da aplicação
- **Actions**: Eventos que descrevem mudanças no estado
- **Reducers**: Funções puras que calculam novo estado
- **Effects**: Manipulação de side effects (API calls, etc.)
- **Selectors**: Funções para derivar dados do estado

### Arquitetura
```
store/
├── actions/         # Action creators
├── reducers/        # State reducers
├── effects/         # Side effects
├── selectors/       # State selectors
├── models/          # State interfaces
└── index.ts         # Store configuration
```

### Benefícios
- **Previsibilidade**: Estado centralizado e imutável
- **Debuggabilidade**: DevTools para time-travel debugging
- **Testabilidade**: Funções puras são fáceis de testar
- **Performance**: OnPush change detection strategy
- **Escalabilidade**: Padrão consistente para toda aplicação

### Princípios SOLID no NgRx
- **Single Responsibility**: Cada reducer tem uma responsabilidade
- **Open/Closed**: Extensível através de novos actions/reducers
- **Liskov Substitution**: Reducers são intercambiáveis
- **Interface Segregation**: Selectors específicos para cada necessidade
- **Dependency Inversion**: Dependências através de abstrações
