const { SlashCommandBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('remind')
        .setDescription('Set a reminder')
        .addStringOption(option =>
            option.setName('time')
                .setDescription('Time until reminder (eg: 1s, 1m, 1h, 1d)')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('message')
                .setDescription('Reminder message')
                .setRequired(true)),
    async execute(interaction) {
        const timeInput = interaction.options.getString('time');
        const message = interaction.options.getString('message');

        // Convert time string to milliseconds
        const timeMs = parseTime(timeInput);
        if (!timeMs) return interaction.reply({ content: 'Invalid time format!', ephemeral: true });

        await interaction.reply(`Okay! I’ll remind you in ${timeInput}: "${message}"`);

        setTimeout(() => {
            interaction.followUp({ content: `Reminder: ${message}`, ephemeral: false });
        }, timeMs);
    }
};

// Helper Function: convert "10m" to milliseconds
function parseTime(str) {
    const match = str.match(/(\d+)([smhd])/);
    if (!match) return null;
    const num = parseInt(match[1]);
    const unit = match[2];
    switch (unit) {
        case 's': return num * 1000;
        case 'm': return num * 60 * 1000;
        case 'h': return num * 60 * 60 * 1000;
        case 'd': return num * 24 * 60 * 60 * 1000;
    }
}
