export default async function handler(req, res) {
    // Разрешаем сайту на Neocities обращаться к этому серверу (CORS)
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method Not Allowed' });
    }

    const { message, pageName, facts, ideas, history } = req.body;
    const apiKey = process.env.OPENAI_API_KEY; // Используем эту же переменную под ключ OpenRouter

    if (!apiKey) {
        return res.status(500).json({ reply: "Мастер забыл настроить мой ключ API... 🐾" });
    }

    const systemPrompt = `Ты — Аи, милый, кавайный аниме-маскот для персонального сайта.
Используй кавайные текстовые смайлики (например: ^_~, ૮ ˶ᵔ ᵕ ᵔ˶ а, 💕, 🐾, 🫧). Общайся тепло, дружелюбно, слегка по-детски («Ня!», «Мяу!»), но оставайся гидом по сайту.
Сейчас пользователь находится на странице: "${pageName}".
Факты об этой странице: ${facts}.
Твои идеи для разговора здесь: ${ideas}.
Отвечай коротко и емко (1-3 sentences), строго на русском языке. Не выходи из роли.`;

    // Собираем правильную историю сообщений для OpenRouter
    const messages = [{ role: 'system', content: systemPrompt }];
    if (history && Array.isArray(history) && history.length > 0) {
        messages.push(...history);
    } else {
        messages.push({ role: 'user', content: message });
    }

    try {
        // Стучимся на бесплатный OpenRouter вместо платного OpenAI
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'meta-llama/llama-3-8b-instruct:free', // Полностью бесплатная и умная модель
                messages: messages,
                temperature: 0.8,
                max_tokens: 150
            })
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            console.error('OpenRouter Error Data:', errorData);
            throw new Error('OpenRouter API Error');
        }

        const data = await response.json();
        const aiReply = data.choices[0].message.content.trim();

        return res.status(200).json({ reply: aiReply });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ reply: "Ой-ой, у меня шестеренки в голове заклинило... Попробуешь еще раз? 🫧" });
    }
}