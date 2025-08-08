# Bunny Discord Bot

## 1. Project Title
Bunny Discord Bot

## 2. Description
Bunny is a modular Discord bot built with Node.js and Discord.js v14 that provides utility, AI, polling, task management, and interactive mini‑game slash commands. It demonstrates a clean, extensible architecture for organizing commands and event handlers, making it a solid foundation for larger Discord automation and engagement projects.

## 3. Features & Functionality
- Modern **Slash Commands** (interaction-based — no legacy message parsing)
- **Server Info**: `/server` guild statistics
- **User Info**: `/user` user metadata
- **Fun**: `/imposter` random human member picker
- **Polls**: `/poll` with real-time button voting & timed results
- **To‑Do Lists**: `/todo add|list|remove` per-user ephemeral task tracking (in‑memory)
- **AI Utilities**: `/ai ask|explain|summarize|fun` via OpenRouter API
- **Mini Games**:
  - `/trivia` AI‑generated multiple choice question (fallback static set)
  - `/tictactoe` turn‑based game using buttons against another user
- **Cooldown System**: Basic per-command cooldown
- **Event Handling**: `ready`, `interactionCreate` modular listeners
- **Extensible Structure**: Drop-in command modules & categories
- Environment variable driven configuration (secure token + API keys)

## 4. Technologies Used
| Category | Technology |
|----------|------------|
| Runtime  | Node.js >= 16.9.0 (per Discord.js v14 requirements) |
| Library  | discord.js ^14.x |
| Config   | dotenv |
| HTTP     | node-fetch (dynamic import) |
| AI API   | OpenRouter (qwen model) |
| Language | JavaScript (CommonJS modules) |

## 5. Installation
### Prerequisites
- Node.js 16.9.0 or later (LTS recommended)
- A Discord Application with a Bot user (https://discord.com/developers/applications)
- Permissions to invite the bot with scopes: `bot applications.commands`
- (Optional) OpenRouter API key for AI & trivia generation

### Steps
```bash
# 1. Clone repository
git clone https://github.com/Varunthaplyall/bunny.git
cd bunny

# 2. Install dependencies
npm install

# 3. Create environment file
cp .env.example .env  # if you add an example, otherwise create manually
```
Create a `.env` file in the project root containing (adjust as needed):
```env
TOKEN=your_discord_bot_token_here
APPLICATION_ID=your_discord_application_id   # used for command deployment
GUILD_ID=your_development_guild_id           # for fast guild-scoped deploys
OPENROUTER_API_KEY=your_openrouter_api_key   # required for /ai and AI trivia
```
> Note: Earlier docs may reference CLIENT_ID; this project uses `APPLICATION_ID` in `deploy-commands.js`.

## 6. Running the Project
### Deploy Slash Commands
Guild-scoped (recommended during development):
```bash
node deploy-commands.js
```
Global deployment (not yet scripted) takes up to 1 hour to propagate.

### Development Run
```bash
node main.js          # simple
# or with auto-reload
npm install --save-dev nodemon
npx nodemon main.js
```
Add to `package.json`:
```json
"scripts": { "dev": "nodemon main.js" }
```

### Production Run
```bash
node main.js
# or managed
npx pm2 start main.js --name "bunny-bot"
```

## 7. Example Usage
Utility:
```
/server
/user
/imposter
```
Poll:
```
/poll question:"Best season?" option1:"Spring" option2:"Autumn" option3:"Winter" duration:2
```
To‑Do:
```
/todo add task:"Refactor commands"
/todo list
/todo remove number:1
```
AI:
```
/ai ask prompt:"Explain WebSockets"
/ai summarize prompt:"<large text>"
```
Trivia (AI generated):
```
/trivia
```
Tic‑Tac‑Toe:
```
/tictactoe opponent:@username
```
Sample interaction:
```text
User: /trivia
Bot: (Embed) "🤖 Trivia Time!" with 4 answer buttons.
```

## 8. API (Command Specification)
Commands export `{ data: SlashCommandBuilder, execute(interaction, ...extra) }`.

Current Core & Game Commands:
| Name        | Category  | Description                                  | File                                   |
|-------------|-----------|----------------------------------------------|----------------------------------------|
| server      | utility   | Server information                            | `commands/utility/server.js`           |
| user        | utility   | User information                              | `commands/utility/user.js`             |
| imposter    | utility   | Random non-bot member picker                  | `commands/utility/imposter.js`         |
| poll        | utility   | Create a timed button poll                    | `commands/utility/poll.js`             |
| todo        | utility   | Per-user in-memory task list                  | `commands/utility/todo.js`             |
| ai          | utility   | AI Q&A / explain / summarize / fun            | `commands/utility/ai.js`               |
| trivia      | games     | AI (or fallback) multiple choice question     | `commands/games/trivia.js`             |
| tictactoe   | games     | Turn-based Tic-Tac-Toe vs another user        | `commands/games/tictactoe.js`          |

Events:
| Event             | Purpose                                 | File                             |
|-------------------|------------------------------------------|----------------------------------|
| ready             | Logs readiness / initial startup         | `events/ready.js`                |
| interactionCreate | Routes slash commands & button logic     | `events/interactionCreate.js`    |

### Adding a New Command
1. Create `commands/<category>/<name>.js`.
2. Export builder + execute.
3. Run `node deploy-commands.js` (guild scope for dev).
4. Test in guild.

### Environment Variables
| Variable           | Required | Purpose                                      |
|--------------------|----------|----------------------------------------------|
| TOKEN              | Yes      | Bot token (login)                            |
| APPLICATION_ID     | Yes      | Discord application (client) ID              |
| GUILD_ID           | Dev only | Guild ID for rapid command deployment        |
| OPENROUTER_API_KEY | Optional | Enables `/ai` & AI-powered `/trivia`         |

## 9. Contributing
1. Fork
2. Branch (`feat/your-feature` / `fix/description`)
3. Implement & test (avoid leaking tokens)
4. Lint / format (add ESLint/Prettier later)
5. PR with context & screenshots (for UI interactions)

### Issue Reports
Provide: steps, expected vs actual, logs (sanitized), environment (Node version, OS).

## 10. License
ISC License (see package metadata / add LICENSE file for clarity).

## 11. Author & Contact
Author: Varun (Varunthaplyall)
GitHub: https://github.com/Varunthaplyall
Issues: Use repository issue tracker

Security: Never commit `.env`; rotate tokens if exposed.

---
### Folder Structure (Overview)
```
.
├── commands/
│   ├── games/
│   │   ├── tictactoe.js
│   │   └── trivia.js
│   └── utility/
│       ├── ai.js
│       ├── imposter.js
│       ├── poll.js
│       ├── remind.js
│       ├── server.js
│       ├── todo.js
│       └── user.js
├── events/
│   ├── interactionCreate.js
│   └── ready.js
├── deploy-commands.js
├── main.js
├── package.json
└── README.md
```

### Roadmap Ideas
- Persistent storage (SQLite/Prisma) for todos & polls
- Session restoration after restart
- Leaderboards for trivia
- Global slash command deploy script
- Dockerfile / CI pipeline
- Permissions / role gating for moderation commands

---
Keep your bot token private. Rotate compromised credentials immediately.