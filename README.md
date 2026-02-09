# Task Manager - Projeto Angular Avançado 🚀

Um projeto educacional completo demonstrando os conceitos mais avançados do Angular, desenvolvido como referência de estudo para desenvolvedores que desejam aprofundar seus conhecimentos no framework.

## 📋 Sobre o Projeto

Este é um **gerenciador de tarefas** construído com Angular 21.1.0 que implementa os padrões e conceitos mais avançados do ecossistema Angular. O projeto foi desenvolvido com foco educacional, servindo como um exemplo prático de como aplicar conceitos avançados em um projeto real.

### 🎯 Objetivos Educacionais

- Demonstrar **Clean Code** e **Princípios SOLID** na prática
- Implementar **Design Patterns** clássicos com Angular
- Mostrar **State Management** avançado com NgRx
- Exemplificar **Componentização** e **Design System**
- Aplicar **Performance Optimization** e **Accessibility**
- Demonstrar **TypeScript** avançado e **RxJS** reativo

## 🏗️ Arquitetura do Projeto

```
src/
├── app/
│   ├── core/                 # Módulo Core (Singleton)
│   │   ├── guards/          # Route Guards
│   │   ├── services/        # Services principais
│   │   ├── models/          # Interfaces e tipos
│   │   └── constants/       # Constantes da aplicação
│   ├── shared/              # Módulo Shared (Reutilizável)
│   │   ├── components/      # Componentes reutilizáveis
│   │   │   ├── atoms/       # Componentes básicos
│   │   │   ├── molecules/   # Combinações de atoms
│   │   │   └── organisms/   # Componentes complexos
│   │   ├── pipes/           # Pipes customizados
│   │   ├── directives/      # Directives customizadas
│   │   └── design-tokens/   # Sistema de design
│   ├── features/            # Módulos de Feature
│   │   ├── auth/           # Autenticação
│   │   ├── dashboard/      # Dashboard
│   │   ├── tasks/          # Gerenciamento de tarefas
│   │   └── settings/       # Configurações
│   └── store/              # NgRx Store
│       ├── actions/        # Actions
│       ├── reducers/       # Reducers
│       ├── effects/        # Effects
│       └── selectors/      # Selectors
```

## 🔧 Tecnologias e Conceitos

### Core Technologies
- **Angular 21.1.0** - Framework principal
- **TypeScript 5.9** - Linguagem de programação
- **NgRx 18.1** - State Management
- **RxJS 7.8** - Programação reativa
- **Angular Material** - UI Components
- **SCSS** - Preprocessador CSS

### Conceitos Avançados Implementados

#### 🧹 Clean Code & SOLID
- ✅ Single Responsibility Principle
- ✅ Open/Closed Principle  
- ✅ Liskov Substitution Principle
- ✅ Interface Segregation Principle
- ✅ Dependency Inversion Principle

#### 🎨 Design Patterns
- ✅ Observer Pattern (RxJS)
- ✅ Singleton Pattern (Services)
- ✅ Factory Pattern (Component factories)
- ✅ Repository Pattern (Data access)
- ✅ Template Method Pattern (Abstract classes)
- ✅ Strategy Pattern (Guards, validators)
- ✅ Command Pattern (NgRx Actions)

#### 🎯 Angular Avançado
- ✅ OnPush Change Detection
- ✅ Functional Guards (Angular 15+)
- ✅ Standalone Components
- ✅ Inject Function (Angular 14+)
- ✅ Control Value Accessor
- ✅ Custom Validators
- ✅ Host Binding/Listeners
- ✅ Content Projection

#### 🔄 RxJS & Programação Reativa
- ✅ Observables & Subjects
- ✅ Operators avançados (switchMap, mergeMap, concatMap, exhaustMap)
- ✅ Error handling com catchError e retry
- ✅ Debouncing e distinctUntilChanged
- ✅ Memory management com takeUntil

#### 🏪 State Management (NgRx)
- ✅ Actions com createActionGroup
- ✅ Reducers com createReducer
- ✅ Effects para side effects
- ✅ Selectors memoizados
- ✅ DevTools integration
- ✅ Meta Reducers

