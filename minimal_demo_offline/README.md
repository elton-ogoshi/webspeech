# Minimal Offline Transcription Demo

A simple, minimal demo for offline speech recognition in Portuguese (pt-BR) using the new on-device Speech Recognition API.

## 🎯 Features

- **On-device transcription** for pt-BR
- **Offline functionality** after resources are installed
- **Simple interface** with start/stop buttons
- **Real-time display** of interim and final transcripts
- **Automatic availability checking**
- **One-click resource installation**

## 🚀 Usage

1. Open `index.html` in a supported browser (Chrome 130+ recommended)
2. The app will automatically check if on-device resources are available
3. If needed, click "📥 Instalar Recursos" to download the pt-BR language model
4. Click "▶️ Iniciar" to start transcription
5. Speak in Portuguese
6. Click "⏹️ Parar" to stop

## 📁 Files

- `index.html` - Minimal HTML structure
- `style.css` - Clean, modern styling
- `app.js` - Simple transcription logic

## 🔧 Requirements

- Chrome/Chromium 130+ (for full on-device support)
- Microphone permission
- HTTPS or localhost

## 🔒 Privacy

All transcription happens locally on your device. No audio data is sent to the cloud when using on-device mode.

## 💡 Status Indicators

- ✅ **Green** - Ready to use offline
- 📥 **Yellow** - Resources need to be installed
- 🎤 **Blue** - Currently listening
- ❌ **Red** - Not available or error

## 🧪 Testing Offline

1. Install resources first (if needed)
2. Start transcription to verify it works
3. Disconnect from the internet
4. Start transcription again - it should work offline!
