const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  cooldown: 5, // Cooldown in seconds
  data: new SlashCommandBuilder()
    .setName('imposter')
    .setDescription('Who is the Imposter?'),

  async execute(interaction) {
    // Defer reply if needed (optional for longer tasks)
    await interaction.deferReply();

    // Fetch all members from the guild (server)
    const members = await interaction.guild.members.fetch();

    // Filter out bots
    const humanMembers = members.filter(member => !member.user.bot);

    // Pick one at random
    const randomMember = humanMembers.random();

    // Send the result
    await interaction.editReply(`🐾 Imposter spotted! It's **${randomMember.user.tag}** 🕵️‍♂️`);
  },
};
