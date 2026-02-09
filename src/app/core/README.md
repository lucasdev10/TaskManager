# Core Module

## Conceito
O Core Module é um módulo singleton que contém serviços, guards, interceptors e outros recursos que devem ser carregados apenas uma vez na aplicação.

## Princípios SOLID Aplicados
- **Single Responsibility**: Cada serviço tem uma única responsabilidade
- **Open/Closed**: Extensível através de interfaces
- **Liskov Substitution**: Implementações podem ser substituídas
- **Interface Segregation**: Interfaces específicas para cada necessidade
- **Dependency Inversion**: Dependências através de abstrações

## Estrutura
```
core/
├── guards/          # Route Guards
├── interceptors/    # HTTP Interceptors
├── services/        # Serviços singleton
├── models/          # Interfaces e tipos
├── constants/       # Constantes da aplicação
└── utils/           # Utilitários
```

## Design Patterns Implementados
- **Singleton**: Serviços únicos na aplicação
- **Factory**: Para criação de objetos complexos
- **Observer**: RxJS Observables
- **Strategy**: Para diferentes estratégias de validação
