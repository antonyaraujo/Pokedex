# Pokédex GO 🌐

Uma aplicação web de Pokédex interativa, responsiva e focada em dispositivos móveis (mobile-first), estilizada com a estética premium do jogo Pokémon GO. Esta aplicação se conecta a um backend crawler em Python para descobrir e exibir informações detalhadas, estatísticas e cadeias evolutivas dos Pokémon em tempo real.

---

## 🚀 Principais Funcionalidades

- **Design Focado em Dispositivos Móveis (Mobile-First)**: Layout responsivo no formato de "card/celular" que se adapta de maneira elegante tanto em monitores de desktop quanto em celulares, mantendo bordas arredondadas, sombras customizadas e transições suaves.
- **Web Crawling Sob Demanda**: Pokémon que ainda não foram capturados no banco de dados aparecem como silhuetas. Clicar neles aciona o crawler em Python no backend para extrair as informações diretamente da **Bulbapedia** em tempo real.
- **Modal de Adição (Crawler Manual)**: Adicione qualquer Pokémon ao banco de dados clicando no botão `+` no cabeçalho e digitando seu nome. O aplicativo executa o crawler automaticamente e redireciona você direto para a tela de estatísticas do novo Pokémon.
- **Animação de Pokebola Giratória**: Um carregador (loader) SVG customizado e animado em formato de Pokebola colorida que gira continuamente durante as chamadas da API, substituindo os spinners de carregamento tradicionais.
- **Filtros Avançados**: Busque e categorize os Pokémon através de um modal centralizado. Filtre por status (*Descobertos*, *Desconhecidos* ou *Todos*), tipos elementares (Água, Fogo, Planta, etc.) e categorias (ex: Pokémon Semente).
- **Informações Evolutivas e Estatísticas**: Gráficos de barras de estatísticas base animadas, habilidades e cadeias evolutivas completas com links de navegação entre os Pokémon.
- **Sobre o Projeto & Referências**: Tela de créditos contendo informações sobre o desenvolvedor, links de portfólio, LinkedIn, repositórios de código e créditos de dados.

---

## 🛠️ Tecnologias Utilizadas

- **Framework**: [Vue 3](https://vuejs.org/) (Composition API com `<script setup>`)
- **Ferramenta de Build**: [Vite](https://vite.dev/)
- **Roteamento**: [Vue Router 5](https://router.vuejs.org/)
- **Estilização**: CSS Vanilla para controle preciso de micro-animações, layout e responsividade, integrado com configurações do TailwindCSS.
- **Integração de API**: Proxy reverso configurado no servidor de desenvolvimento do Vite para comunicação transparente com a API do [Crawler da Pokédex em Python](https://github.com/antonyaraujo/pokedex-crawler).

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

Inicia o servidor de desenvolvimento local do Vite. As requisições de API para `/api` serão automaticamente redirecionadas para o backend de crawler hospedado no Render.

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
│   │   └── pokeApi.js      # Wrapper de requisições de fetch para a API do crawler
│   ├── components/
│   │   └── PokemonCard.vue # Componente do card da grid com silhueta e links
│   ├── composables/
│   │   └── usePokedex.js   # Estado reativo centralizado dos nomes e pokémons descobertos
│   ├── data/
│   │   └── pokemons.js     # URLs das imagens oficiais e cores dos badges de tipo
│   ├── router/
│   │   └── index.js        # Configuração de rotas do Vue Router
│   ├── views/
│   │   ├── AboutView.vue   # Tela "Sobre o Projeto" em inglês com links e bio do desenvolvedor
│   │   ├── PokedexList.vue # Painel principal de busca, grid, filtros e adição manual
│   │   └── PokemonDetail.vue# Detalhes do Pokémon, stats, evolução e botão de exclusão
│   ├── App.vue             # Componente raiz com as transições de página
│   ├── main.css            # Estilos globais, temas de scroll e a Pokebola animada
│   └── main.js             # Ponto de entrada de inicialização do Vue
├── index.html              # Shell HTML com configurações de viewport e favicon
└── vite.config.js          # Configuração do Vite com as regras de proxy reverso
```

---

## 🧑‍💻 Autor

Desenvolvido com ❤️ por **Antony Araujo**:
- **Portfólio**: [antonyaraujo.is-a.dev](https://antonyaraujo.is-a.dev)
- **LinkedIn**: [linkedin.com/in/antonyoaraujo](https://linkedin.com/in/antonyoaraujo)

---

## 📄 Licença & Créditos

- **Código do Crawler (Backend)**: [pokedex-crawler](https://github.com/antonyaraujo/pokedex-crawler)
- **Código do Frontend**: [Pokedex](https://github.com/antonyaraujo/Pokedex)
- **Fontes de Dados**: As informações e estruturas evolutivas dos Pokémon são extraídas diretamente da [Bulbapedia](https://bulbapedia.bulbagarden.net/wiki/Main_Page).