#### 🎨 Design System & Componentização
- ✅ Atomic Design (Atoms, Molecules, Organisms)
- ✅ Design Tokens centralizados
- ✅ Theming dinâmico (Light/Dark)
- ✅ Responsive Design
- ✅ Accessibility (A11y)

#### 🔒 Security & Performance
- ✅ Route Guards com roles e permissões
- ✅ JWT Token management
- ✅ Lazy Loading de módulos
- ✅ Preloading strategies
- ✅ Bundle optimization

#### 🧪 TypeScript Avançado
- ✅ Branded Types
- ✅ Template Literal Types
- ✅ Utility Types
- ✅ Generics avançados
- ✅ Type Guards

## 🚀 Como Executar o Projeto

### Pré-requisitos
- Node.js 18+ 
- npm 10+
- Angular CLI 21+

### Instalação

1. **Clone o repositório**
```bash
git clone <repository-url>
cd task-manager
```

2. **Instale as dependências**
```bash
npm install
```

3. **Execute o projeto**
```bash
npm start
```

4. **Acesse a aplicação**
```
http://localhost:4200
```

### Scripts Disponíveis

```bash
# Desenvolvimento
npm start                 # Inicia servidor de desenvolvimento
npm run build            # Build de produção
npm run watch            # Build com watch mode

# Testes
npm test                 # Executa testes unitários
npm run test:coverage    # Testes com coverage
npm run e2e             # Testes E2E

# Qualidade de Código
npm run lint            # ESLint
npm run format          # Prettier
npm run analyze         # Bundle analyzer
```

## 📚 Guia de Estudos

### 1. Começando pelo Básico
1. Explore `src/app/core/models/` - Entenda as interfaces e tipos
2. Analise `src/app/core/services/` - Veja os padrões de service
3. Examine `src/app/app.config.ts` - Configuração da aplicação

### 2. Conceitos Intermediários
1. Estude `src/app/store/` - State management com NgRx
2. Analise `src/app/shared/components/` - Componentização avançada
3. Explore `src/app/core/guards/` - Proteção de rotas

### 3. Conceitos Avançados
1. `src/app/shared/pipes/` - Pipes customizados
2. `src/app/shared/directives/` - Directives avançadas
3. `src/app/shared/design-tokens/` - Sistema de design

### 4. Documentação Detalhada
- 📖 [Conceitos Avançados Implementados](./CONCEITOS_AVANCADOS_ANGULAR.md)
- 📖 [Guia de Arquitetura](./src/app/core/README.md)
- 📖 [Design System](./src/app/shared/README.md)
- 📖 [State Management](./src/app/store/README.md)

## 🎓 Exercícios Práticos

### Nível Iniciante
1. Crie um novo componente seguindo o atomic design
2. Implemente um pipe customizado para formatação
3. Adicione uma nova rota com guard

### Nível Intermediário
1. Crie um novo reducer no NgRx store
2. Implemente um service seguindo o repository pattern
3. Desenvolva uma directive customizada

### Nível Avançado
1. Implemente um effect complexo com error handling
2. Crie um sistema de validação customizado
3. Desenvolva um interceptor HTTP

## 🤝 Contribuindo

Este é um projeto educacional, mas contribuições são bem-vindas!

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## 🙏 Agradecimentos

- **Angular Team** - Pelo framework incrível
- **NgRx Team** - Pelo state management robusto
- **RxJS Team** - Pela programação reativa
- **Comunidade Angular** - Pelas melhores práticas e padrões

## 📞 Contato

Para dúvidas sobre os conceitos implementados ou sugestões de melhorias:

- 📧 Email: [seu-email@exemplo.com]
- 💼 LinkedIn: [seu-linkedin]
- 🐦 Twitter: [@seu-twitter]

---

**⭐ Se este projeto te ajudou a aprender Angular, considere dar uma estrela!**

> "O conhecimento é a única coisa que cresce quando é compartilhado." - Provérbio
#   T a s k M a n a g e r  
 