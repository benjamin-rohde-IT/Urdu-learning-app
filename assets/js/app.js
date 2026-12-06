// Global state
let lessons = [];
let currentLesson = null;

// Initialize the app
document.addEventListener('DOMContentLoaded', async () => {
  await loadLessons();
  renderLessonSelector();
});

// Load all lesson JSON files
async function loadLessons() {
  try {
    const lessonFiles = [
      'data/lessons/01-basic-sentences.json',
      'data/lessons/02-adjectives.json',
      'data/lessons/03-verbs.json'
    ];

    for (const file of lessonFiles) {
      try {
        const response = await fetch(file);
        if (response.ok) {
          const lesson = await response.json();
          lessons.push(lesson);
        }
      } catch (error) {
        console.warn(`Failed to load ${file}:`, error);
      }
    }

    // Sort lessons by id
    lessons.sort((a, b) => a.id.localeCompare(b.id));
    console.log(`Loaded ${lessons.length} lessons`);
  } catch (error) {
    console.error('Error loading lessons:', error);
  }
}

// Highlight the active top-nav view
function setActiveNav(view) {
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.toggle('active', link.dataset.view === view);
  });
}

// Render the lesson selector page
function renderLessonSelector() {
  const container = document.getElementById('app-container');
  setActiveNav('lessons');

  if (lessons.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">📚</div>
        <h2>No lessons found</h2>
        <p>Add JSON lesson files to the data/lessons/ folder to get started.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <section class="script-feature" onclick="showScript()" role="button" tabindex="0">
      <div class="script-feature-body">
        <span class="script-feature-eyebrow">New exercise</span>
        <h2>🔤 Urdu Script</h2>
        <p>Learn to read and write Urdu. All 39 letters as flashcards, grouped by shape family, with every positional form and an example word.</p>
        <div class="script-feature-meta">
          <span>39 flashcards</span>
          <span>·</span>
          <span>progress saved</span>
          <span>·</span>
          <span>recognition drill</span>
        </div>
        <button class="btn-start script-feature-btn">Open Alphabet Cards →</button>
      </div>
      <div class="script-feature-letters" dir="rtl" lang="ur" aria-hidden="true">
        <span>ا</span><span>ب</span><span>ج</span><span>د</span><span>س</span><span>ع</span><span>م</span><span>ی</span>
      </div>
    </section>

    <section class="lessons-section">
      <h2 class="section-title">📚 Available Lessons</h2>
      <div class="lessons-grid">
        ${lessons.map(lesson => `
          <div class="lesson-card" onclick="viewLesson('${lesson.id}')">
            <div class="lesson-card-header">
              <h3>${lesson.title}</h3>
              <span class="difficulty-badge difficulty-${lesson.difficulty}">${lesson.difficulty}</span>
            </div>
            <div class="lesson-card-body">
              <p class="lesson-description">${lesson.description}</p>
              <div class="lesson-meta">
                <span>📖 ${lesson.vocabulary.length} words</span>
                <span class="lesson-duration">⏱️ ${lesson.duration} min</span>
              </div>
            </div>
            <div style="padding: 0 1.5rem 1.5rem;">
              <button class="btn-start">Start Lesson →</button>
            </div>
          </div>
        `).join('')}
      </div>
    </section>
  `;
}

// View a specific lesson
function viewLesson(lessonId) {
  currentLesson = lessons.find(l => l.id === lessonId);
  if (!currentLesson) return;

  const container = document.getElementById('app-container');

  let content = `
    <div class="lesson-content">
      <div class="lesson-header">
        <h2>${currentLesson.title}</h2>
        <p>${currentLesson.description}</p>
      </div>

      <!-- Vocabulary Section -->
      <div class="lesson-section">
        <h3>📖 Vocabulary</h3>
        <div class="vocabulary-grid">
          ${currentLesson.vocabulary.map((word, idx) => `
            <div class="vocab-item">
              <div class="vocab-roman">${word.roman}</div>
              <div class="vocab-english">→ ${word.english}</div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Sentences Section -->
      <div class="lesson-section">
        <h3>💬 Sentences</h3>
        <div class="sentences-list">
          ${currentLesson.sentences.map((sentence, idx) => `
            <div class="sentence-item">
              <div class="sentence-roman"><strong>${sentence.roman}</strong></div>
              <div class="sentence-english">${sentence.english}</div>
              <div class="sentence-meaning">📌 ${sentence.meaning}</div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Grammar Section -->
      ${currentLesson.grammar && currentLesson.grammar.length > 0 ? `
      <div class="lesson-section">
        <h3>✍️ Grammar</h3>
        ${currentLesson.grammar.map((topic, idx) => `
          <div class="grammar-topic">
            <h4>${topic.topic}</h4>
            <div class="grammar-explanation">${topic.explanation}</div>
            <div class="grammar-examples">
              <strong>Examples:</strong>
              <ul>
                ${topic.examples.map(ex => `<li>${ex}</li>`).join('')}
              </ul>
            </div>
          </div>
        `).join('')}
      </div>
      ` : ''}

      <!-- Exercises Section -->
      ${currentLesson.exercises && currentLesson.exercises.length > 0 ? `
      <div class="lesson-section exercises-section">
        <h3>✏️ Exercises</h3>
        ${currentLesson.exercises.map((exercise, idx) => renderExercise(exercise, idx)).join('')}
      </div>
      ` : ''}

      <!-- Quiz Section -->
      ${currentLesson.quiz && currentLesson.quiz.length > 0 ? `
      <div class="lesson-section quiz-section">
        <h3>🎯 Quiz</h3>
        ${currentLesson.quiz.map((question, idx) => renderQuizQuestion(question, idx)).join('')}
      </div>
      ` : ''}

      <!-- Flashcards Section -->
      ${currentLesson.flashcards && currentLesson.flashcards.length > 0 ? `
      <div class="lesson-section flashcards-section">
        <h3>🎴 Flashcards</h3>
        <div id="flashcard-container"></div>
      </div>
      ` : ''}

      <div class="btn-group" style="margin-top: 3rem;">
        <button class="btn btn-primary" onclick="renderLessonSelector()">← Back to Lessons</button>
      </div>
    </div>
  `;

  container.innerHTML = content;

  // Initialize flashcards if available
  if (currentLesson.flashcards && currentLesson.flashcards.length > 0) {
    renderFlashcards();
  }
}

// Render exercise question
function renderExercise(exercise, index) {
  const exerciseId = `exercise-${index}`;

  if (exercise.type === 'fill-in-blank' || exercise.type === 'multiple-choice') {
    return `
      <div class="exercise-item">
        <div class="exercise-number">${index + 1}</div>
        <div class="exercise-question">${exercise.question}</div>
        <div id="${exerciseId}-feedback"></div>
        <ul class="options-list" id="${exerciseId}-options">
          ${exercise.options.map((option, optIdx) => `
            <li class="option-item" onclick="checkAnswer('${exerciseId}', ${optIdx}, ${exercise.correct})">
              <input type="radio" name="${exerciseId}" value="${optIdx}"> ${option}
            </li>
          `).join('')}
        </ul>
        <button class="btn-submit" onclick="revealAnswer('${exerciseId}', ${exercise.correct}, '${exercise.explanation.replace(/'/g, "\\'")}')">Check Answer</button>
      </div>
    `;
  } else if (exercise.type === 'translation') {
    return `
      <div class="exercise-item">
        <div class="exercise-number">${index + 1}</div>
        <div class="exercise-question">${exercise.question}</div>
        <div id="${exerciseId}-feedback"></div>
        <textarea id="${exerciseId}-input" placeholder="Type your answer..." style="width: 100%; padding: 0.75rem; border: 2px solid var(--border); border-radius: 8px; min-height: 80px; font-family: inherit; font-size: 1rem;"></textarea>
        <button class="btn-submit" onclick="checkTranslation('${exerciseId}', ${JSON.stringify(exercise.acceptableAnswers)}, '${exercise.explanation.replace(/'/g, "\\'")}')">Check Answer</button>
      </div>
    `;
  }

  return '';
}

// Render quiz question
function renderQuizQuestion(question, index) {
  const quizId = `quiz-${index}`;

  return `
    <div class="quiz-item">
      <div class="exercise-number">${index + 1}</div>
      <div class="quiz-question">${question.question}</div>
      <div id="${quizId}-feedback"></div>
      <ul class="options-list" id="${quizId}-options">
        ${question.options.map((option, optIdx) => `
          <li class="option-item" onclick="selectQuizOption('${quizId}', ${optIdx})">
            <input type="radio" name="${quizId}" value="${optIdx}"> ${option}
          </li>
        `).join('')}
      </ul>
      <button class="btn-submit" onclick="checkQuizAnswer('${quizId}', ${question.correct}, '${question.explanation.replace(/'/g, "\\'")}')">Submit</button>
    </div>
  `;
}

// Check exercise answer
function checkAnswer(exerciseId, selectedIdx, correctIdx) {
  const feedbackDiv = document.getElementById(`${exerciseId}-feedback`);
  const optionsList = document.getElementById(`${exerciseId}-options`);
  const items = optionsList.querySelectorAll('.option-item');

  items.forEach((item, idx) => {
    if (idx === correctIdx) {
      item.classList.add('correct');
    } else if (idx === selectedIdx && idx !== correctIdx) {
      item.classList.add('incorrect');
    }
  });

  feedbackDiv.innerHTML = selectedIdx === correctIdx
    ? '<div class="explanation" style="border-left-color: var(--success); background: rgba(16, 185, 129, 0.05);"><strong style="color: var(--success);">✓ Correct!</strong></div>'
    : '<div class="explanation" style="border-left-color: var(--error); background: rgba(239, 68, 68, 0.05);"><strong style="color: var(--error);">✗ Incorrect.</strong> The correct answer is highlighted.</div>';
}

// Reveal answer and explanation
function revealAnswer(exerciseId, correctIdx, explanation) {
  const feedbackDiv = document.getElementById(`${exerciseId}-feedback`);
  const optionsList = document.getElementById(`${exerciseId}-options`);
  const items = optionsList.querySelectorAll('.option-item');

  items.forEach((item, idx) => {
    if (idx === correctIdx) {
      item.classList.add('correct');
    }
  });

  feedbackDiv.innerHTML = `<div class="explanation"><strong>💡 Explanation:</strong> ${explanation}</div>`;
}

// Check translation answer
function checkTranslation(exerciseId, acceptableAnswers, explanation) {
  const input = document.getElementById(`${exerciseId}-input`);
  const feedbackDiv = document.getElementById(`${exerciseId}-feedback`);
  const userAnswer = input.value.trim().toLowerCase();

  const isCorrect = acceptableAnswers.some(answer =>
    answer.toLowerCase() === userAnswer
  );

  if (isCorrect) {
    feedbackDiv.innerHTML = '<div class="explanation" style="border-left-color: var(--success); background: rgba(16, 185, 129, 0.05);"><strong style="color: var(--success);">✓ Correct!</strong></div>';
    input.style.borderColor = 'var(--success)';
  } else {
    feedbackDiv.innerHTML = `<div class="explanation" style="border-left-color: var(--error); background: rgba(239, 68, 68, 0.05);"><strong style="color: var(--error);">💡 Explanation:</strong> ${explanation}</div>`;
    input.style.borderColor = 'var(--error)';
  }
}

// Select quiz option
function selectQuizOption(quizId, selectedIdx) {
  const items = document.getElementById(`${quizId}-options`).querySelectorAll('.option-item');
  items.forEach((item, idx) => {
    if (idx === selectedIdx) {
      item.classList.add('selected');
    } else {
      item.classList.remove('selected');
    }
  });
}

// Check quiz answer
function checkQuizAnswer(quizId, correctIdx, explanation) {
  const items = document.getElementById(`${quizId}-options`).querySelectorAll('.option-item');
  const feedbackDiv = document.getElementById(`${quizId}-feedback`);

  let selectedIdx = -1;
  items.forEach((item, idx) => {
    if (item.classList.contains('selected')) {
      selectedIdx = idx;
    }
  });

  if (selectedIdx === -1) {
    feedbackDiv.innerHTML = '<div class="explanation" style="border-left-color: var(--warning);"><strong>⚠️ Please select an answer</strong></div>';
    return;
  }

  items.forEach((item, idx) => {
    if (idx === correctIdx) {
      item.classList.add('correct');
    } else if (idx === selectedIdx && idx !== correctIdx) {
      item.classList.add('incorrect');
    }
  });

  if (selectedIdx === correctIdx) {
    feedbackDiv.innerHTML = `<div class="explanation" style="border-left-color: var(--success); background: rgba(16, 185, 129, 0.05);"><strong style="color: var(--success);">✓ Correct!</strong><br>${explanation}</div>`;
  } else {
    feedbackDiv.innerHTML = `<div class="explanation" style="border-left-color: var(--error); background: rgba(239, 68, 68, 0.05);"><strong style="color: var(--error);">✗ Incorrect.</strong><br>${explanation}</div>`;
  }
}

// Flashcard management
let currentCardIndex = 0;
let isFlipped = false;

function renderFlashcards() {
  if (!currentLesson || currentLesson.flashcards.length === 0) {
    document.getElementById('flashcard-container').innerHTML = '<p>No flashcards available.</p>';
    return;
  }

  currentCardIndex = 0;
  isFlipped = false;
  displayFlashcard();
}

function displayFlashcard() {
  const card = currentLesson.flashcards[currentCardIndex];
  const container = document.getElementById('flashcard-container');

  container.innerHTML = `
    <div class="flashcard-container">
      <div class="flashcard" id="flashcard" onclick="flipCard()">
        <div class="flashcard-content">${isFlipped ? card.back : card.front}</div>
        <div class="flashcard-hint">${isFlipped ? 'Click to flip' : 'Click to reveal'}</div>
      </div>
      <div class="flashcard-counter">
        Card ${currentCardIndex + 1} of ${currentLesson.flashcards.length}
      </div>
      <div class="btn-group">
        <button class="btn btn-secondary" onclick="previousCard()" ${currentCardIndex === 0 ? 'disabled' : ''}>← Previous</button>
        <button class="btn btn-secondary" onclick="nextCard()" ${currentCardIndex === currentLesson.flashcards.length - 1 ? 'disabled' : ''}>Next →</button>
      </div>
    </div>
  `;
}

function flipCard() {
  isFlipped = !isFlipped;
  const flashcard = document.getElementById('flashcard');
  flashcard.classList.toggle('flipped');

  const card = currentLesson.flashcards[currentCardIndex];
  const content = flashcard.querySelector('.flashcard-content');
  const hint = flashcard.querySelector('.flashcard-hint');

  content.textContent = isFlipped ? card.back : card.front;
  hint.textContent = isFlipped ? 'Click to flip' : 'Click to reveal';
}

function nextCard() {
  if (currentCardIndex < currentLesson.flashcards.length - 1) {
    currentCardIndex++;
    isFlipped = false;
    displayFlashcard();
  }
}

function previousCard() {
  if (currentCardIndex > 0) {
    currentCardIndex--;
    isFlipped = false;
    displayFlashcard();
  }
}
