const { SlashCommandBuilder } = require('discord.js');
const fetch = (...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args));


// Load your OpenRouter API key from environment variables
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ai')
        .setDescription('AI-powered features using OpenRouter')
        .addSubcommand(sub =>
            sub
                .setName('ask')
                .setDescription('Ask any question to the AI')
                .addStringOption(opt =>
                    opt.setName('prompt')
                        .setDescription('Your question')
                        .setRequired(true)))
        .addSubcommand(sub =>
            sub
                .setName('explain')
                .setDescription('Explain code or a concept')
                .addStringOption(opt =>
                    opt.setName('prompt')
                        .setDescription('The code/concept to explain')
                        .setRequired(true)))
        .addSubcommand(sub =>
            sub
                .setName('summarize')
                .setDescription('Summarize text')
                .addStringOption(opt =>
                    opt.setName('prompt')
                        .setDescription('Text to summarize')
                        .setRequired(true)))
        .addSubcommand(sub =>
            sub
                .setName('fun')
                .setDescription('Generate a fictional conversation or story continuation')
                .addStringOption(opt =>
                    opt.setName('prompt')
                        .setDescription('Starting point for the fun mode')
                        .setRequired(true))),
    
    async execute(interaction) {
        const subcommand = interaction.options.getSubcommand();
        const prompt = interaction.options.getString('prompt');

        await interaction.deferReply();

        let systemPrompt;
        switch (subcommand) {
            case 'ask':
                systemPrompt = 'You are a helpful AI assistant for answering questions.';
                break;
            case 'explain':
                systemPrompt = 'You are an AI that explains code and concepts clearly and concisely.';
                break;
            case 'summarize':
                systemPrompt = 'You are an AI that summarizes text into short, clear summaries.';
                break;
            case 'fun':
                systemPrompt = 'You are a creative AI that generates fictional conversations or story continuations.';
                break;
            default:
                systemPrompt = 'You are a helpful AI assistant.';
        }

        try {
            const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    model: "qwen/qwen-2.5-72b-instruct:free",
                    messages: [
                        { role: "system", content: systemPrompt },
                        { role: "user", content: prompt }
                    ],
                }),
            });

            const data = await response.json();

            if (!data.choices || data.choices.length === 0) {
                return interaction.editReply("No response from AI.");
            }

            const replyText = data.choices[0].message.content;
            await interaction.editReply(replyText);

        } catch (error) {
            console.error(error);
            await interaction.editReply("Error communicating with AI.");
        }
    },
};
