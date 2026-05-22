# Urdu Learning Platform

A static, fully self-contained Urdu learning website with lessons, exercises, quizzes, and flashcards. Lessons are defined in JSON format for easy creation and auto-detection.

## Features

- 📚 **Dynamic Lesson Loading** - Automatically detects new lesson JSON files
- 🔤 **Roman Transliteration** - Learn Urdu written in Roman script (no Urdu characters)
- 📖 **Vocabulary Building** - Learn words with English translations
- 💬 **Sentence Practice** - Study real-world Urdu sentences with meanings
- ✍️ **Grammar Lessons** - Understand grammar concepts with examples
- ✏️ **Interactive Exercises** - Fill-in-the-blank, multiple choice, and translation (all on one page)
- 🎯 **Quizzes** - Test your knowledge with instant feedback
- 🎴 **Flashcards** - Interactive flip-card system for memorization
- 🎨 **Modern Design** - Clean, contemporary UI with smooth animations
- 📱 **Responsive Design** - Works on desktop, tablet, and mobile
- 🌐 **No Backend Required** - Pure HTML, CSS, JavaScript, and JSON

## Project Structure

```
Urdu-learning-app/
├── index.html                  # Main entry point
├── lessons/                    # Lesson HTML templates (optional)
├── data/
│   ├── lessons/               # JSON lesson files
│   │   ├── 01-basic-sentences.json
│   │   ├── 02-adjectives.json
│   │   ├── 03-verbs.json
│   │   └── [add more lessons here]
│   └── templates/
│       └── lesson-template.json # JSON schema template
├── assets/
│   ├── css/
│   │   └── style.css          # Main stylesheet
│   ├── js/
│   │   └── app.js             # Main JavaScript application
│   └── images/                # Optional: images for lessons
└── README.md                  # This file
```

## Quick Start

1. **Open the website:**
   - Open `index.html` in a web browser
   - The lesson selector will automatically load all lessons from `data/lessons/`

2. **Browse lessons:**
   - See all available lessons in a grid view
   - Click on a lesson card to view its content

3. **Learn:**
   - Navigate between tabs: Vocabulary, Sentences, Grammar, Exercises, Quiz, Flashcards
   - Interactive exercises provide immediate feedback
   - Flashcards flip to reveal answers

## Creating New Lessons

### Step 1: Use the JSON Template

Refer to `data/templates/lesson-template.json` for the complete schema.

### Step 2: Create a New Lesson File

Create a new JSON file in the `data/lessons/` folder with a descriptive name (e.g., `04-numbers.json`):

```json
{
  "$schema": "lesson-v1",
  "id": "numbers-04",
  "title": "Numbers",
  "titleUrdu": "اعداد",
  "description": "Learn Urdu numbers from 1 to 100",
  "difficulty": "beginner",
  "duration": 15,
  "vocabulary": [
    {
      "english": "one",
      "urdu": "ایک",
      "pronunciation": "ek"
    }
  ],
  "sentences": [
    {
      "english": "What is the number?",
      "urdu": "نمبر کیا ہے؟",
      "pronunciation": "Number kya hai?",
      "meaning": "Asking about a number",
      "type": "question"
    }
  ],
  "grammar": [],
  "exercises": [],
  "quiz": [],
  "flashcards": []
}
```

### Step 3: Refresh the Browser

The new lesson will automatically appear in the lesson selector!

## Lesson JSON Schema

### Required Fields

- **id** (string) - Unique identifier (e.g., "numbers-04")
- **title** (string) - English lesson title
- **titleUrdu** (string) - Urdu lesson title
- **description** (string) - Brief lesson description
- **difficulty** (string) - "beginner", "intermediate", or "advanced"
- **duration** (number) - Estimated minutes to complete
- **vocabulary** (array) - List of words
- **sentences** (array) - Example sentences
- **grammar** (array) - Grammar rules
- **exercises** (array) - Practice exercises
- **quiz** (array) - Quiz questions
- **flashcards** (array) - Flashcard items

### Vocabulary Item

```json
{
  "roman": "word",
  "english": "English meaning"
}
```

### Sentence Item

```json
{
  "roman": "Example sentence in Roman Urdu",
  "english": "English translation",
  "meaning": "What does it mean?",
  "type": "affirmative" // or "question", "greeting", etc.
}
```

