# 🚀 NEXUS — Command Center

**Advanced Text Processing Suite with JARVIS-Inspired Interface**

---

## 📁 Project Structure

```
No-special-char/
│
├── 📄 index.html                 # 🏠 Main Landing Page (Command Center)
│
├── 📂 character-remover/         # Main Application Module
│   ├── index.html                # Character Remover App
│   ├── app.js                    # React Application (all logic)
│   └── jarvis-cursor.js          # JARVIS targeting cursor
│
├── 📂 voice-system/              # Voice Features Module
│   ├── autoVoice.py              # Python TTS script
│   └── trigger-voice.php         # PHP voice trigger endpoint
│
├── 📂 assets/                    # Shared Resources
│   └── style.css                 # Main stylesheet
│
├── 📂 foreign-objects/           # Archive (templates & experiments)
│   ├── jarvis-bio.html
│   ├── jarvis-storage.html
│   ├── future.html
│   ├── futuristic-gold-orange-black.html
│   └── Royalty.html
│
├── 📄 README.md                  # This file
├── 📄 process.php                # Legacy backend processor
└── 📄 script.js                  # Original vanilla JS (backup)
```

---

## 🎯 Quick Start

### 1. **Open Command Center**
```
http://localhost/No-special-char/
```

### 2. **Launch Character Remover**
Click **"Launch App"** button or navigate to:
```
http://localhost/No-special-char/character-remover/
```

### 3. **Use the App**
- Type or paste text
- Set patterns to remove (e.g., `*`, `**`, `#`, `[space]`)
- Click **Convert Text**
- Copy the result!

---

## 🎙️ Voice System

The app plays a robotic voice message on page load:
> *"Sir, you are required to attend the bridge"*

### Requirements
```bash
pip install numpy scipy sounddevice pyttsx3
```

### Manual Test
1. Open **Debug** tab in Character Remover
2. Click **Test Voice** button

### Disable Voice
Edit `character-remover/app.js` line 567:
```javascript
// triggerAutoVoice();  // Comment out this line
```

---

## 📱 Features

### Character Remover
- ✅ Remove patterns: `*`, `**`, `***`, `#`, `##`, `###`
- ✅ Remove spaces: `[space]`, `[2 spaces]`, `[3 spaces]`
- ✅ Remove emojis (toggle option)
- ✅ Custom conversion rules
- ✅ Real-time debug logging
- ✅ Copy to clipboard

### Interface
- ✅ JARVIS-inspired HUD design
- ✅ Fancy targeting cursor (toggle on/off)
- ✅ Animated stock ticker
- ✅ Mobile responsive (320px - 1920px+)
- ✅ Touch-optimized controls

### System
- ✅ Auto-voice announcements
- ✅ Error tracking & logging
- ✅ Pattern statistics
- ✅ Conversion history

---

## 🎨 Modules

| Module | Path | Description |
|--------|------|-------------|
| **Command Center** | `/` | Main landing page |
| **Character Remover** | `/character-remover/` | Main text processing app |
| **Voice System** | `/voice-system/` | TTS automation |
| **Archive** | `/foreign-objects/` | Template experiments |

---

## 🔧 Configuration

### Change Default Patterns
**File:** `character-remover/app.js` (Line 534)
```javascript
const [patterns, setPatterns] = useState([' ', '  ', '   ', '*', '**', '***']);
```

### Change Voice Phrase
**File:** `voice-system/autoVoice.py` (Line 13)
```python
phrase = "Your custom phrase here"
```

### Change Python Path
**File:** `voice-system/trigger-voice.php` (Line 14)
```php
$pythonPaths = ['C:/Python39/python.exe', ...];
```

### Disable JARVIS Cursor
**File:** `character-remover/jarvis-cursor.js`
```javascript
// Comment out the entire IIFE at the bottom
```

---

## 🛠️ Troubleshooting

### Voice Not Playing
1. Check Python is installed: `python --version`
2. Install dependencies: `pip install numpy scipy sounddevice pyttsx3`
3. Test PHP endpoint: `http://localhost/No-special-char/voice-system/trigger-voice.php`
4. Check browser console for errors

### Patterns Input Not Working
1. Clear browser cache (Ctrl+Shift+R)
2. Check browser console (F12)
3. Verify `character-remover/app.js` is loaded

### Cursor Not Showing
1. Toggle "Fancy Cursor" in tab navigation
2. Check `character-remover/jarvis-cursor.js` is loaded
3. Some mobile devices disable cursor by default

---

## 📊 Version History

| Version | Date | Changes |
|---------|------|---------|
| **v2.2** | 2024 | Organized folder structure, landing page |
| **v2.1** | 2024 | Space patterns, voice system, cursor toggle |
| **v2.0** | 2024 | React conversion, mobile responsive |
| **v1.0** | 2024 | Original vanilla JS version |

---

## 🎯 Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Ctrl+Enter` | Convert text |
| `Ctrl+C` | Copy result |
| `Ctrl+L` | Clear input |
| `F12` | Open debug log |

---

## 📝 File Naming Convention

- **`app.js`** - React application logic
- **`jarvis-cursor.js`** - Cursor animation
- **`autoVoice.py`** - Python voice script
- **`trigger-voice.php`** - PHP voice trigger
- **`style.css`** - Main stylesheet
- **`index.html`** - Entry point (varies by folder)

---

## 🔐 Security Notes

- Voice system runs server-side (PHP → Python)
- No data sent to external servers
- All processing is local
- Input sanitization recommended for production

---

## 🤝 Support

For issues or questions:
1. Check **Debug Log** tab for errors
2. Review browser console (F12)
3. Verify all files are in correct folders
4. Ensure XAMPP Apache is running

---

**Made with ❤️ | NEXUS Character Remover v2.2**

*"Remove any patterns you specify with one click!"*
