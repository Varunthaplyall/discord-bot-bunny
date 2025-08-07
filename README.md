# Bunny Discord Bot

A Discord bot built with Discord.js v14 that provides utility commands for Discord servers.

## Features

- **Slash Commands**: Modern Discord slash command implementation
- **Utility Commands**: Various helpful commands for server management
- **Modular Structure**: Organized command structure for easy maintenance and expansion


## Prerequisites

- Node.js (v16.9.0 or higher)
- A Discord application and bot token
- Discord server with appropriate permissions

## Installation

1. Clone the repository:
```bash
git clone https://github.com/Varunthaplyall/bunny.git
cd bunny
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory and add your bot token:
```env
TOKEN=your_discord_bot_token_here
```

4. Deploy slash commands to your server:
```bash
node deploy-commands.js
```

5. Start the bot:
```bash
node main.js
```
## Dependencies

- **discord.js**: Discord API wrapper for Node.js
- **dotenv**: Environment variable loader

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the ISC License.

## Support

If you encounter any issues or have questions, please open an issue on the GitHub repository.

---

**Note**: Make sure to keep your bot token secure and never commit it to version control.