### Exercise Types

#### Fill-in-the-Blank
```json
{
  "id": "ex-1",
  "type": "fill-in-blank",
  "question": "میں _______ ہوں",
  "options": ["خوش", "غمناک", "تھک گیا"],
  "correct": 0,
  "explanation": "Explanation here"
}
```

#### Multiple Choice
```json
{
  "id": "ex-2",
  "type": "multiple-choice",
  "question": "What does 'السلام علیکم' mean?",
  "options": ["Goodbye", "Peace be upon you", "Thank you"],
  "correct": 1,
  "explanation": "Explanation here"
}
```

#### Translation
```json
{
  "id": "ex-3",
  "type": "translation",
  "question": "Translate: 'I am happy'",
  "acceptableAnswers": ["میں خوش ہوں", "main khush hun"],
  "explanation": "Explanation here"
}
```

### Quiz Item

```json
{
  "id": "quiz-1",
  "question": "What is the Urdu word for 'beautiful'?",
  "options": ["خوبصورت", "بدصورت", "عام"],
  "correct": 0,
  "explanation": "Explanation here"
}
```

### Flashcard Item

```json
{
  "id": "card-1",
  "front": "English word or phrase",
  "back": "اردو لفظ یا جملہ",
  "type": "vocabulary" // or "phrase"
}
```

## Using with AI Content Generation

The JSON structure is designed to work seamlessly with AI content generation:

1. **Create a prompt:** Ask your AI (Claude, ChatGPT, etc.) to generate lessons in the JSON format
2. **Provide the template:** Share `lesson-template.json` with the AI
3. **Specify content:** "Generate a lesson about [topic] with [number] vocabulary words, [number] sentences, etc."
4. **Save and refresh:** Save the generated JSON to `data/lessons/` and refresh the browser

### Example AI Prompt

```
Generate a Urdu learning lesson in JSON format following this schema: [paste template]

IMPORTANT: All Urdu text MUST be in Roman transliteration ONLY. Do NOT use Urdu script characters.

Create a lesson about: Greetings and Farewells
Include:
- 10 vocabulary words (with Roman Urdu and English translation)
- 5 example sentences (with Roman Urdu, English translation, and meaning)
- 3 grammar rules
- 5 exercises (mix of fill-in-the-blank and multiple choice)
- 3 quiz questions
- 10 flashcards

Example of correct format:
- Roman: "khush"
- English: "happy"

NOT this:
- Urdu: "خوش" (WRONG - don't do this)
```

## Customization

### Change Colors

Edit `assets/css/style.css` and modify the CSS variables:

```css
:root {
  --primary-color: #2c5aa0;
  --secondary-color: #f39c12;
  --accent-color: #27ae60;
  /* ... */
}
```

### Modify Layout

The layout is responsive and uses CSS Grid. Customize in `style.css` to adjust grid columns, spacing, and more.

### Add More Features

Edit `assets/js/app.js` to add:
- Progress tracking
- Lesson statistics
- User accounts
- Audio pronunciation
- Image support in vocabulary

## Browser Compatibility

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Development

No build tools required! Serve the files with a simple HTTP server:

```bash
# Python 3
python -m http.server 8000

# Node.js
npx http-server

# Or use your editor's built-in server
```

Then visit: http://localhost:8000

## Current Lessons

1. **Basic Sentences** - Essential Urdu phrases and greetings (Roman transliteration)
   - Learn: "Main khush hun", "Aap ka naam kya hai?", "Assalam-o-Alaikum"

2. **Adjectives** - Common descriptive words (Roman transliteration)
   - Learn: khubsurat, bara, acha, garam, teez, etc.

3. **Verbs** - Action words and conjugation (Roman transliteration)
   - Learn: jana, ana, khana, sona, parhna, likhna, etc.

## Tips for Content Creators

- Keep vocabulary simple and progressive
- Provide real-world example sentences
- Explain grammar with multiple examples
- Vary exercise types for engagement
- Use consistent transliteration for pronunciation
- Test lessons in browser before deployment

## License

Free to use and modify for personal and educational use.

## Contributing

To add lessons:
1. Create a new JSON file in `data/lessons/`
2. Follow the schema in `lesson-template.json`
3. Refresh `index.html` to see it appear

---

**Happy Learning! 🎓**
