const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('poll')
        .setDescription('Create a poll')
        .addStringOption(opt =>
            opt.setName('question')
                .setDescription('The poll question')
                .setRequired(true))
        .addStringOption(opt =>
            opt.setName('option1')
                .setDescription('First option')
                .setRequired(true))
        .addStringOption(opt =>
            opt.setName('option2')
                .setDescription('Second option')
                .setRequired(true))
        .addStringOption(opt =>
            opt.setName('option3')
                .setDescription('Third option (optional)'))
        .addIntegerOption(opt =>
            opt.setName('duration')
                .setDescription('Poll duration in minutes (default 1)')
                .setRequired(false)),
    
    async execute(interaction, polls) {
        const question = interaction.options.getString('question');
        const options = [
            interaction.options.getString('option1'),
            interaction.options.getString('option2'),
            interaction.options.getString('option3')
        ].filter(Boolean);

        const duration = interaction.options.getInteger('duration') || 1; // minutes

        // Build embed
        const embed = new EmbedBuilder()
            .setTitle(`${question}`)
            .setDescription(`Vote by clicking a button below.\nPoll ends in **${duration} minute(s)**.`)
            .setColor(0x5865F2);

        // Build rows (1 option per row for better UI)
        const rows = options.map((opt, index) =>
            new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setCustomId(`poll_${index}`)
                    .setLabel(opt)
                    .setStyle(ButtonStyle.Primary)
            )
        );

        // Send poll
        const msg = await interaction.reply({ embeds: [embed], components: rows, fetchReply: true });

        // Store poll in map
        polls.set(msg.id, {
            question,
            options,
            votes: {}, // { userId: choiceIndex }
            endsAt: Date.now() + duration * 60 * 1000
        });

        // Schedule end
        setTimeout(async () => {
            const pollData = polls.get(msg.id);
            if (!pollData) return;

            // Count votes
            const counts = Array(options.length).fill(0);
            for (const choice of Object.values(pollData.votes)) {
                counts[choice]++;
            }

            // Build results text
            const results = options.map((opt, i) => `**${opt}** — ${counts[i]} vote(s)`).join('\n');

            const resultEmbed = new EmbedBuilder()
                .setTitle(`${pollData.question}`)
                .setDescription(`**Results:**\n${results}`)
                .setColor(0x57F287)
                .setFooter({ text: 'Poll ended' });

            await msg.edit({ embeds: [resultEmbed], components: [] });
            polls.delete(msg.id);
        }, duration * 60 * 1000);
    }
};
