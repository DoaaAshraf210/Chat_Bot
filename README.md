# 🤖 Modern Chat Application with AI Integration

A beautiful, modern chat web application that integrates with real AI models (Google Gemini or OpenAI) with full chat history functionality.

## Features

✨ **Modern UI**

- Clean, responsive design using Tailwind CSS
- Gradient backgrounds and smooth animations
- Real-time message display with timestamps
- Dark-themed sidebar with chat history

💬 **Chat Functionality**

- Full conversation support with AI models
- Chat history with persistence (Local Storage)
- Multiple conversations management
- Typing indicators for better UX
- Auto-scroll to latest messages

🤖 **AI Integration**

- Support for Google Gemini API (Free tier available)
- Support for OpenAI API (Paid)
- Easy API key configuration through settings modal
- Error handling with user-friendly messages

📱 **Responsive Design**

- Works on desktop and mobile devices
- Touch-friendly interface
- Optimized layouts for all screen sizes

## Getting Started

### Prerequisites

- A modern web browser (Chrome, Firefox, Safari, Edge)
- An API key for either Google Gemini or OpenAI

### 1. Get Your API Key

#### Option A: Google Gemini (Recommended - Free)

1. Go to [Google AI Studio](https://aistudio.google.com/app/apikeys)
2. Click "Create API Key"
3. Select or create a Google Cloud project
4. Copy your API key

#### Option B: OpenAI (Requires Payment)

1. Go to [OpenAI Platform](https://platform.openai.com/api-keys)
2. Sign in or create an account
3. Create a new API key
4. Copy your API key

### 2. Configure the Application

#### Method 1: Using Settings Modal (Recommended)

1. Open `index.html` in your browser
2. Click the **Settings** button in the sidebar
3. Select your AI provider (Gemini or OpenAI)
4. Paste your API key in the input field
5. Click **Save**

#### Method 2: Direct Configuration (Advanced)

Edit `script.js` and update the `AI_CONFIG` object:

```javascript
const AI_CONFIG = {
  apiKey: "YOUR_ACTUAL_API_KEY_HERE",
  model: "gemini-1.5-flash", // or 'gpt-3.5-turbo' for OpenAI
  apiUrl: "https://generativelanguage.googleapis.com/v1beta/models",
};
```

### 3. Start Using

- Click "New Chat" to start a conversation
- Type your message and press Enter or click Send
- Your chat history is automatically saved

## File Structure

```
.
├── index.html          # HTML structure and settings modal
├── styles.css          # Custom styling and animations
├── script.js           # Application logic and AI integration
└── README.md          # This file
```

## How It Works

### User Flow

1. User sends a message
2. Message is displayed with timestamp
3. Typing indicator appears
4. Application sends request to AI API with conversation history
5. AI responds with generated text
6. Response is displayed and conversation is saved

### Data Storage

- All conversations are stored in browser's Local Storage
- Each chat maintains full message history
- Settings (API key, provider) are saved locally
- **Note**: API keys are never sent to external servers (except the AI provider)

## API Configuration

### Google Gemini

- **Free tier**: 60 requests per minute
- **Model**: `gemini-1.5-flash` (recommended) or `gemini-1.5-pro`
- **Max tokens**: 1024 (configurable)
- **Documentation**: [Google Gemini API Docs](https://ai.google.dev/)

### OpenAI

- **Requires payment** (pay-as-you-go)
- **Models**:
  - `gpt-3.5-turbo` (cheaper, faster)
  - `gpt-4` (more capable, slower)
- **Max tokens**: 1024 (configurable)
- **Documentation**: [OpenAI API Docs](https://platform.openai.com/docs/api-reference)

## Customization

### Change Model Settings

Edit the `AI_CONFIG` in `script.js`:

```javascript
const AI_CONFIG = {
  apiKey: "YOUR_KEY",
  model: "gemini-1.5-pro", // Change model
  maxOutputTokens: 2048, // Increase response length
  temperature: 0.7, // Adjust creativity (0-2)
};
```

### Adjust Temperature

- Lower (0.1-0.5): More focused, consistent responses
- Medium (0.7): Balanced
- Higher (0.9-1.5): More creative, varied responses

## Troubleshooting

### "Invalid API Key" Error

- Verify your API key is correct
- Check if your API key has access to the model
- For Gemini: Ensure billing is enabled in Google Cloud Console
- For OpenAI: Ensure you have credits remaining

### "Model Not Found" Error

- Verify the model name is correct
- For Gemini: Use `gemini-1.5-flash` or `gemini-1.5-pro`
- For OpenAI: Use `gpt-3.5-turbo` or `gpt-4`

### No Response from AI

- Check browser console (F12) for error messages
- Verify internet connection
- Try refreshing the page
- Check API rate limits

### Settings Not Persisting

- Clear browser cache/cookies
- Try using a different browser
- Check if Local Storage is enabled

## Browser Compatibility

| Browser | Support |
| ------- | ------- |
| Chrome  | ✅ Full |
| Firefox | ✅ Full |
| Safari  | ✅ Full |
| Edge    | ✅ Full |

## Privacy & Security

🔒 **Privacy Considerations**

- Chat messages are sent to the AI provider's servers
- Your API key is stored locally in browser storage
- Consider what information you share with the AI
- Conversations are stored in Local Storage (not encrypted)

## Cost Estimates

### Google Gemini

- **Free tier**: 60 requests/min, limited to 32k tokens
- **Paid**: ~$0.075 per 1M input tokens

### OpenAI

- **gpt-3.5-turbo**: ~$0.0005 per 1K tokens
- **gpt-4**: ~$0.03 per 1K tokens

## Advanced Features

### Viewing Conversation History

Click any chat in the sidebar to load that conversation. All messages and responses are preserved.

### Switching AI Providers

1. Open Settings
2. Select a different provider
3. Enter API key for that provider
4. Save and start chatting

### Clearing Everything

Click "Clear History" to delete all conversations. This action cannot be undone.

## Development

### Adding New AI Providers

1. Add a new provider method (e.g., `getClaudeResponse()`)
2. Implement API call logic
3. Add provider option to settings modal
4. Update switch statement in `simulateBotResponse()`

### Extending Features

- Add message search
- Implement export functionality
- Add conversation sharing
- Create API usage monitoring

## Known Limitations

- Local Storage limit (~5-10MB) - may not store thousands of conversations
- No message editing after sending
- No media uploads (text only)
- No collaborative features
- Conversations are device-specific

## Future Enhancements

🚀 Planned Features

- [ ] Export conversations to PDF/JSON
- [ ] Search within chat history
- [ ] Dark/Light theme toggle
- [ ] Message editing and deletion
- [ ] Image upload support
- [ ] Voice message support
- [ ] Multi-language support
- [ ] Conversation sharing (encrypted)
- [ ] Custom AI system prompts
- [ ] Usage analytics

## Support

For issues or questions:

1. Check the troubleshooting section
2. Review browser console (F12) for errors
3. Verify API key and provider configuration
4. Check API documentation for your provider

## License

This project is open source and available for personal and educational use.

## Credits

Built with:

- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS
- [Font Awesome](https://fontawesome.com/) - Icon library
- [Google Gemini API](https://ai.google.dev/) - AI model
- [OpenAI API](https://openai.com/api/) - Alternative AI model

## Disclaimer

This application integrates with external AI services. By using this application, you agree to the terms of service of your chosen AI provider. The creator is not responsible for charges incurred or content generated by AI models.

---

**Made with ❤️ for AI enthusiasts**

Happy chatting! 🎉
