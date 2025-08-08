const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const fetch = (...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args));

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

// Fallback static questions if AI call fails
const FALLBACK_QUESTIONS = [
  {
    question: 'What is the capital of France?',
    choices: ['Berlin', 'Madrid', 'Paris', 'Rome'],
    answerIndex: 2
  },
  {
    question: 'Which planet is known as the Red Planet?',
    choices: ['Venus', 'Mars', 'Jupiter', 'Mercury'],
    answerIndex: 1
  },
  {
    question: 'Who wrote "To Kill a Mockingbird"?',
    choices: ['Harper Lee', 'Mark Twain', 'Jane Austen', 'Ernest Hemingway'],
    answerIndex: 0
  }
];

// Active trivia sessions: id -> { answerIndex, choices, question, answered: Set<userId>, ended: bool }
const sessions = new Map();

async function fetchAIQuestion() {
  if (!OPENROUTER_API_KEY) return null;
  try {
    const prompt = `Generate one engaging general knowledge multiple choice trivia question. Answer with STRICT JSON ONLY in this exact format (no markdown, no explanation): {"question":"<question>","choices":["A","B","C","D"],"answerIndex":<0-3>}. Ensure choices are concise, plausible, and unique. Do not include any extra keys.`;
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'qwen/qwen-2.5-72b-instruct:free',
        messages: [
          { role: 'system', content: 'You produce ONLY valid minimal JSON as instructed.' },
            { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        max_tokens: 300
      })
    });
    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content?.trim();
    if (!content) return null;
    // Strip possible code fences
    const cleaned = content.replace(/^```(json)?/i, '').replace(/```$/,'').trim();
    let parsed;
    try { parsed = JSON.parse(cleaned); } catch { return null; }
    if (!parsed || typeof parsed.question !== 'string' || !Array.isArray(parsed.choices) || parsed.choices.length !== 4) return null;
    if (typeof parsed.answerIndex !== 'number' || parsed.answerIndex < 0 || parsed.answerIndex > 3) return null;
    return parsed;
  } catch (e) {
    console.error('AI trivia fetch error:', e);
    return null;
  }
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('trivia')
    .setDescription('Play an AI-generated trivia question.'),
  async execute(interaction) {
    await interaction.deferReply();

    let qData = await fetchAIQuestion();
    if (!qData) {
      qData = FALLBACK_QUESTIONS[Math.floor(Math.random() * FALLBACK_QUESTIONS.length)];
    }

    const embed = new EmbedBuilder()
      .setTitle('🤖 Trivia Time!')
      .setDescription(qData.question)
      .setColor(0xfee75c)
      .setFooter({ text: 'Select the correct answer. You have one attempt.' });

    const row = new ActionRowBuilder().addComponents(
      qData.choices.map((c, i) => new ButtonBuilder()
        .setCustomId(`trivia_${interaction.id}_${i}`)
        .setLabel(c.substring(0, 80))
        .setStyle(ButtonStyle.Secondary))
    );

    await interaction.editReply({ embeds: [embed], components: [row] });

    sessions.set(interaction.id, {
      question: qData.question,
      choices: qData.choices,
      answerIndex: qData.answerIndex,
      answered: new Set(),
      ended: false,
      messageId: (await interaction.fetchReply()).id
    });

    // Auto-end after 60s (disable buttons)
    setTimeout(async () => {
      const session = sessions.get(interaction.id);
      if (!session || session.ended) return;
      session.ended = true;
      try {
        const msg = await interaction.fetchReply();
        const disabledRow = new ActionRowBuilder().addComponents(
          qData.choices.map((c, i) => new ButtonBuilder()
            .setCustomId(`trivia_${interaction.id}_${i}`)
            .setLabel(c.substring(0, 80))
            .setStyle(i === qData.answerIndex ? ButtonStyle.Success : ButtonStyle.Secondary)
            .setDisabled(true))
        );
        const endEmbed = EmbedBuilder.from(msg.embeds[0]).setFooter({ text: `Time's up! Correct: ${qData.choices[qData.answerIndex]}` });
        await interaction.editReply({ embeds: [endEmbed], components: [disabledRow] });
      } catch (e) { /* ignore */ }
    }, 60_000);
  },
  _sessions: sessions
};
