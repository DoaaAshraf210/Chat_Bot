// Chat Application Main Script
// Fireworks AI Configuration
const AI_CONFIG = {
    // Text API - Fireworks AI with GPT-OSS-120B
    textApiKey: 'fw_2NNsV6gi7w221TiBxzkQ6w',
    textModel: 'accounts/fireworks/models/gpt-oss-120b',
    textApiUrl: 'https://api.fireworks.ai/inference/v1/chat/completions',

    // Image Generation API - Fireworks (endpoint is derived from imageModel in code)
    imageApiKey: 'fw_2NNsV6gi7w221TiBxzkQ6w',
    // Use a model with documented /workflows/.../text_to_image support.
    imageModel: 'accounts/fireworks/models/playground-v2-1024px-aesthetic',
    // Kept for backward compatibility; handleImageGeneration() will derive the correct workflows endpoint.
    imageApiUrl:
        "https://api.fireworks.ai/inference/v1/image_generation/accounts/fireworks/models/playground-v2-1024px-aesthetic"
};

class ChatApp {
    constructor() {
        this.chats = [];
        this.currentChatId = null;
        this.textProvider = 'fireworks'; // Using Fireworks for text
        this.imageProvider = 'fireworks'; // Using Fireworks for images
        this.imageModeEnabled = false; // Slider: picture vs normal chat
        this.init();
    }

    init() {
        this.loadChatsFromStorage();
        this.loadSettingsFromStorage();
        this.loadDisplayModeFromStorage();
        this.setupEventListeners();
        this.setupSettingsModal();
        if (this.chats.length === 0) {
            // First time user - start a normal chat (don't force name prompt)
            // this.createNewChat(null);
            this.showNameModal();
        } else {
            this.loadChat(this.chats[0].id);
        }
        this.renderChatHistory();
    }

    setupEventListeners() {
        // Message form
        document.getElementById('messageForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.sendMessage();
        });

        // New chat button - Show name modal
        document.getElementById('newChatBtn').addEventListener('click', () => {
            this.showNameModal();
        });

        // Mode dropdown (chat vs picture)
        const modeSelect = document.getElementById('modeSelect');
        if (modeSelect) {
            modeSelect.value = this.imageModeEnabled ? 'image' : 'text';
            modeSelect.addEventListener('change', (e) => {
                const enabled = e.target.value === 'image';
                this.setImageMode(enabled);
            });
        }

        // Delete all chats button
        document.getElementById('deleteAllBtn').addEventListener('click', () => {
            if (confirm('Are you sure you want to delete all chats? This cannot be undone.')) {
                this.deleteAllChats();
            }
        });

        // Name modal form
        const nameForm = document.getElementById('nameForm');
        const skipNameBtn = document.getElementById('skipNameBtn');
        const nameModal = document.getElementById('nameModal');

        nameForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const userName = document.getElementById('userNameInput').value.trim();
            if (userName) {
                this.startNewChatWithName(userName);
                nameModal.classList.add('hidden');
                document.getElementById('userNameInput').value = '';
            }
        });

        skipNameBtn.addEventListener('click', () => {
            this.createNewChat(null);
            nameModal.classList.add('hidden');
            document.getElementById('userNameInput').value = '';
        });
    }

    showNameModal() {
        const nameModal = document.getElementById('nameModal');
        if (!nameModal) return;
        nameModal.classList.remove('hidden');
        document.getElementById('userNameInput').focus();
    }

    loadDisplayModeFromStorage() {
        const stored = localStorage.getItem('aiDisplayMode');
        this.imageModeEnabled = stored === 'image';

        const modeSelect = document.getElementById('modeSelect');
        const modeLabel = document.getElementById('modeLabel');
        const messageInput = document.getElementById('messageInput');

        if (modeSelect) {
            modeSelect.value = this.imageModeEnabled ? 'image' : 'text';
            modeSelect.classList.remove('text-teal-700', 'text-fuchsia-700');
            modeSelect.classList.add(this.imageModeEnabled ? 'text-fuchsia-700' : 'text-teal-700');
        }
        if (modeLabel) modeLabel.textContent = this.imageModeEnabled ? 'Picture' : 'Chat';
        if (messageInput) {
            messageInput.placeholder = this.imageModeEnabled
                ? 'Describe the picture you want... (Press Enter to send)'
                : 'Ask me anything... (Press Enter to send)';
        }
    }

    setImageMode(enabled) {
        this.imageModeEnabled = enabled;
        localStorage.setItem('aiDisplayMode', enabled ? 'image' : 'text');

        const modeSelect = document.getElementById('modeSelect');
        if (modeSelect) {
            modeSelect.value = enabled ? 'image' : 'text';
            modeSelect.classList.remove('text-teal-700', 'text-fuchsia-700');
            modeSelect.classList.add(enabled ? 'text-fuchsia-700' : 'text-teal-700');
        }

        const modeLabel = document.getElementById('modeLabel');
        const messageInput = document.getElementById('messageInput');
        if (modeLabel) modeLabel.textContent = enabled ? 'Picture' : 'Chat';
        if (messageInput) {
            messageInput.placeholder = enabled
                ? 'Describe the picture you want... (Press Enter to send)'
                : 'Ask me anything... (Press Enter to send)';
        }
    }

    startNewChatWithName(userName) {
        const chatId = Date.now();
        const newChat = {
            id: chatId,
            title: `${userName}`,
            userName: userName,
            messages: [],
            createdAt: new Date().toISOString(),
            isToday: true
        };
        this.chats.unshift(newChat);
        this.saveChatToStorage();
        this.loadChat(chatId);
        this.renderChatHistory();

        // Add personalized greeting
        this.addPersonalizedGreeting(chatId, userName);
    }

    addPersonalizedGreeting(chatId, userName) {
        const chat = this.chats.find(c => c.id === chatId);
        if (chat) {
            const greeting = {
                id: Date.now(),
                type: 'bot',
                content: `Hey ${userName}! 👋\n\nWelcome to our AI chat! I'm here to help you with anything you need. Feel free to ask me questions, have a conversation, or even request me to generate images.\n\nJust type your message and let's get started! 🚀`,
                timestamp: new Date().toISOString()
            };
            chat.messages.push(greeting);
            this.saveChatToStorage();
            this.renderMessages(chat.messages);
            this.updateChatHeader(chat);
        }
        document.getElementById('messageInput').focus();
    }

    setupSettingsModal() {
        const modal = document.getElementById('settingsModal');
        const settingsBtn = document.getElementById('settingsBtn');
        if (!modal || !settingsBtn) return; // Settings button removed from UI
        const closeBtn = document.getElementById('closeSettingsBtn');
        const saveBtn = document.getElementById('saveSettingsBtn');
        const cancelBtn = document.getElementById('cancelSettingsBtn');

        // Text API elements
        const textProviderSelect = document.getElementById('textProvider');
        const textApiKeyInput = document.getElementById('textApiKeyInput');
        const showTextApiKeyCheckbox = document.getElementById('showTextApiKey');
        const textModelInput = document.getElementById('textModelInput');

        // Image API elements
        const imageProviderSelect = document.getElementById('imageProvider');
        const imageApiKeyInput = document.getElementById('imageApiKeyInput');
        const showImageApiKeyCheckbox = document.getElementById('showImageApiKey');
        const imageModelInput = document.getElementById('imageModelInput');

        // Load current settings
        textApiKeyInput.value = AI_CONFIG.textApiKey;
        imageApiKeyInput.value = AI_CONFIG.imageApiKey;
        textProviderSelect.value = this.textProvider;
        imageProviderSelect.value = this.imageProvider;
        textModelInput.value = AI_CONFIG.textModel;
        imageModelInput.value = AI_CONFIG.imageModel;

        // Open modal
        settingsBtn.addEventListener('click', () => {
            modal.classList.remove('hidden');
        });

        // Close modal
        closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
        cancelBtn.addEventListener('click', () => modal.classList.add('hidden'));

        // Toggle text API key visibility
        showTextApiKeyCheckbox.addEventListener('change', () => {
            textApiKeyInput.type = showTextApiKeyCheckbox.checked ? 'text' : 'password';
        });

        // Toggle image API key visibility
        showImageApiKeyCheckbox.addEventListener('change', () => {
            imageApiKeyInput.type = showImageApiKeyCheckbox.checked ? 'text' : 'password';
        });

        // Save settings
        saveBtn.addEventListener('click', () => {
            const textApiKey = textApiKeyInput.value.trim();
            const imageApiKey = imageApiKeyInput.value.trim();
            const textProvider = textProviderSelect.value;
            const imageProvider = imageProviderSelect.value;
            const textModel = textModelInput.value;
            const imageModel = imageModelInput.value;

            if (!textApiKey) {
                alert('Please enter a Text API key');
                return;
            }

            if (!imageApiKey) {
                alert('Please enter an Image API key');
                return;
            }

            AI_CONFIG.textApiKey = textApiKey;
            AI_CONFIG.imageApiKey = imageApiKey;
            AI_CONFIG.textModel = textModel;
            AI_CONFIG.imageModel = imageModel;
            this.textProvider = textProvider;
            this.imageProvider = imageProvider;

            this.saveSettingsToStorage();
            modal.classList.add('hidden');
            alert('Settings saved successfully!');
        });
    }

    saveSettingsToStorage() {
        const settings = {
            textApiKey: AI_CONFIG.textApiKey,
            imageApiKey: AI_CONFIG.imageApiKey,
            textModel: AI_CONFIG.textModel,
            imageModel: AI_CONFIG.imageModel,
            textProvider: this.textProvider,
            imageProvider: this.imageProvider,
            textApiUrl: AI_CONFIG.textApiUrl,
            imageApiUrl: AI_CONFIG.imageApiUrl
        };
        localStorage.setItem('aiSettings', JSON.stringify(settings));
    }

    loadSettingsFromStorage() {
        const stored = localStorage.getItem('aiSettings');
        if (stored) {
            try {
                const settings = JSON.parse(stored);
                AI_CONFIG.textApiKey = settings.textApiKey || AI_CONFIG.textApiKey;
                AI_CONFIG.imageApiKey = settings.imageApiKey || AI_CONFIG.imageApiKey;
                AI_CONFIG.textModel = settings.textModel || AI_CONFIG.textModel;
                AI_CONFIG.imageModel = settings.imageModel || AI_CONFIG.imageModel;
                AI_CONFIG.textApiUrl = settings.textApiUrl || AI_CONFIG.textApiUrl;
                AI_CONFIG.imageApiUrl = settings.imageApiUrl || AI_CONFIG.imageApiUrl;
                this.textProvider = settings.textProvider || this.textProvider;
                this.imageProvider = settings.imageProvider || this.imageProvider;
            } catch (e) {
                console.error('Error loading settings:', e);
            }
        }
    }

    createNewChat(userName = null) {
        const chatId = Date.now();
        const title = userName
            ? `${userName}`
            : `Chat ${new Date().toLocaleDateString()}`;

        const newChat = {
            id: chatId,
            title: title,
            userName: userName || null,
            messages: [],
            createdAt: new Date().toISOString(),
            isToday: true
        };
        this.chats.unshift(newChat);
        this.saveChatToStorage();
        this.loadChat(chatId);
        this.renderChatHistory();
        document.getElementById('messageInput').focus();
    }

    loadChat(chatId) {
        const chat = this.chats.find(c => c.id === chatId);
        if (chat) {
            this.currentChatId = chatId;
            this.updateChatHeader(chat);
            this.renderMessages(chat.messages);
            this.renderChatHistory();
        }
    }

    updateChatHeader(chat) {
        document.getElementById('chatTitle').textContent = chat.title;
        document.getElementById('messageCount').innerHTML =
            `<span class="font-semibold text-gray-700">${chat.messages.length}</span> messages`;
    }

    getCurrentChat() {
        return this.chats.find(c => c.id === this.currentChatId);
    }

    sendMessage() {
        const input = document.getElementById('messageInput');
        const message = input.value.trim();

        if (!message) return;

        const chat = this.getCurrentChat();
        if (!chat) return;

        // Add user message
        const userMessage = {
            id: Date.now(),
            type: 'user',
            content: message,
            timestamp: new Date().toISOString()
        };

        chat.messages.push(userMessage);
        this.renderMessages(chat.messages);
        input.value = '';
        input.focus();

        // Update title if it's the first message
        if (chat.messages.length === 1) {
            chat.title = message.substring(0, 50) + (message.length > 50 ? '...' : '');
        }

        // Simulate bot response
        this.simulateBotResponse(chat);

        // Save to storage
        this.saveChatToStorage();
        this.renderChatHistory();
        this.updateChatHeader(chat);
    }

    simulateBotResponse(chat) {
        // Show typing indicator
        const typingMessage = {
            id: 'typing_' + Date.now(),
            type: 'bot',
            content: 'typing',
            timestamp: new Date().toISOString()
        };

        chat.messages.push(typingMessage);
        this.renderMessages(chat.messages);

        // Get the last user message
        const userMessage = chat.messages[chat.messages.length - 2];
        const messageText = userMessage.content.toLowerCase();

        // Deterministic FAQ answers for common questions.
        // (So UI doesn't rely only on external AI / random fallback.)
        const factAnswer = this.getFactAnswer(messageText);
        if (!this.imageModeEnabled && factAnswer) {
            chat.messages = chat.messages.filter(msg => msg.id !== typingMessage.id);
            chat.messages.push({
                id: Date.now(),
                type: 'bot',
                content: factAnswer,
                timestamp: new Date().toISOString()
            });
            this.renderMessages(chat.messages);
            this.saveChatToStorage();
            this.updateChatHeader(chat);
            return;
        }

        // Mode decides which API to use
        if (this.imageModeEnabled) {
            this.handlePictureChatResponse(chat, typingMessage);
            return;
        } else {
            // Handle text response
            if (this.textProvider === 'fireworks') {
                this.getFireworksTextResponse(chat, typingMessage);
            } else {
                this.getFallbackResponse(chat, typingMessage);
            }
        }
    }

    async handlePictureChatResponse(chat, typingMessage) {
        // In picture mode: generate image + short caption under the image.
        const userMessage = chat.messages[chat.messages.length - 2];
        const prompt = userMessage?.content || '';

        // If image generation fails, fall back to normal text chat (ChatGPT-like behavior).
        let imageUrl = null;
        try {
            imageUrl = await this.generateImageUrl(prompt);
        } catch (error) {
            console.error('Image generation failed, falling back to text:', error);
            this.getFireworksTextResponse(chat, typingMessage);
            return;
        }

        // Remove typing indicator before rendering result.
        chat.messages = chat.messages.filter(msg => msg.id !== typingMessage.id);

        let caption = '';
        try {
            caption = await this.getFireworksImageCaption(prompt);
        } catch (e) {
            caption = `Here is a picture for: ${prompt}`;
        }

        // Push one image message that includes caption text under it.
        chat.messages.push({
            id: Date.now(),
            type: 'bot',
            content: caption,
            imageUrl: imageUrl,
            isImage: true,
            timestamp: new Date().toISOString()
        });

        this.renderMessages(chat.messages);
        this.saveChatToStorage();
        this.updateChatHeader(chat);
    }

    async generateImageUrl(prompt) {

        const response = await fetch(
            `https://api.fireworks.ai/inference/v1/image_generation/${AI_CONFIG.imageModel}`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "image/jpeg",
                    "Authorization": `Bearer ${AI_CONFIG.imageApiKey}`
                },
                body: JSON.stringify({
                    prompt: prompt,
                    height: 1024,
                    width: 1024,
                    seed: Math.floor(Math.random() * 1000000)
                })
            }
        );

        if (!response.ok) {
            const text = await response.text();
            throw new Error(`Image API error: ${response.status} ${text}`);
        }

        const blob = await response.blob();

        return URL.createObjectURL(blob);
    }

    async getFireworksImageCaption(prompt) {
        // Generate a short caption for the image based on the same prompt.
        if (AI_CONFIG.textApiKey === 'YOUR_FIREWORKS_API_KEY') {
            return `Here is a picture for: ${prompt}`;
        }

        const response = await fetch(AI_CONFIG.textApiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${AI_CONFIG.textApiKey}`,
                'Accept': 'application/json'
            },
            body: JSON.stringify({
                model: AI_CONFIG.textModel,
                messages: [
                    {
                        role: 'system',
                        content: 'You write short, friendly captions for an image generation request. Reply with 1-2 sentences only.'
                    },
                    { role: 'user', content: `Create a friendly caption for this image prompt: ${prompt}` }
                ],
                temperature: 0.5,
                max_tokens: 180,
                top_p: 0.9
            })
        });

        if (!response.ok) {
            throw new Error(`Caption API error: ${response.status}`);
        }

        const data = await response.json();
        return data.choices?.[0]?.message?.content || `Here is a picture for: ${prompt}`;
    }

    async getFireworksTextResponse(chat, typingMessage) {

        try {

            const userMessage = chat.messages[chat.messages.length - 2];

            const conversationHistory = chat.messages
                .filter(m => m.type !== 'typing')
                .slice(0, -1)
                .map(m => ({
                    role: m.type === 'user' ? 'user' : 'assistant',
                    content: m.content
                }));

            const response = await fetch(AI_CONFIG.textApiUrl, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${AI_CONFIG.textApiKey}`
                },
                body: JSON.stringify({
                    model: AI_CONFIG.textModel,
                    messages: [{
                        role: "system",
                        content: "Answer in plain text only. Do not use markdown, tables, bold formatting, or special symbols. Respond with simple sentences."
                    },
                    ...conversationHistory,
                    {
                        role: "user",
                        content: userMessage.content
                    }
                    ],
                    temperature: 0.7,
                    max_tokens: 800
                })
            });

            if (!response.ok) {
                throw new Error(`API error ${response.status}`);
            }

            const data = await response.json();

            const aiResponse =
                data.choices?.[0]?.message?.content ||
                "Model returned empty response.";

            chat.messages = chat.messages.filter(msg => msg.id !== typingMessage.id);

            chat.messages.push({
                id: Date.now(),
                type: "bot",
                content: aiResponse,
                timestamp: new Date().toISOString()
            });

            this.renderMessages(chat.messages);
            this.saveChatToStorage();
            this.updateChatHeader(chat);

        } catch (error) {

            console.error("Fireworks error:", error);

            this.handleApiError(chat, typingMessage, error.message);

        }
    }
    async handleImageGeneration(chat, typingMessage) {
        try {
            if (AI_CONFIG.imageApiKey === 'YOUR_FIREWORKS_API_KEY') {
                // Keys not configured yet: show guidance message instead of an error.
                chat.messages = chat.messages.filter(msg => msg.id !== typingMessage.id);
                chat.messages.push({
                    id: Date.now(),
                    type: 'bot',
                    content: 'Image mode needs your Fireworks API key. Update `AI_CONFIG.imageApiKey` in `script.js` to enable picture generation.',
                    timestamp: new Date().toISOString()
                });
                this.renderMessages(chat.messages);
                this.saveChatToStorage();
                this.updateChatHeader(chat);
                return;
            }

            const userMessage = chat.messages[chat.messages.length - 2];
            const prompt = userMessage.content;

            // Fireworks image endpoints are typically under /inference/v1/workflows/.../text_to_image
            // We derive the correct URL from the configured `imageModel`.
            const imageEndpoint = AI_CONFIG.imageApiUrl.includes('/workflows/')
                ? AI_CONFIG.imageApiUrl
                : `https://api.fireworks.ai/inference/v1/workflows/${AI_CONFIG.imageModel}/text_to_image`;

            const response = await fetch(imageEndpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'Authorization': `Bearer ${AI_CONFIG.imageApiKey}`
                },
                body: JSON.stringify(this.getImageRequestPayload(prompt))
            });

            if (!response.ok) {
                const errText = await response.text().catch(() => '');
                throw new Error(`API error: ${response.status}${errText ? ` - ${errText}` : ''}`);
            }

            const contentType = response.headers.get('content-type') || '';
            let imageUrl = null;

            if (contentType.includes('application/json')) {
                const data = await response.json();
                // Fireworks may return base64 images directly.
                imageUrl = data.base64?.[0] || data.result?.image_url || data.images?.[0] || null;
            } else {
                // If it's already a binary image, create an object URL.
                const blob = await response.blob();
                imageUrl = URL.createObjectURL(blob);
            }

            if (!imageUrl) {
                throw new Error('No image data in response');
            }

            // Remove typing indicator
            chat.messages = chat.messages.filter(msg => msg.id !== typingMessage.id);

            // Add image response
            const botMessage = {
                id: Date.now(),
                type: 'bot',
                content: `Here's the generated image:\n${imageUrl}`,
                imageUrl: imageUrl,
                isImage: true,
                timestamp: new Date().toISOString()
            };

            chat.messages.push(botMessage);
            this.renderMessages(chat.messages);
            this.saveChatToStorage();
            this.updateChatHeader(chat);
        } catch (error) {
            console.error('Image generation error:', error);
            this.handleApiError(chat, typingMessage, `Image generation failed: ${error.message}`);
        }
    }

    getImageRequestPayload(prompt) {
        // Fireworks image APIs vary a bit by model.
        // For FLUX.1 Schnell FP8, the workflow expects fields like `aspect_ratio` and `num_steps`.
        if (AI_CONFIG.imageModel && AI_CONFIG.imageModel.includes('flux-')) {
            return {
                prompt,
                aspect_ratio: '1:1',
                guidance_scale: 3.5,
                num_steps: 4,
                seed: Math.floor(Math.random() * 1000000)
            };
        }

        // Fallback for other diffusion models (keeps your previous parameter names).
        return {
            model: AI_CONFIG.imageModel,
            prompt,
            height: 1024,
            width: 1024,
            num_inference_steps: 30,
            guidance_scale: 5.0,
            seed: Math.floor(Math.random() * 1000000)
        };
    }

    async getOpenAIResponse(chat, typingMessage) {
        try {
            if (AI_CONFIG.apiKey === 'YOUR_OPENAI_API_KEY') {
                throw new Error('Please configure your OpenAI API key in script.js');
            }

            const conversationHistory = chat.messages
                .filter(m => m.type !== 'typing')
                .map(m => ({
                    role: m.type === 'user' ? 'user' : 'assistant',
                    content: m.content
                }));

            const response = await fetch(AI_CONFIG.apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${AI_CONFIG.apiKey}`
                },
                body: JSON.stringify({
                    model: AI_CONFIG.model,
                    messages: conversationHistory,
                    temperature: 0.7,
                    max_tokens: 1024
                })
            });

            if (!response.ok) {
                throw new Error(`API error: ${response.status}`);
            }

            const data = await response.json();
            const aiResponse = data.choices?.[0]?.message?.content ||
                'I have trouble understanding your message.';

            // Remove typing indicator
            chat.messages = chat.messages.filter(msg => msg.id !== typingMessage.id);

            // Add AI response
            const botMessage = {
                id: Date.now(),
                type: 'bot',
                content: aiResponse,
                timestamp: new Date().toISOString()
            };

            chat.messages.push(botMessage);
            this.renderMessages(chat.messages);
            this.saveChatToStorage();
            this.updateChatHeader(chat);
        } catch (error) {
            console.error('OpenAI API error:', error);
            this.handleApiError(chat, typingMessage, error.message);
        }
    }

    handleApiError(chat, typingMessage, errorMessage) {
        // Remove typing indicator
        chat.messages = chat.messages.filter(msg => msg.id !== typingMessage.id);

        // Add error message
        const errorMsg = {
            id: Date.now(),
            type: 'bot',
            content: `⚠️ Error: ${errorMessage}. Please check your API key configuration in script.js`,
            timestamp: new Date().toISOString()
        };

        chat.messages.push(errorMsg);
        this.renderMessages(chat.messages);
        this.saveChatToStorage();
        this.updateChatHeader(chat);
    }

    generateBotResponse(userMessage) {
        // Fallback responses if API is not configured
        const responses = {
            'hello': 'Hello! 👋 How can I help you today?',
            'hi': 'Hi there! What can I do for you?',
            'how are you': 'I\'m doing great, thanks for asking! How about you?',
            'how many governorates are there in egypt': 'Egypt has 27 governorates.',
            'how many governorates in egypt': 'Egypt has 27 governorates.',
            'governorates in egypt': 'Egypt has 27 governorates.',
            'what is your name': 'I\'m an AI Assistant powered by Google Gemini or OpenAI. Nice to meet you!',
            'bye': 'Goodbye! Have a great day! 👋',
            'goodbye': 'See you later! Feel free to come back anytime.',
            'thank you': 'You\'re welcome! Happy to help! 😊',
            'thanks': 'No problem! Glad I could assist. 👍',
            'help': 'I\'m here to help! Feel free to ask me anything. What would you like to know?',
            'time': `The current time is ${new Date().toLocaleTimeString()}`,
            'date': `Today's date is ${new Date().toLocaleDateString()}`,
        };

        const lowerMessage = userMessage.toLowerCase();

        for (const [key, response] of Object.entries(responses)) {
            if (lowerMessage.includes(key)) {
                return response;
            }
        }

        // Default responses
        const defaultResponses = [
            'That\'s interesting! Tell me more about it.',
            'I see what you mean. Can you elaborate?',
            'That\'s a great point! What else would you like to discuss?',
            'Interesting! I\'d like to hear more about that.',
            'Got it! Is there anything else you\'d like to know?',
            'That makes sense. Do you have any other questions?',
            'I appreciate your input! What\'s on your mind?'
        ];

        return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
    }

    getFactAnswer(lowerMessage) {
        // lowerMessage must already be lowercased.
        if (
            lowerMessage.includes('how many governorates are there in egypt') ||
            lowerMessage.includes('how many governorates in egypt') ||
            lowerMessage.includes('governorates in egypt')
        ) {
            return 'Egypt has 27 governorates.';
        }
        return null;
    }

    getFallbackResponse(chat, typingMessage) {
        // Fallback with timeout
        setTimeout(() => {
            chat.messages = chat.messages.filter(msg => msg.id !== typingMessage.id);

            const botResponse = this.generateBotResponse(chat.messages[chat.messages.length - 1].content);
            const botMessage = {
                id: Date.now(),
                type: 'bot',
                content: botResponse,
                timestamp: new Date().toISOString()
            };

            chat.messages.push(botMessage);
            this.renderMessages(chat.messages);
            this.saveChatToStorage();
            this.updateChatHeader(chat);
        }, 1000 + Math.random() * 1000);
    }

    renderMessages(messages) {
        const container = document.getElementById('messagesContainer');

        if (messages.length === 0) {
            container.innerHTML = `
                <div class="flex justify-center items-center h-full empty-state">
                    <div class="text-center text-gray-400">
                        <i class="fas fa-comments text-5xl mb-4 block opacity-30"></i>
                        <p class="text-lg">Start a conversation</p>
                        <p class="text-sm">Type a message to begin</p>
                    </div>
                </div>
            `;
            return;
        }

        container.innerHTML = messages.map(msg => {
            if (msg.content === 'typing') {
                return this.createTypingIndicator();
            }
            return this.createMessageElement(msg);
        }).join('');

        // Scroll to bottom
        container.scrollTop = container.scrollHeight;
    }

    createMessageElement(message) {
        const isUser = message.type === 'user';
        const time = new Date(message.timestamp).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit'
        });

        // Handle image messages
        if (message.isImage && message.imageUrl) {
            return `
                <div class="message-container ${isUser ? 'user-message' : 'bot-message'} flex ${isUser ? 'justify-end' : 'justify-start'}">
                    <div class="flex flex-col ${isUser ? 'items-end' : 'items-start'} max-w-xl lg:max-w-2xl">
                        <div class="image-message rounded-2xl overflow-hidden shadow-lg">
                            <img src="${message.imageUrl}" alt="Generated image" class="w-full h-auto object-cover max-h-96" />
                        </div>
                        <p class="text-xs text-gray-500 mt-2 px-2">
                            ${isUser ? 'Your request' : (message.content ? this.escapeHtml(message.content) : 'Generated image')}
                        </p>
                        <span class="time-badge">${time}</span>
                    </div>
                </div>
            `;
        }

        // Handle text messages
        return `
            <div class="message-container ${isUser ? 'user-message' : 'bot-message'} flex ${isUser ? 'justify-end' : 'justify-start'}">
                <div class="flex flex-col ${isUser ? 'items-end' : 'items-start'} max-w-xs lg:max-w-md">
                    <div class="message-bubble px-4 py-3 rounded-2xl">
                        <p class="text-sm md:text-base leading-relaxed">${this.escapeHtml(message.content)}</p>
                    </div>
                    <span class="time-badge">${time}</span>
                </div>
            </div>
        `;
    }

    createTypingIndicator() {
        return `
            <div class="message-container bot-message flex justify-start">
                <div class="flex items-center space-x-2">
                    <div class="typing-indicator">
                        <div class="typing-dot"></div>
                        <div class="typing-dot"></div>
                        <div class="typing-dot"></div>
                    </div>
                </div>
            </div>
        `;
    }

    renderChatHistory() {
        const todayChatsContainer = document.getElementById('todayChats');
        const previousChatsContainer = document.getElementById('previousChats');
        const previousChatsList = document.getElementById('previousChatsList');

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const todayChats = this.chats.filter(chat => {
            const chatDate = new Date(chat.createdAt);
            chatDate.setHours(0, 0, 0, 0);
            return chatDate.getTime() === today.getTime();
        });

        const previousChats = this.chats.filter(chat => {
            const chatDate = new Date(chat.createdAt);
            chatDate.setHours(0, 0, 0, 0);
            return chatDate.getTime() < today.getTime();
        });

        // Render today's chats
        todayChatsContainer.innerHTML = todayChats.map(chat =>
            this.createChatHistoryItem(chat)
        ).join('');

        // Render previous chats
        if (previousChats.length > 0) {
            previousChatsContainer.classList.remove('hidden');
            previousChatsList.innerHTML = previousChats.map(chat =>
                this.createChatHistoryItem(chat)
            ).join('');
        } else {
            previousChatsContainer.classList.add('hidden');
        }

        // Add event listeners
        document.querySelectorAll('[data-chat-id]').forEach(item => {
            item.addEventListener('click', () => {
                const chatId = parseInt(item.dataset.chatId);
                this.loadChat(chatId);
            });
        });
    }

    createChatHistoryItem(chat) {
        const isActive = chat.id === this.currentChatId;
        const messagePreview = chat.messages.length > 0
            ? chat.messages[0].content.substring(0, 30) + (chat.messages[0].content.length > 30 ? '...' : '')
            : 'No messages';

        return `
            <div 
                class="chat-history-item cursor-pointer px-3 py-2 rounded-md ${isActive ? 'active' : ''} transition-all"
                data-chat-id="${chat.id}"
            >
                <div class="truncate">
                    <p class="text-sm font-medium text-white truncate">${this.escapeHtml(chat.title)}</p>
                    <p class="text-xs text-slate-400 truncate">${messagePreview}</p>
                </div>
            </div>
        `;
    }

    deleteAllChats() {
        this.chats = [];
        this.saveChatToStorage();
        this.createNewChat();
        this.renderChatHistory();
    }

    saveChatToStorage() {
        localStorage.setItem('chatHistory', JSON.stringify(this.chats));
    }

    loadChatsFromStorage() {
        const stored = localStorage.getItem('chatHistory');
        if (stored) {
            try {
                this.chats = JSON.parse(stored);
            } catch (e) {
                console.error('Error loading chat history:', e);
                this.chats = [];
            }
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize the chat app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new ChatApp();
});
