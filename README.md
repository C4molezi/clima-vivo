# Clima Vivo 🌦️

Aplicação web responsiva para consultar o clima atual, acompanhar a previsão em intervalos de três horas e visualizar a previsão diária dos próximos cinco dias. O projeto utiliza um backend Node.js para proteger a chave da OpenWeatherMap e centralizar as chamadas externas.

## Funcionalidades

- Pesquisa de cidades com seleção quando existem resultados homônimos.
- Clima atual: temperatura, sensação térmica e descrição meteorológica.
- Indicadores de umidade, vento, rajadas, direção do vento, precipitação e nebulosidade.
- Previsão em intervalos de três horas e gráfico de variação da temperatura.
- Previsão diária de até cinco dias, agrupada pelo fuso horário do destino.
- Consulta opcional da qualidade do ar.
- Localização atual do usuário, mediante permissão do navegador.
- Histórico de pesquisas e lista de cidades favoritas.
- Temas claro e escuro, com preferência persistida no navegador.
- Interface responsiva, mensagens acessíveis e tratamento de estados de carregamento.
- Cancelamento de pesquisas anteriores e timeout nas requisições.

## Tecnologias

**Frontend**
- HTML5 e CSS3.
- JavaScript com módulos ES.
- Fetch API, Canvas API e Geolocation API.

**Backend**
- Node.js 20.19 ou superior.
- Express 5.
- dotenv.

**Serviço meteorológico**
- OpenWeatherMap Geocoding API.
- OpenWeatherMap Current Weather API.
- OpenWeatherMap 5 Day / 3 Hour Forecast API.
- OpenWeatherMap Air Pollution API.

A consulta de qualidade do ar é opcional: caso o endpoint não esteja habilitado para a chave utilizada, o restante da consulta meteorológica continua funcionando.

## Estrutura do projeto

    clima-vivo/
    ├── server/
    │   ├── app.js
    │   ├── logger.js
    │   ├── openweather.js
    │   ├── validation.js
    │   ├── openweather.test.js
    │   └── validation.test.js
    ├── src/
    │   ├── index.html
    │   ├── style.css
    │   └── js/
    │       ├── api.js
    │       ├── chart.js
    │       ├── main.js
    │       ├── storage.js
    │       ├── ui.js
    │       ├── weather.js
    │       └── weather.test.js
    ├── .env.example
    ├── .gitignore
    ├── .prettierrc.json
    ├── eslint.config.js
    ├── package.json
    ├── package-lock.json
    ├── server.js
    └── README.md

## Como executar localmente

### Pré-requisitos

- Node.js 20.19 ou superior.
- npm.
- Uma chave de API da OpenWeatherMap.

### 1. Clonar o repositório

    git clone https://github.com/C4molezi/clima-vivo.git
    cd clima-vivo

### 2. Instalar as dependências

    npm ci

### 3. Configurar as variáveis de ambiente

Crie um arquivo .env na raiz, utilizando .env.example como referência:

    OPENWEATHER_API_KEY=sua_chave_de_api
    PORT=3000
    NODE_ENV=development

A chave é utilizada exclusivamente pelo backend. Não a coloque em arquivos JavaScript do navegador nem faça commit do arquivo .env.

### 4. Iniciar a aplicação

Modo de desenvolvimento, com reinicialização automática:

    npm run dev

Execução normal:

    npm start

Acesse http://localhost:3000.

A Geolocation API do navegador normalmente exige HTTPS; localhost é tratado como contexto seguro pelos navegadores modernos.

## Endpoints locais

| Método | Endpoint | Descrição |
|---|---|---|
| GET | /api/health | Verifica se o servidor está ativo. |
| GET | /api/geocode?city={cidade} | Retorna até cinco resultados geográficos. |
| GET | /api/weather?lat={latitude}&lon={longitude} | Retorna o clima atual. |
| GET | /api/forecast?lat={latitude}&lon={longitude} | Retorna a previsão de cinco dias em intervalos de três horas. |
| GET | /api/air-quality?lat={latitude}&lon={longitude} | Retorna o índice de qualidade do ar. |

As rotas validam os parâmetros antes de consultar a OpenWeatherMap. Os erros são retornados em JSON com um código e uma mensagem apropriada.

## Qualidade e testes

Executar os testes automatizados:

    npm test

Executar o ESLint:

    npm run lint

Verificar a formatação:

    npm run format:check

Formatar os arquivos:

    npm run format

Executar lint e testes em conjunto:

    npm run check

O projeto inclui testes para validação de parâmetros, agrupamento por data local, previsão em intervalos regulares, formatação de fusos horários e regressão do erro Forbidden. O GitHub Actions executa lint e testes em cada push ou pull request direcionado à branch principal.

## Segurança e confiabilidade

- A chave da OpenWeatherMap permanece no servidor.
- O arquivo .env é ignorado pelo Git.
- Respostas externas são lidas como texto e interpretadas como JSON somente quando possível.
- Erros de autenticação, limite de requisições, indisponibilidade e timeout recebem tratamentos distintos.
- As requisições externas possuem timeout de dez segundos.
- As chamadas da interface possuem timeout de doze segundos.
- A API local possui limite de 60 requisições por minuto por endereço IP.
- O servidor aplica cabeçalhos de segurança, incluindo Content Security Policy.
- Os dados externos são inseridos no DOM usando textContent e criação explícita de elementos.
- Os logs são estruturados e não registram query strings nem a chave da API.

O limitador de requisições é mantido em memória. Em uma implantação com múltiplas instâncias, substitua-o por um armazenamento compartilhado e configure corretamente a confiança em proxies reversos.

## Autor

**Gabriel Augusto Camolezi**

[GitHub](https://github.com/C4molezi)
