# Clima Vivo 🌦️

Aplicação web para consultar as condições meteorológicas de uma cidade e acompanhar a previsão dos próximos cinco dias. O projeto combina uma interface responsiva com um servidor Node.js que intermedeia as requisições à API da OpenWeatherMap.

## ✨ Funcionalidades

- Busca de cidades por nome, com identificação de estado e país.
- Consulta do clima atual:
  - temperatura e sensação térmica;
  - condição do tempo;
  - umidade relativa do ar;
  - velocidade do vento;
  - precipitação na última hora;
  - nebulosidade.
- Previsão dos próximos cinco dias, com temperaturas máximas e mínimas.
- Temas claro e escuro, com preferência salva no navegador.
- Interface responsiva e mensagens para estados de carregamento e erros.
- Exibição das informações em português (Brasil).

## 🛠️ Tecnologias

**Frontend**
- HTML5
- CSS3
- JavaScript (Fetch API)

**Backend**
- Node.js
- Express
- dotenv

**Serviço meteorológico**
- [OpenWeatherMap Geocoding API](https://openweathermap.org/api/geocoding-api)
- [OpenWeatherMap Current Weather API](https://openweathermap.org/current)
- [OpenWeatherMap 5 Day / 3 Hour Forecast API](https://openweathermap.org/forecast5)

A chave da OpenWeatherMap é utilizada exclusivamente no backend e não precisa ser exposta no código do navegador.

## 📁 Estrutura do projeto

```text
clima-vivo/
├── src/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── server.js
└── README.md
```

## 🚀 Como executar localmente

### Pré-requisitos

- [Node.js](https://nodejs.org/) e npm instalados.
- Uma chave de API da [OpenWeatherMap](https://openweathermap.org/api).

### 1. Clone o repositório

```bash
git clone https://github.com/C4molezi/clima-vivo.git
cd clima-vivo
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Configure as variáveis de ambiente

Crie um arquivo chamado `.env` na raiz do projeto, tomando `.env.example` como referência:

```env
OPENWEATHER_API_KEY=sua_chave_de_api
PORT=3000
```

Substitua `sua_chave_de_api` pela chave obtida na OpenWeatherMap. Não compartilhe nem envie o arquivo `.env` ao GitHub.

### 4. Inicie a aplicação

Para desenvolvimento, com reinicialização automática quando os arquivos do servidor mudarem:

```bash
npm run dev
```

Para execução normal:

```bash
npm start
```

Acesse [http://localhost:3000](http://localhost:3000) no navegador.

## 🔌 Rotas da API local

O servidor Express disponibiliza três endpoints:

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/api/geocode?city={cidade}` | Pesquisa a cidade e retorna seus dados geográficos. |
| GET | `/api/weather?lat={latitude}&lon={longitude}` | Consulta as condições meteorológicas atuais. |
| GET | `/api/forecast?lat={latitude}&lon={longitude}` | Consulta a previsão para os próximos dias. |

As rotas de clima recebem latitude e longitude, obtidas a partir da pesquisa geográfica. O backend valida os parâmetros e trata respostas de erro do serviço externo.

## 🔐 Segurança

- A chave da OpenWeatherMap deve permanecer em `.env`.
- O arquivo `.env` e a pasta `node_modules/` estão no `.gitignore`.
- Utilize `.env.example` apenas como modelo, sem inserir credenciais reais.

## 👨‍💻 Autor

**Gabriel Augusto Camolezi**

[GitHub](https://github.com/C4molezi)
