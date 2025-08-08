const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } = require('discord.js');

// In-memory games: gameId -> state
// state: { board: Array(9).fill(null), current: 'X'|'O', players: { X: userId, O: userId }, messageId }
const games = new Map();

function renderBoard(board) {
  return board.map(c => c ?? ' ').reduce((rows, cell, idx) => {
    const rowIdx = Math.floor(idx / 3);
    rows[rowIdx] = rows[rowIdx] || [];
    rows[rowIdx].push(cell);
    return rows;
  }, []).map(r => r.join(' | ')).join('\n---------\n');
}

function buildComponents(gameId, board, disabled = false) {
  const rows = [];
  for (let r = 0; r < 3; r++) {
    const row = new ActionRowBuilder();
    for (let c = 0; c < 3; c++) {
      const idx = r * 3 + c;
      row.addComponents(
        new ButtonBuilder()
          .setCustomId(`ttt_${gameId}_${idx}`)
          .setLabel(board[idx] ? board[idx] : '\u200b')
          .setStyle(board[idx] === 'X' ? ButtonStyle.Danger : board[idx] === 'O' ? ButtonStyle.Primary : ButtonStyle.Secondary)
          .setDisabled(disabled || !!board[idx])
      );
    }
    rows.push(row);
  }
  return rows;
}

function checkWinner(board) {
  const wins = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];
  for (const [a,b,c] of wins) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a];
  }
  if (board.every(Boolean)) return 'draw';
  return null;
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('tictactoe')
    .setDescription('Challenge someone to Tic-Tac-Toe!')
    .addUserOption(opt => opt.setName('opponent').setDescription('The user you want to play against').setRequired(true)),
  async execute(interaction) {
    const opponent = interaction.options.getUser('opponent');
    if (opponent.bot) return interaction.reply({ content: 'You cannot play against a bot.', ephemeral: true });
    if (opponent.id === interaction.user.id) return interaction.reply({ content: 'You need to pick another user.', ephemeral: true });

    const gameId = interaction.id; // unique per interaction
    const board = Array(9).fill(null);
    const players = { X: interaction.user.id, O: opponent.id };
    const embed = new EmbedBuilder()
      .setTitle('Tic-Tac-Toe')
      .setDescription(`<@${players.X}> (X) vs <@${players.O}> (O)\nIt's <@${players.X}>'s turn (X).`)
      .setColor(0x5865f2);

    const message = await interaction.reply({ embeds: [embed], components: buildComponents(gameId, board), fetchReply: true });

    games.set(gameId, { board, current: 'X', players, messageId: message.id, channelId: message.channel.id });
  },
  // Expose for interaction handler
  _games: games,
  _checkWinner: checkWinner,
  _buildComponents: buildComponents
};
