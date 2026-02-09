# Shared Module - Componentes Reutilizáveis

## Conceitos Aplicados

### Design System
- **Atomic Design**: Organização hierárquica de componentes
- **Design Tokens**: Valores consistentes para cores, tipografia, espaçamento
- **Component Library**: Biblioteca de componentes reutilizáveis
- **Theming**: Sistema de temas dinâmicos

### Componentização Avançada
- **Smart vs Dumb Components**: Separação de responsabilidades
- **Container/Presentational Pattern**: Componentes de apresentação puros
- **Composition over Inheritance**: Composição de funcionalidades
- **Single Responsibility**: Cada componente tem uma responsabilidade

### Angular Patterns
- **OnPush Change Detection**: Performance otimizada
- **Input/Output Pattern**: Comunicação entre componentes
- **Content Projection**: ng-content para flexibilidade
- **ViewChild/ViewChildren**: Acesso a elementos filhos
- **HostBinding/HostListener**: Interação com elemento host

### Estrutura
```
shared/
├── components/      # Componentes reutilizáveis
│   ├── atoms/       # Componentes básicos (botões, inputs)
│   ├── molecules/   # Combinações de atoms (search-box, card)
│   ├── organisms/   # Componentes complexos (header, sidebar)
│   └── templates/   # Layouts de página
├── directives/      # Diretivas customizadas
├── pipes/           # Pipes customizados
├── services/        # Serviços compartilhados
├── models/          # Interfaces compartilhadas
├── utils/           # Utilitários
└── validators/      # Validadores customizados
```

### Design Tokens
- **Colors**: Paleta de cores consistente
- **Typography**: Escalas tipográficas
- **Spacing**: Sistema de espaçamento
- **Shadows**: Elevações e sombras
- **Breakpoints**: Pontos de quebra responsivos

### Accessibility (A11y)
- **ARIA Labels**: Rótulos para screen readers
- **Keyboard Navigation**: Navegação por teclado
- **Focus Management**: Gerenciamento de foco
- **Color Contrast**: Contraste adequado
- **Semantic HTML**: HTML semântico
