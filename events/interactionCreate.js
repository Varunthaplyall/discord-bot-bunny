const { Events, Collection, MessageFlags, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

// Cooldown map
const cooldowns = new Collection();

// Store active polls in memory (move to DB if persistent needed)
const polls = new Map(); // { messageId: { question, options, votes: { userId: choiceIndex } } }

// Import tictactoe games map indirectly (lazy to avoid circular requires)
let tttModule; // will load on demand

module.exports = {
    name: Events.InteractionCreate,
    async execute(interaction) {
        // ===== BUTTON HANDLING =====
        if (interaction.isButton()) {
            const parts = interaction.customId.split('_');
            const prefix = parts[0];

            if (prefix === 'poll') {
                const choiceIndex = parts[1];
                const poll = polls.get(interaction.message.id);
                if (!poll) {
                    return interaction.reply({ content: 'This poll has ended.', ephemeral: true });
                }

                // Record the vote
                poll.votes[interaction.user.id] = parseInt(choiceIndex);

                return interaction.reply({
                    content: `You voted for **${poll.options[choiceIndex]}**`,
                    ephemeral: true
                });
            }

            if (prefix === 'trivia') {
                // customId: trivia_<interactionId>_<index>
                const interactionId = parts[1];
                const answerIndex = parseInt(parts[2]);

                // Load trivia sessions map
                let triviaModule;
                try { triviaModule = require('../commands/games/trivia'); } catch (_) {}
                const sessions = triviaModule?._sessions;
                const session = sessions?.get(interactionId);
                if (!session) {
                    return interaction.reply({ content: 'This trivia session expired.', ephemeral: true });
                }
                if (session.ended) {
                    return interaction.reply({ content: 'This trivia has ended.', ephemeral: true });
                }
                if (session.answered.has(interaction.user.id)) {
                    return interaction.reply({ content: 'You already answered.', ephemeral: true });
                }

                session.answered.add(interaction.user.id);
                const correct = answerIndex === session.answerIndex;

                // Fetch original message to rebuild buttons with per-user answer highlight only if game ends
                const original = interaction.message; // same message
                const components = original.components.map(row => row); // shallow copy

                // Decide if all participants answered or end after first correct (optional rule)
                // For simplicity, end when correct chosen OR after 10 unique answers
                if (correct || session.answered.size >= 10) {
                    session.ended = true;
                    const disabledRow = new (require('discord.js').ActionRowBuilder)().addComponents(
                        session.choices.map((c, i) => new (require('discord.js').ButtonBuilder)()
                            .setCustomId(`trivia_${interactionId}_${i}`)
                            .setLabel(c.substring(0, 80))
                            .setStyle(i === session.answerIndex ? require('discord.js').ButtonStyle.Success : (i === answerIndex ? require('discord.js').ButtonStyle.Danger : require('discord.js').ButtonStyle.Secondary))
                            .setDisabled(true))
                    );
                    const endEmbed = require('discord.js').EmbedBuilder.from(original.embeds[0]).setFooter({ text: `Correct answer: ${session.choices[session.answerIndex]}` });
                    await interaction.update({ embeds: [endEmbed], components: [disabledRow] });
                    return interaction.followUp({ content: correct ? '✅ Correct!' : '❌ Incorrect. Game over.', ephemeral: true });
                }

                // Not ending yet – acknowledge answer privately
                return interaction.reply({ content: correct ? '✅ Correct!' : '❌ Incorrect.', ephemeral: true });
            }

            if (prefix === 'ttt') {
                // customId: ttt_<gameId>_<cellIndex>
                if (!tttModule) {
                    try { tttModule = require('../commands/games/tictactoe'); } catch (_) {}
                }
                const gameId = parts[1];
                const cellIndex = parseInt(parts[2]);
                const games = tttModule?._games;
                if (!games || !games.has(gameId)) return interaction.reply({ content: 'Game not found or expired.', flags: MessageFlags.Ephemeral });
                const state = games.get(gameId);
                if (interaction.user.id !== state.players[state.current]) {
                    return interaction.reply({ content: 'Not your turn.', flags: MessageFlags.Ephemeral });
                }
                if (state.board[cellIndex]) {
                    return interaction.reply({ content: 'Cell already taken.', flags: MessageFlags.Ephemeral });
                }
                state.board[cellIndex] = state.current;
                const winner = tttModule._checkWinner(state.board);

                // Safely build a mutable embed
                const prev = interaction.message.embeds?.[0];
                const baseEmbed = prev ? EmbedBuilder.from(prev) : new EmbedBuilder().setTitle('Tic-Tac-Toe');

                if (winner) {
                    let desc = winner === 'draw'
                        ? 'Game ended in a draw!'
                        : `Winner: <@${state.players[winner]}> (${winner})`;
                    baseEmbed.setDescription(desc);
                    await interaction.update({
                        embeds: [baseEmbed],
                        components: tttModule._buildComponents(gameId, state.board, true)
                    });
                    games.delete(gameId);
                    return;
                }
                state.current = state.current === 'X' ? 'O' : 'X';
                baseEmbed.setDescription(`<@${state.players.X}> (X) vs <@${state.players.O}> (O)\nIt's <@${state.players[state.current]}>\'s turn (${state.current}).`);
                await interaction.update({
                    embeds: [baseEmbed],
                    components: tttModule._buildComponents(gameId, state.board)
                });
                return;
            }
            return; // Prevents button clicks from running slash command code
        }

        // ===== SLASH COMMAND HANDLING =====
        if (!interaction.isChatInputCommand()) return;

        const command = interaction.client.commands.get(interaction.commandName);

        if (!command) {
            console.error(`No command matching ${interaction.commandName} was found.`);
            return;
        }

        // ===== COOLING DOWN =====
        if (!cooldowns.has(command.data.name)) {
            cooldowns.set(command.data.name, new Collection());
        }

        const now = Date.now();
        const timestamps = cooldowns.get(command.data.name);
        const defaultCooldown = 3; // seconds
        const cooldownAmount = (command.cooldown ?? defaultCooldown) * 1000;

        if (timestamps.has(interaction.user.id)) {
            const expirationTime = timestamps.get(interaction.user.id) + cooldownAmount;
            if (now < expirationTime) {
                const timeLeft = ((expirationTime - now) / 1000).toFixed(1);
                return interaction.reply({
                    content: `⏳ You can use \`/${command.data.name}\` again in ${timeLeft} seconds.`,
                    flags: MessageFlags.Ephemeral,
                });
            }
        }

        timestamps.set(interaction.user.id, now);
        setTimeout(() => timestamps.delete(interaction.user.id), cooldownAmount);

        // ===== RUN COMMAND =====
        try {
            await command.execute(interaction, polls); // pass polls so poll command can store data
        } catch (error) {
            console.error(error);
            const errorMsg = { content: 'There was an error while executing this command!', flags: MessageFlags.Ephemeral };
            if (interaction.replied || interaction.deferred) {
                await interaction.followUp(errorMsg);
            } else {
                await interaction.reply(errorMsg);
            }
        }
    },
};
