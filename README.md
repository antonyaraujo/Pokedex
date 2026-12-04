# Pokédex GO 🌐

Uma aplicação web de Pokédex interativa, responsiva e focada em dispositivos móveis (mobile-first), estilizada com a estética premium do jogo Pokémon GO. O frontend consulta diretamente a PokéAPI para exibir o catálogo, as estatísticas e as evoluções.

---

## 🚀 Principais Funcionalidades

- **Design Focado em Dispositivos Móveis (Mobile-First)**: Layout responsivo no formato de "card/celular" que se adapta de maneira elegante tanto em monitores de desktop quanto em celulares, mantendo bordas arredondadas, sombras customizadas e transições suaves.
- **Catálogo Nacional** — busca local por nome ou número, páginas de 48 espécies e imagens carregadas à medida que entram na tela.
- **Animação de Pokebola Giratória**: Um carregador (loader) SVG customizado e animado em formato de Pokebola colorida que gira continuamente durante as chamadas da API, substituindo os spinners de carregamento tradicionais.
- **Filtros** — combine tipo e geração para refinar todo o catálogo.
- **Detalhes** — consulte descrição, estatísticas, habilidades, altura, peso, movimentos e formas alternativas. A aba de evolução carrega os dados quando aberta. A interface usa português do Brasil. Os nomes dos movimentos priorizam traduções da PokéAPI, depois o glossário local e, por fim, o nome original.
- **Sobre o Projeto & Referências**: Tela de créditos contendo informações sobre o desenvolvedor, links de portfólio, LinkedIn, repositórios de código e créditos de dados.

---

## 🛠️ Tecnologias Utilizadas

- **Framework**: [Vue 3](https://vuejs.org/) (Composition API com `<script setup>`)
- **Ferramenta de Build**: [Vite](https://vite.dev/)
- **Roteamento**: [Vue Router 5](https://router.vuejs.org/)
- **Estilização**: CSS Vanilla para controle preciso de micro-animações, layout e responsividade, integrado com configurações do TailwindCSS.
- **Dados** — consultas diretas à [PokéAPI v2](https://pokeapi.co/v2), com cache em memória e reutilização de requisições simultâneas ao mesmo recurso.

---

## ⚙️ Configuração do Projeto

### Pré-requisitos

Certifique-se de ter o [Node.js](https://nodejs.org/) instalado (versão `20.19.0` ou superior recomendada).

### 1. Clonar o Repositório e Instalar Dependências

```bash
# Clonar o repositório
git clone https://github.com/antonyaraujo/Pokedex.git

# Entrar na pasta do projeto
cd Pokedex

# Instalar dependências
npm install
```

### 2. Executar o Servidor de Desenvolvimento

Inicia o servidor local do Vite. O navegador acessa a PokéAPI diretamente.

```bash
npm run dev
```

O aplicativo estará disponível em `http://localhost:5173/` (ou na próxima porta livre).

### 3. Buildar para Produção

Compila e otimiza a aplicação para arquivos estáticos de alta performance na pasta `dist`.

```bash
npm run build
```

---

## 📁 Estrutura de Pastas

```text
Pokedex/
├── public/                 # Arquivos públicos estáticos (favicon, avatar do desenvolvedor)
├── src/
│   ├── api/
│   │   └── pokeApi.js      # Consultas e adaptação dos dados da PokéAPI
│   ├── components/
│   │   └── PokemonCard.vue # Card com imagem e link para os detalhes
│   ├── composables/
│   │   └── usePokedex.js   # Estado reativo do catálogo de espécies
│   ├── data/
│   │   └── pokemons.js     # URLs das imagens oficiais e cores dos badges de tipo
│   ├── router/
│   │   └── index.js        # Configuração de rotas do Vue Router
│   ├── views/
│   │   ├── AboutView.vue   # Tela Sobre o projeto com links e perfil do desenvolvedor
│   │   ├── PokedexList.vue # Catálogo paginado com busca e filtros
│   │   └── PokemonDetail.vue# Detalhes, estatísticas, evoluções e movimentos
│   ├── App.vue             # Componente raiz com as transições de página
│   ├── main.css            # Estilos globais, temas de scroll e a Pokebola animada
│   └── main.js             # Ponto de entrada de inicialização do Vue
├── index.html              # Shell HTML com configurações de viewport e favicon
└── vite.config.js          # Configuração do Vite
```

---

## 🧑‍💻 Autor

Desenvolvido com ❤️ por **Antony Araujo**:
- **Portfólio**: [antonyaraujo.is-a.dev](https://antonyaraujo.is-a.dev)
- **LinkedIn**: [linkedin.com/in/antonyoaraujo](https://linkedin.com/in/antonyoaraujo)

---

## 📄 Licença & Créditos

- **Código do Frontend**: [Pokedex](https://github.com/antonyaraujo/Pokedex)
- **Dados e imagens** — [PokéAPI](https://pokeapi.co/).
