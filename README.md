# Bunny Discord Bot

## 1. Project Title
Bunny Discord Bot

## 2. Description
Bunny is a modular Discord bot built with Node.js and Discord.js v14 that provides utility slash commands to enhance server management and user interaction. It demonstrates a clean, extensible architecture for organizing commands and event handlers, making it a solid foundation for larger Discord automation projects.

## 3. Features & Functionality
- Modern **Slash Commands** (interaction-based — no legacy message parsing)
- **Server Info**: Retrieve guild statistics (/server)
- **User Info**: Inspect invoking user details (/user)
- **Fun / Utility**: Example playful or diagnostic command (/imposter)
- **Modular Command Loader**: Each command isolated in its own module
- **Event Handling**: Dedicated listeners for `ready` and `interactionCreate`
- Environment variable driven configuration (secure token usage)
- Easily extensible folder structure for additional features

## 4. Technologies Used
| Category | Technology |
|----------|------------|
| Runtime  | Node.js >= 16.9.0 (per Discord.js v14 requirements) |
| Library  | discord.js ^14.x |
| Config   | dotenv |
| Language | JavaScript (CommonJS modules) |

## 5. Installation
### Prerequisites
- Node.js 16.9.0 or later (LTS recommended)
- A Discord Application with a Bot user (https://discord.com/developers/applications)
- Permissions to invite the bot to a target guild with the required scopes: `bot applications.commands`

### Steps
```bash
# 1. Clone repository
git clone https://github.com/Varunthaplyall/bunny.git
cd bunny

# 2. Install dependencies
npm install

# 3. Create environment file
cp .env.example .env  # (if you add an example) OR manually create .env
```
Create a `.env` file in the project root containing:
```env
TOKEN=your_discord_bot_token_here
CLIENT_ID=your_application_client_id   # (optional if you later script global deploys)
GUILD_ID=your_test_guild_id            # (used for guild (dev) command deployment)
```

## 6. Running the Project
### Deploy Slash Commands
Guild-scoped (faster propagation, good for development):
```bash
node deploy-commands.js
```
(Adjust the deploy script if you later add global registration.)

### Development Run
Option A (simple):
```bash
node main.js
```
Option B (auto-reload with nodemon):
```bash
npm install --save-dev nodemon
npx nodemon main.js
```
You may add a script in `package.json`:
```json
"scripts": { "dev": "nodemon main.js" }
```

### Production Run
Use a process manager (e.g., pm2) or a service unit:
```bash
node main.js
# or
npx pm2 start main.js --name "bunny-bot"
```

## 7. Example Usage
After inviting the bot and deploying commands:
- `/server` → Responds with server name and member count.
- `/user` → Displays info about the invoking user (e.g., tag, ID, join date).
- `/imposter` → Demonstrates a novelty / test command (customize as desired).

Sample interaction flow:
```text
User: /server
Bot: This server is ExampleGuild and has 142 members.
```

Example Command Module (`commands/utility/server.js`):
```js
const { SlashCommandBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder()
    .setName('server')
    .setDescription('Provides information about the server.'),
  async execute(interaction) {
    await interaction.reply(`This server is ${interaction.guild.name} and has ${interaction.guild.memberCount} members.`);
  },
};
```

## 8. API (Command Specification)
Commands are defined by exporting an object with `data` (a `SlashCommandBuilder`) and an `execute(interaction)` function.

Command Shape:
```js
module.exports = {
  data: new SlashCommandBuilder()
    .setName('command_name')
    .setDescription('Description')
    // .addStringOption(...)
    // .addUserOption(...)
  ,
  async execute(interaction) {
    // logic
  },
};
```

Current Core Commands:
| Name     | Description                              | File                                |
|----------|------------------------------------------|-------------------------------------|
| server   | Provides information about the server    | `commands/utility/server.js`        |
| user     | Provides information about the user      | `commands/utility/user.js`          |
| imposter | Example / fun utility command            | `commands/utility/imposter.js`      |

Events:
| Event                | Purpose                                 | File                          |
|----------------------|------------------------------------------|-------------------------------|
| ready                | Logs readiness / initial startup         | `events/ready.js`             |
| interactionCreate    | Routes slash command interactions        | `events/interactionCreate.js` |

### Adding a New Command
1. Create a file under `commands/<category>/<name>.js`.
2. Export the `data` builder and `execute` function.
3. Re-run `node deploy-commands.js` to register the new slash command.
4. Test in the guild.

### Environment Variables
| Variable   | Required | Purpose                                  |
|------------|----------|------------------------------------------|
| TOKEN      | Yes      | Bot login token                          |
| CLIENT_ID  | Optional | App ID (useful for global registration)  |
| GUILD_ID   | Optional | Guild ID for dev (guild-scoped deploy)   |

## 9. Contributing
Contributions welcome! Please follow these guidelines:
1. Fork the repository
2. Create a feature branch (`feat/your-feature`)
3. Maintain consistent code style (Prettier/ESLint if added later)
4. Include descriptive commit messages
5. Test commands in a sandbox guild
6. Open a Pull Request with a clear description & context

### Reporting Issues
Open a GitHub issue with:
- Reproduction steps
- Expected vs actual behavior
- Logs / error messages (omit sensitive tokens)

## 10. License
This project is licensed under the ISC License. See the LICENSE file (or package metadata) for details.

## 11. Author & Contact
Author: Varun (Varunthaplyall)
GitHub: https://github.com/Varunthaplyall
Issues: Open a ticket in the repository issue tracker

For security-related concerns, please avoid sharing sensitive tokens in issues.

---

### Folder Structure (Overview)
```
.
├── commands/
│   └── utility/
│       ├── imposter.js
│       ├── server.js
│       └── user.js
├── events/
│   ├── interactionCreate.js
│   └── ready.js
├── deploy-commands.js
├── main.js
├── package.json
└── README.md
---