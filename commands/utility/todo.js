const { SlashCommandBuilder } = require('@discordjs/builders');

const todos = {}; 

module.exports = {
    data: new SlashCommandBuilder()
        .setName('todo')
        .setDescription('Manage your to-do list')
        .addSubcommand(sub =>
            sub.setName('add')
               .setDescription('Add a task')
               .addStringOption(option =>
                   option.setName('task').setDescription('Task to add').setRequired(true)))
        .addSubcommand(sub =>
            sub.setName('list')
               .setDescription('List your tasks'))
        .addSubcommand(sub =>
            sub.setName('remove')
               .setDescription('Remove a task by its number')
               .addIntegerOption(option =>
                   option.setName('number').setDescription('Task number to remove').setRequired(true))),
    async execute(interaction) {
        const subcommand = interaction.options.getSubcommand();
        const userId = interaction.user.id;

        if (!todos[userId]) todos[userId] = [];

        if (subcommand === 'add') {
            const task = interaction.options.getString('task');
            todos[userId].push(task);
            await interaction.reply(`Added: "${task}"`);
        }
        else if (subcommand === 'list') {
            if (todos[userId].length === 0) return interaction.reply('Your to-do list is empty.');
            const list = todos[userId].map((t, i) => `${i + 1}. ${t}`).join('\n');
            await interaction.reply(`Your to-do list:\n${list}`);
        }
        else if (subcommand === 'remove') {
            const num = interaction.options.getInteger('number') - 1;
            if (num < 0 || num >= todos[userId].length) return interaction.reply('Invalid task number.');
            const removed = todos[userId].splice(num, 1);
            await interaction.reply(`Removed: "${removed}"`);
        }
    }
};
