# 🔥 Fireworks AI Chat Application

A modern chat application powered by Fireworks AI with support for both text generation and image creation.

## Features

✨ **Advanced AI Integration**

- **Text Generation**: GPT-OSS-120B model for intelligent conversations
- **Image Generation**: Playground v2.5 model for creating beautiful images
- **Smart Detection**: Automatically detects if user wants text or images
- **Conversation History**: All chats are saved locally

💬 **Modern Chat Interface**

- Clean, responsive design with gradient colors
- Real-time typing indicators
- Chat history management
- Easy API key configuration

🎨 **Image Generation**

- Use keywords like "generate image", "create image", "draw", "picture of", etc.
- High-quality 1024x1024 pixel images
- One-click image generation in chat

## Setup Instructions

### 1. Get Your Fireworks API Key

1. Visit [Fireworks AI](https://fireworks.ai)
2. Sign up for a free account
3. Navigate to API Keys in your account settings
4. Create a new API key
5. Copy your API key

### 2. Configure the Application

#### Using Settings Modal (Recommended)

1. Open `index.html` in your browser
2. Click the **⚙️ Settings** button
3. Paste your Fireworks API key in both **Text API** and **Image API** fields
4. Click **Save**

#### Direct Configuration (Advanced)

Edit `script.js` and update:

```javascript
const AI_CONFIG = {
  textApiKey: "YOUR_ACTUAL_FIREWORKS_API_KEY",
  imageApiKey: "YOUR_ACTUAL_FIREWORKS_API_KEY",
  // ... rest of config
};
```

### 3. Start Using

**Text Chat:**

- Type any question or message
- Press Enter or click Send
- AI responds with intelligent answers

**Image Generation:**

- Type phrases like:
  - "Generate an image of a sunset"
  - "Create a picture of a cat"
  - "Draw a futuristic city"
  - "Picture of mountains"
- Press Enter or click Send
- Generated image appears in chat

## AI Models Used

### Text Generation

- **Model**: `accounts/fireworks/models/gpt-oss-120b`
- **Type**: Open-source LLM (Large Language Model)
- **Best For**: Natural conversations, Q&A, creative writing
- **Speed**: Very fast responses
- **Cost**: Pay-as-you-go (very affordable)

### Image Generation

- **Model**: `accounts/fireworks/models/playground-v2-5-1024px-aesthetic`
- **Type**: Diffusion-based image generator
- **Best For**: Creating artistic, aesthetic images
- **Quality**: 1024x1024 pixels
- **Speed**: 30 inference steps for high quality
- **Cost**: Affordable per image

## Conversation Intelligence

The chat app automatically detects what you want:

**Text Detection:**

- Regular questions: "What is AI?"
- General chat: "How are you?"
- Information requests: "Tell me about..."

**Image Detection:**

- Includes phrases like:
  - "generate image"
  - "create image"
  - "draw"
  - "make an image"
  - "picture of"
  - "image of"

## Data Storage

- **Chat History**: Stored locally in browser (Local Storage)
- **API Keys**: Stored locally, never sent to external servers
- **Messages**: All conversation data remains on your device

## Features in Detail

### Chat History

- Automatically saves all conversations
- Organized by date (Today/Previous)
- Click any chat to reload it
- Clear all history with one click

### Message Types

1. **User Messages**: Blue gradient bubbles with timestamps
2. **Text Responses**: Light blue bubbles with AI responses
3. **Images**: Displayed with responsive sizing

### Error Handling

- Helpful error messages if API key is missing
- Network error notifications
- Graceful fallback responses

## Configuration Options

Both text and image APIs use the same Fireworks API key:

- Easy to manage
- One account for everything
- No need for multiple API keys

## Cost Estimate

Using Fireworks AI is very affordable:

- **Text Generation**: ~$0.0001-0.0002 per 1K tokens
- **Image Generation**: $0.04-0.08 per image
- **Free Tier**: Limited starter credits are available

## Supported Features

✅ Real-time chat
✅ Image generation on demand
✅ Chat history persistence
✅ Automatic smart detection
✅ Multiple conversations
✅ Clean, modern UI
✅ Mobile responsive

## Keyboard Shortcuts

- **Enter**: Send message
- **Ctrl/Cmd + L**: Clear current chat (via Settings)

## Troubleshooting

### "API Error" Messages

- Verify your API key is correct
- Check if you have sufficient credits
- Ensure you're connected to the internet

### "Image generation failed"

- Try a more detailed prompt
- Check API key is set for image generation
- Ensure your Fireworks account has image generation enabled

### API key not saved

- Check if Local Storage is enabled in your browser
- Try again after clearing browser cache
- Verify the key has no extra spaces

## Browser Compatibility

| Browser | Support |
| ------- | ------- |
| Chrome  | ✅ Full |
| Firefox | ✅ Full |
| Safari  | ✅ Full |
| Edge    | ✅ Full |

## Advanced Usage

### Custom System Prompts

You can modify the behavior by editing the conversation system message in `script.js`:

```javascript
// In getFireworksTextResponse method
messages: [
  { role: "system", content: "You are a helpful AI assistant." },
  ...conversationHistory,
];
```

### Adjusting Image Quality

Edit the image generation parameters in `script.js`:

```javascript
body: JSON.stringify({
  guidance_scale: 5.0, // Higher = more faithful to prompt
  num_inference_steps: 30, // More steps = better quality
  // ...
});
```

## API Documentation

For more details on Fireworks AI:

- [Fireworks Docs](https://docs.fireworks.ai/)
- [GPT-OSS-120B](https://docs.fireworks.ai/models/text-generation)
- [Playground v2.5](https://docs.fireworks.ai/models/image-generation)

## Privacy & Security

🔒 **Your Data**

- API keys stored locally only
- Chat history not sent to external servers
- Only your Fireworks API sees your conversations
- Can delete all data anytime

## Limitations

- Local Storage limit: ~5-10MB (affects chat history size)
- Images: 1024x1024 pixels maximum
- Text: Up to 1024 tokens per response
- Image generation: One image at a time

## Project Structure

```
.
├── index.html       # Main chat interface
├── styles.css       # Modern styling & animations
├── script.js        # Chat logic & API integration
└── README.md        # This file
```

## Files

- **index.html**: HTML structure, chat UI, settings modal
- **styles.css**: Tailwind CSS, custom animations, modern design
- **script.js**: ChatApp class, Fireworks API integration

## Future Enhancements

🚀 Planned Features:

- [ ] Export conversations as PDF
- [ ] Message search functionality
- [ ] Conversation sharing (encrypted)
- [ ] Custom system prompts UI
- [ ] Multiple image generation
- [ ] Voice message support
- [ ] Theme customization
- [ ] Chat backup & restore

## Support

For issues:

1. Check the troubleshooting section above
2. Verify API key configuration
3. Check browser console (F12) for errors
4. Visit [Fireworks AI Support](https://fireworks.ai/support)

## License

Open source for personal and educational use.

## Credits

Built with:

- [Tailwind CSS](https://tailwindcss.com/)
- [Font Awesome](https://fontawesome.com/)
- [Fireworks AI](https://fireworks.ai/)

---

**Ready to chat with AI? Let's go! 🚀**
