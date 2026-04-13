/* ========================================
   🌈 English Vocabulary Adventure
   Application Logic — Bright Kids Theme
   ======================================== */

// ============ STATE ============
let words = [];
let currentGame = null;
let flashcardIndex = 0;
let flashcardFlipped = false;

// Matching game state
let matchingCards = [];
let matchingFirst = null;
let matchingSecond = null;
let matchingLocked = false;
let matchingMatched = 0;
let matchingAttempts = 0;
let matchingTimer = null;
let matchingTime = 0;

// Spelling game state
let spellingWords = [];
let spellingIndex = 0;
let spellingScore = 0;
let spellingHintsUsed = 0;

// Quiz game state
let quizWords = [];
let quizIndex = 0;
let quizScore = 0;
let quizAnswered = false;

// Balloon game state
let balloonWords = [];
let balloonIndex = 0;
let balloonScore = 0;
let balloonLives = 3;
let balloonAnimationTimer = null;

// Auto-translation state
let translateTimer = null;
let isTranslating = false;

// Audio context for sound effects
let audioCtx = null;

// ============ INITIALIZATION ============
document.addEventListener('DOMContentLoaded', () => {
    loadWords();
    updateWordCount();
    createParticles();
    initAudio();
    setupAutoTranslate();
});

function initAudio() {
    try {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
        console.log('Web Audio not available');
    }
}

// ============ AUTO TRANSLATION ============
function setupAutoTranslate() {
    const enInput = document.getElementById('input-english');

    // Debounced auto-translate on input
    enInput.addEventListener('input', () => {
        if (translateTimer) clearTimeout(translateTimer);
        const text = enInput.value.trim();
        if (!text) {
            document.getElementById('translate-status').innerHTML = '';
            return;
        }
        document.getElementById('translate-status').innerHTML =
            '<span class="spinner"></span> 等待輸入完成...';
        translateTimer = setTimeout(() => {
            autoTranslate(text);
        }, 600);
    });

    // Also translate on blur (tab/click away)
    enInput.addEventListener('blur', () => {
        const text = enInput.value.trim();
        if (text && !document.getElementById('input-chinese').value.trim()) {
            autoTranslate(text);
        }
    });
}

async function autoTranslate(englishWord) {
    const zhInput = document.getElementById('input-chinese');
    const statusEl = document.getElementById('translate-status');

    // Don't overwrite if user already typed something
    if (zhInput.value.trim() && !isTranslating) return;

    isTranslating = true;
    statusEl.innerHTML = '<span class="spinner"></span> 翻譯中...';

    try {
        // Try MyMemory Translation API (free, no key needed)
        const response = await fetch(
            `https://api.mymemory.translated.net/get?q=${encodeURIComponent(englishWord)}&langpair=en|zh-TW`
        );
        const data = await response.json();

        if (data.responseStatus === 200 && data.responseData.translatedText) {
            let translated = data.responseData.translatedText;

            // Clean up common issues
            translated = translated.trim();

            // If still same as input (translation failed), try matches
            if (translated.toLowerCase() === englishWord.toLowerCase() && data.matches) {
                for (const match of data.matches) {
                    if (match.translation && match.translation !== englishWord) {
                        translated = match.translation;
                        break;
                    }
                }
            }

            zhInput.value = translated;
            statusEl.innerHTML = '<span style="color:#6BCB77">✅ 翻譯完成！可手動修改</span>';
        } else {
            statusEl.innerHTML = '<span style="color:#FF9F43">⚠️ 無法翻譯，請手動輸入</span>';
        }
    } catch (error) {
        console.log('Translation error:', error);
        statusEl.innerHTML = '<span style="color:#FF9F43">⚠️ 網路錯誤，請手動輸入</span>';
    }

    isTranslating = false;

    // Clear status after 3 seconds
    setTimeout(() => {
        if (statusEl.textContent.includes('完成') || statusEl.textContent.includes('無法') || statusEl.textContent.includes('錯誤')) {
            statusEl.innerHTML = '';
        }
    }, 3000);
}

// Translation helper for bulk import
async function translateWord(englishWord) {
    try {
        const response = await fetch(
            `https://api.mymemory.translated.net/get?q=${encodeURIComponent(englishWord)}&langpair=en|zh-TW`
        );
        const data = await response.json();

        if (data.responseStatus === 200 && data.responseData.translatedText) {
            let translated = data.responseData.translatedText.trim();
            if (translated.toLowerCase() !== englishWord.toLowerCase()) {
                return translated;
            }
            // Try matches
            if (data.matches) {
                for (const match of data.matches) {
                    if (match.translation && match.translation.toLowerCase() !== englishWord.toLowerCase()) {
                        return match.translation.trim();
                    }
                }
            }
        }
        return null;
    } catch (e) {
        return null;
    }
}

// ============ PARTICLES BACKGROUND (Bright theme) ============
function createParticles() {
    const container = document.getElementById('particles-bg');
    const emojis = ['⭐', '✨', '🌟', '💛', '🧡', '💜', '💙', '💚', '🌈', '🦋', '🌸', '🍀', '🎵'];

    for (let i = 0; i < 20; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        particle.style.fontSize = (Math.random() * 16 + 10) + 'px';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.animationDuration = (Math.random() * 18 + 12) + 's';
        particle.style.animationDelay = (Math.random() * 12) + 's';
        particle.style.opacity = Math.random() * 0.4 + 0.15;
        container.appendChild(particle);
    }
}

// ============ SOUND EFFECTS ============
function playSound(type) {
    if (!audioCtx) return;

    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }

    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    switch (type) {
        case 'correct':
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(523, audioCtx.currentTime);
            oscillator.frequency.setValueAtTime(659, audioCtx.currentTime + 0.1);
            oscillator.frequency.setValueAtTime(784, audioCtx.currentTime + 0.2);
            gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.4);
            oscillator.start(audioCtx.currentTime);
            oscillator.stop(audioCtx.currentTime + 0.4);
            break;
        case 'wrong':
            oscillator.type = 'sawtooth';
            oscillator.frequency.setValueAtTime(200, audioCtx.currentTime);
            oscillator.frequency.setValueAtTime(150, audioCtx.currentTime + 0.15);
            gainNode.gain.setValueAtTime(0.2, audioCtx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
            oscillator.start(audioCtx.currentTime);
            oscillator.stop(audioCtx.currentTime + 0.3);
            break;
        case 'click':
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(800, audioCtx.currentTime);
            gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
            oscillator.start(audioCtx.currentTime);
            oscillator.stop(audioCtx.currentTime + 0.1);
            break;
        case 'pop':
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(1200, audioCtx.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(200, audioCtx.currentTime + 0.15);
            gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);
            oscillator.start(audioCtx.currentTime);
            oscillator.stop(audioCtx.currentTime + 0.2);
            break;
        case 'win':
            const notes = [523, 659, 784, 1047];
            notes.forEach((freq, i) => {
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                osc.connect(gain);
                gain.connect(audioCtx.destination);
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, audioCtx.currentTime + i * 0.15);
                gain.gain.setValueAtTime(0.25, audioCtx.currentTime + i * 0.15);
                gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + i * 0.15 + 0.3);
                osc.start(audioCtx.currentTime + i * 0.15);
                osc.stop(audioCtx.currentTime + i * 0.15 + 0.3);
            });
            break;
    }
}

// ============ WORD MANAGEMENT ============
function loadWords() {
    const saved = localStorage.getItem('vocab-words');
    if (saved) {
        words = JSON.parse(saved);
    }
    renderWordList();
}

function saveWords() {
    localStorage.setItem('vocab-words', JSON.stringify(words));
    updateWordCount();
}

function updateWordCount() {
    const countEl = document.getElementById('total-word-count');
    const listCountEl = document.getElementById('word-list-count');
    if (countEl) countEl.textContent = words.length;
    if (listCountEl) listCountEl.textContent = words.length;
}

function addWord() {
    const enInput = document.getElementById('input-english');
    const zhInput = document.getElementById('input-chinese');
    const en = enInput.value.trim();
    const zh = zhInput.value.trim();

    if (!en || !zh) {
        showToast('請輸入英文和中文！', 'error');
        return;
    }

    // Check duplicate
    if (words.some(w => w.en.toLowerCase() === en.toLowerCase())) {
        showToast('這個單字已經存在了！', 'error');
        return;
    }

    words.push({ en, zh });
    saveWords();
    renderWordList();
    enInput.value = '';
    zhInput.value = '';
    document.getElementById('translate-status').innerHTML = '';
    enInput.focus();
    playSound('correct');
    showToast(`✅ 已新增「${en}」`, 'success');
}

async function bulkImport() {
    const textarea = document.getElementById('bulk-input');
    const text = textarea.value.trim();
    if (!text) {
        showToast('請先輸入內容！', 'error');
        return;
    }

    const lines = text.split('\n').filter(l => l.trim());
    let added = 0;
    let skipped = 0;
    let needsTranslation = [];
    let directAdd = [];

    // First pass: separate words that need translation
    lines.forEach(line => {
        const parts = line.split(/[,，\t]/).map(s => s.trim()).filter(s => s);
        if (parts.length >= 2) {
            const en = parts[0];
            const zh = parts[1];
            if (!words.some(w => w.en.toLowerCase() === en.toLowerCase())) {
                directAdd.push({ en, zh });
            } else {
                skipped++;
            }
        } else if (parts.length === 1) {
            const en = parts[0];
            if (!words.some(w => w.en.toLowerCase() === en.toLowerCase())) {
                needsTranslation.push(en);
            } else {
                skipped++;
            }
        }
    });

    // Add words that already have Chinese
    directAdd.forEach(w => {
        words.push(w);
        added++;
    });

    // Translate words that need it
    if (needsTranslation.length > 0) {
        showToast(`🔄 正在翻譯 ${needsTranslation.length} 個單字...`, 'info');

        for (const en of needsTranslation) {
            const zh = await translateWord(en);
            if (zh) {
                words.push({ en, zh });
                added++;
            } else {
                words.push({ en, zh: '(待翻譯)' });
                added++;
            }
            // Small delay to avoid rate limiting
            await new Promise(r => setTimeout(r, 300));
        }
    }

    if (added > 0) {
        saveWords();
        renderWordList();
        textarea.value = '';
        playSound('win');
        showToast(`✅ 成功匯入 ${added} 個單字${skipped > 0 ? `（${skipped} 個重複跳過）` : ''}`, 'success');
    } else {
        showToast('沒有新的單字可匯入！', 'error');
    }
}

function deleteWord(index) {
    const word = words[index];
    words.splice(index, 1);
    saveWords();
    renderWordList();
    playSound('pop');
    showToast(`已刪除「${word.en}」`, 'info');
}

function clearAllWords() {
    if (words.length === 0) return;
    if (confirm('確定要清除所有單字嗎？')) {
        words = [];
        saveWords();
        renderWordList();
        showToast('已清除所有單字', 'info');
    }
}

function renderWordList() {
    const list = document.getElementById('word-list');
    if (words.length === 0) {
        list.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📭</div>
                <p>還沒有單字喔！<br>趕快新增一些吧！</p>
            </div>
        `;
        return;
    }

    list.innerHTML = words.map((w, i) => `
        <div class="word-item">
            <span class="word-item-num">${i + 1}</span>
            <span class="word-item-en">${escapeHtml(w.en)}</span>
            <span class="word-item-zh">${escapeHtml(w.zh)}</span>
            <div class="word-item-actions">
                <button class="word-action-btn" onclick="speakWordText('${escapeAttr(w.en)}')" title="發音">🔊</button>
                <button class="word-action-btn" onclick="deleteWord(${i})" title="刪除">🗑️</button>
            </div>
        </div>
    `).join('');

    updateWordCount();
}

// ============ SCREEN NAVIGATION ============
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');

    // Cleanup
    if (matchingTimer) {
        clearInterval(matchingTimer);
        matchingTimer = null;
    }
    if (balloonAnimationTimer) {
        clearInterval(balloonAnimationTimer);
        balloonAnimationTimer = null;
    }
}

function startGame(gameType) {
    if (words.length < 4) {
        showToast('至少需要 4 個單字才能開始遊戲！', 'error');
        return;
    }

    currentGame = gameType;
    playSound('click');

    switch (gameType) {
        case 'flashcard': initFlashcard(); break;
        case 'matching': initMatching(); break;
        case 'spelling': initSpelling(); break;
        case 'quiz': initQuiz(); break;
        case 'balloon': initBalloon(); break;
    }
}

// ============ FLASHCARD GAME ============
// Front = Chinese (default), Back = English (flip to reveal)
function initFlashcard() {
    flashcardIndex = 0;
    flashcardFlipped = false;
    showScreen('screen-flashcard');
    updateFlashcard();
}

function updateFlashcard() {
    const card = document.getElementById('flashcard');
    card.classList.remove('flipped');
    flashcardFlipped = false;

    const word = words[flashcardIndex];
    // Front shows Chinese, back shows English
    document.getElementById('flashcard-chinese').textContent = word.zh;
    document.getElementById('flashcard-english').textContent = word.en;
    document.getElementById('flashcard-progress').textContent = `${flashcardIndex + 1} / ${words.length}`;

    // Animate card entrance
    card.style.animation = 'none';
    card.offsetHeight; // Force reflow
    card.style.animation = 'screenFadeIn 0.3s ease-out';
}

function flipCard() {
    const card = document.getElementById('flashcard');
    flashcardFlipped = !flashcardFlipped;
    if (flashcardFlipped) {
        card.classList.add('flipped');
        // Auto speak when revealing English
        speakWordText(words[flashcardIndex].en);
    } else {
        card.classList.remove('flipped');
    }
    playSound('click');
}

function nextFlashcard() {
    if (flashcardIndex < words.length - 1) {
        flashcardIndex++;
        updateFlashcard();
        playSound('click');
    }
}

function prevFlashcard() {
    if (flashcardIndex > 0) {
        flashcardIndex--;
        updateFlashcard();
        playSound('click');
    }
}

function speakWord() {
    if (words.length === 0) return;
    const word = words[flashcardIndex];
    speakWordText(word.en);
}

function speakWordText(text) {
    if ('speechSynthesis' in window) {
        speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'en-US';
        utterance.rate = 0.85;
        utterance.pitch = 1.1;
        speechSynthesis.speak(utterance);
    }
}

// ============ MATCHING GAME ============
function initMatching() {
    matchingMatched = 0;
    matchingAttempts = 0;
    matchingFirst = null;
    matchingSecond = null;
    matchingLocked = false;
    matchingTime = 0;

    const shuffled = [...words].sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, Math.min(6, words.length));

    matchingCards = [];
    selected.forEach((w, idx) => {
        matchingCards.push({ id: idx, text: w.en, type: 'en', pairId: idx });
        matchingCards.push({ id: idx, text: w.zh, type: 'zh', pairId: idx });
    });

    matchingCards.sort(() => Math.random() - 0.5);

    showScreen('screen-matching');
    renderMatchingBoard();

    document.getElementById('matching-total').textContent = selected.length;
    document.getElementById('matching-matched').textContent = '0';
    document.getElementById('matching-attempts').textContent = '0';
    document.getElementById('matching-time').textContent = '0';

    if (matchingTimer) clearInterval(matchingTimer);
    matchingTimer = setInterval(() => {
        matchingTime++;
        document.getElementById('matching-time').textContent = matchingTime;
    }, 1000);
}

function renderMatchingBoard() {
    const board = document.getElementById('matching-board');
    board.innerHTML = matchingCards.map((card, i) => `
        <div class="match-card" data-index="${i}" onclick="clickMatchCard(${i})">
            <span class="match-card-text">${escapeHtml(card.text)}</span>
        </div>
    `).join('');
}

function clickMatchCard(index) {
    if (matchingLocked) return;

    const cardEl = document.querySelectorAll('.match-card')[index];
    if (cardEl.classList.contains('matched') || cardEl.classList.contains('revealed')) return;

    playSound('click');
    cardEl.classList.add('revealed');
    if (matchingCards[index].type === 'zh') {
        cardEl.classList.add('is-chinese');
    }

    if (matchingFirst === null) {
        matchingFirst = index;
    } else {
        matchingSecond = index;
        matchingLocked = true;
        matchingAttempts++;
        document.getElementById('matching-attempts').textContent = matchingAttempts;

        const card1 = matchingCards[matchingFirst];
        const card2 = matchingCards[matchingSecond];

        if (card1.pairId === card2.pairId && card1.type !== card2.type) {
            setTimeout(() => {
                document.querySelectorAll('.match-card')[matchingFirst].classList.add('matched');
                document.querySelectorAll('.match-card')[matchingSecond].classList.add('matched');
                matchingMatched++;
                document.getElementById('matching-matched').textContent = matchingMatched;
                playSound('correct');

                matchingFirst = null;
                matchingSecond = null;
                matchingLocked = false;

                if (matchingMatched === matchingCards.length / 2) {
                    clearInterval(matchingTimer);
                    setTimeout(() => {
                        showResult('matching', matchingMatched, matchingCards.length / 2);
                    }, 500);
                }
            }, 400);
        } else {
            setTimeout(() => {
                const cards = document.querySelectorAll('.match-card');
                cards[matchingFirst].classList.add('wrong');
                cards[matchingSecond].classList.add('wrong');
                playSound('wrong');

                setTimeout(() => {
                    cards[matchingFirst].classList.remove('revealed', 'wrong', 'is-chinese');
                    cards[matchingSecond].classList.remove('revealed', 'wrong', 'is-chinese');
                    matchingFirst = null;
                    matchingSecond = null;
                    matchingLocked = false;
                }, 600);
            }, 500);
        }
    }
}

// ============ SPELLING GAME ============
function initSpelling() {
    spellingWords = [...words].sort(() => Math.random() - 0.5);
    spellingIndex = 0;
    spellingScore = 0;
    spellingHintsUsed = 0;

    showScreen('screen-spelling');
    document.getElementById('spelling-total').textContent = spellingWords.length;
    updateSpelling();
}

function updateSpelling() {
    if (spellingIndex >= spellingWords.length) {
        showResult('spelling', spellingScore, spellingWords.length);
        return;
    }

    const word = spellingWords[spellingIndex];
    document.getElementById('spelling-chinese').textContent = word.zh;
    document.getElementById('spelling-current').textContent = spellingIndex + 1;
    document.getElementById('spelling-score').textContent = spellingScore;
    document.getElementById('spelling-input').value = '';
    document.getElementById('spelling-feedback').textContent = '';
    document.getElementById('spelling-hint-text').textContent = '';
    document.getElementById('spelling-input').focus();

    const boxes = document.getElementById('spelling-letter-boxes');
    boxes.innerHTML = word.en.split('').map((letter, i) =>
        `<div class="letter-box" data-letter="${letter}">_</div>`
    ).join('');

    spellingHintsUsed = 0;
}

function showSpellingHint() {
    const word = spellingWords[spellingIndex];
    const boxes = document.querySelectorAll('.letter-box');
    const unrevealed = [];

    boxes.forEach((box, i) => {
        if (!box.classList.contains('revealed')) {
            unrevealed.push(i);
        }
    });

    if (unrevealed.length <= 1) {
        showToast('已經沒有更多提示了！', 'info');
        return;
    }

    const randomIdx = unrevealed[Math.floor(Math.random() * unrevealed.length)];
    boxes[randomIdx].textContent = word.en[randomIdx].toUpperCase();
    boxes[randomIdx].classList.add('revealed');
    spellingHintsUsed++;

    document.getElementById('spelling-hint-text').textContent =
        `提示：${word.en.length} 個字母，第一個字母是 "${word.en[0].toUpperCase()}"`;

    playSound('click');
}

function checkSpelling() {
    const input = document.getElementById('spelling-input').value.trim().toLowerCase();
    const word = spellingWords[spellingIndex];
    const feedback = document.getElementById('spelling-feedback');

    if (!input) {
        showToast('請先輸入答案！', 'error');
        return;
    }

    if (input === word.en.toLowerCase()) {
        const points = Math.max(10 - spellingHintsUsed * 3, 3);
        spellingScore += points;
        feedback.innerHTML = `<span style="color: #6BCB77">✅ 正確！+${points}分</span>`;
        playSound('correct');

        const boxes = document.querySelectorAll('.letter-box');
        boxes.forEach((box, i) => {
            box.textContent = word.en[i].toUpperCase();
            box.classList.add('revealed');
        });

        setTimeout(() => {
            spellingIndex++;
            updateSpelling();
        }, 1200);
    } else {
        feedback.innerHTML = `<span style="color: #FF6B6B">❌ 再試一次！</span>`;
        playSound('wrong');
        document.getElementById('spelling-input').value = '';
        document.getElementById('spelling-input').focus();

        const inputEl = document.getElementById('spelling-input');
        inputEl.style.animation = 'cardShake 0.5s ease';
        setTimeout(() => inputEl.style.animation = '', 500);
    }
}

function skipSpelling() {
    const word = spellingWords[spellingIndex];
    const feedback = document.getElementById('spelling-feedback');
    feedback.innerHTML = `<span style="color: #636E72">答案是：<strong style="color: #45B7D1">${escapeHtml(word.en)}</strong></span>`;

    const boxes = document.querySelectorAll('.letter-box');
    boxes.forEach((box, i) => {
        box.textContent = word.en[i].toUpperCase();
        box.classList.add('revealed');
    });

    playSound('pop');
    setTimeout(() => {
        spellingIndex++;
        updateSpelling();
    }, 2000);
}

// ============ QUIZ GAME ============
function initQuiz() {
    quizWords = [...words].sort(() => Math.random() - 0.5);
    quizIndex = 0;
    quizScore = 0;

    showScreen('screen-quiz');
    document.getElementById('quiz-total').textContent = quizWords.length;
    updateQuiz();
}

function updateQuiz() {
    if (quizIndex >= quizWords.length) {
        showResult('quiz', quizScore, quizWords.length);
        return;
    }

    quizAnswered = false;
    const word = quizWords[quizIndex];
    document.getElementById('quiz-current').textContent = quizIndex + 1;
    document.getElementById('quiz-score').textContent = quizScore;
    document.getElementById('quiz-feedback').textContent = '';

    const progress = ((quizIndex) / quizWords.length) * 100;
    document.getElementById('quiz-progress-fill').style.width = progress + '%';

    const isEnToZh = Math.random() > 0.3;

    if (isEnToZh) {
        document.querySelector('.quiz-question-label').textContent = '這個英文單字是什麼意思？';
        document.getElementById('quiz-question').textContent = word.en;
    } else {
        document.querySelector('.quiz-question-label').textContent = '這個中文的英文是什麼？';
        document.getElementById('quiz-question').textContent = word.zh;
    }

    const correctAnswer = isEnToZh ? word.zh : word.en;
    const otherWords = words.filter(w => w.en !== word.en);
    const shuffledOthers = otherWords.sort(() => Math.random() - 0.5);

    let options = [correctAnswer];
    for (let i = 0; i < Math.min(3, shuffledOthers.length); i++) {
        options.push(isEnToZh ? shuffledOthers[i].zh : shuffledOthers[i].en);
    }
    while (options.length < 4) {
        options.push('---');
    }
    options.sort(() => Math.random() - 0.5);

    const optionsEl = document.getElementById('quiz-options');
    optionsEl.innerHTML = options.map((opt, i) => `
        <button class="quiz-option" onclick="answerQuiz(this, '${escapeAttr(opt)}', '${escapeAttr(correctAnswer)}')" data-answer="${escapeAttr(opt)}">
            ${escapeHtml(opt)}
        </button>
    `).join('');

    if (isEnToZh) {
        speakWordText(word.en);
    }
}

function answerQuiz(btn, selected, correct) {
    if (quizAnswered) return;
    quizAnswered = true;

    const options = document.querySelectorAll('.quiz-option');
    const feedback = document.getElementById('quiz-feedback');

    if (selected === correct) {
        quizScore += 10;
        btn.classList.add('correct');
        feedback.innerHTML = `<span style="color: #6BCB77">🎉 答對了！+10分</span>`;
        playSound('correct');
    } else {
        btn.classList.add('wrong');
        options.forEach(opt => {
            if (opt.dataset.answer === correct) {
                opt.classList.add('correct');
            }
        });
        feedback.innerHTML = `<span style="color: #FF6B6B">😅 答錯了！正確答案是 <strong>${escapeHtml(correct)}</strong></span>`;
        playSound('wrong');
    }

    options.forEach(opt => opt.classList.add('disabled'));

    setTimeout(() => {
        quizIndex++;
        updateQuiz();
    }, 1800);
}

// ============ BALLOON GAME ============
function initBalloon() {
    balloonWords = [...words].sort(() => Math.random() - 0.5);
    balloonIndex = 0;
    balloonScore = 0;
    balloonLives = 3;

    showScreen('screen-balloon');
    document.getElementById('balloon-total').textContent = balloonWords.length;
    document.getElementById('balloon-lives').textContent = '❤️'.repeat(balloonLives);
    updateBalloon();
}

function updateBalloon() {
    if (balloonIndex >= balloonWords.length || balloonLives <= 0) {
        if (balloonAnimationTimer) {
            clearInterval(balloonAnimationTimer);
            balloonAnimationTimer = null;
        }
        showResult('balloon', balloonScore, balloonWords.length);
        return;
    }

    const word = balloonWords[balloonIndex];
    document.getElementById('balloon-prompt').textContent = word.zh;
    document.getElementById('balloon-current').textContent = balloonIndex + 1;
    document.getElementById('balloon-score').textContent = balloonScore;

    const sky = document.getElementById('balloon-sky');
    sky.innerHTML = '';

    const correctAnswer = word.en;
    const otherWords = words.filter(w => w.en !== word.en).sort(() => Math.random() - 0.5);

    let options = [correctAnswer];
    for (let i = 0; i < Math.min(3, otherWords.length); i++) {
        options.push(otherWords[i].en);
    }
    while (options.length < 4) {
        options.push('---');
    }
    options.sort(() => Math.random() - 0.5);

    const balloonColors = [
        'linear-gradient(135deg, #FF6B6B, #E55555)',
        'linear-gradient(135deg, #45B7D1, #3DAED1)',
        'linear-gradient(135deg, #6BCB77, #5BB868)',
        'linear-gradient(135deg, #FF9F43, #E68A3A)',
        'linear-gradient(135deg, #A78BFA, #9370E0)',
        'linear-gradient(135deg, #F472B6, #D95DA0)',
    ];

    const skyWidth = sky.offsetWidth || 500;

    options.forEach((opt, i) => {
        const balloon = document.createElement('div');
        balloon.className = 'balloon';

        const xPos = (skyWidth / (options.length + 1)) * (i + 1) - 50;
        balloon.style.left = Math.max(5, Math.min(xPos, skyWidth - 90)) + 'px';

        const duration = 8 + Math.random() * 4;
        const delay = Math.random() * 2;
        balloon.style.animationDuration = duration + 's';
        balloon.style.animationDelay = delay + 's';

        const color = balloonColors[i % balloonColors.length];

        balloon.innerHTML = `
            <div class="balloon-body" style="background: ${color}">
                <span class="balloon-text">${escapeHtml(opt)}</span>
            </div>
            <div class="balloon-string"></div>
        `;

        balloon.onclick = () => clickBalloon(balloon, opt, correctAnswer);
        sky.appendChild(balloon);
    });
}

function clickBalloon(balloonEl, selected, correct) {
    if (balloonEl.classList.contains('popped')) return;

    balloonEl.classList.add('popped');

    const rect = balloonEl.getBoundingClientRect();
    const sky = document.getElementById('balloon-sky');
    const skyRect = sky.getBoundingClientRect();

    const popEffect = document.createElement('div');
    popEffect.className = 'balloon-pop-effect';
    popEffect.style.left = (rect.left - skyRect.left + rect.width / 2) + 'px';
    popEffect.style.top = (rect.top - skyRect.top + rect.height / 2) + 'px';

    if (selected === correct) {
        balloonScore += 10;
        popEffect.textContent = '💥✅';
        playSound('correct');
        document.getElementById('balloon-score').textContent = balloonScore;
        sky.appendChild(popEffect);

        setTimeout(() => {
            balloonIndex++;
            updateBalloon();
        }, 1200);
    } else {
        balloonLives--;
        popEffect.textContent = '💥❌';
        playSound('wrong');
        document.getElementById('balloon-lives').textContent =
            '❤️'.repeat(balloonLives) + '🖤'.repeat(3 - balloonLives);
        sky.appendChild(popEffect);

        if (balloonLives <= 0) {
            setTimeout(() => {
                showResult('balloon', balloonScore, balloonWords.length);
            }, 800);
        }
    }

    setTimeout(() => {
        if (popEffect.parentNode) popEffect.remove();
    }, 800);
}

// ============ RESULT SCREEN ============
function showResult(gameType, score, total) {
    showScreen('screen-result');

    let percentage = 0;
    let title = '';
    let emoji = '';
    let stars = '';
    let detail = '';

    switch (gameType) {
        case 'matching':
            percentage = 100;
            title = `用了 ${matchingTime} 秒完成配對！`;
            detail = `翻了 ${matchingAttempts} 次，配對 ${score} 組`;
            if (matchingAttempts <= score * 2) {
                emoji = '🧠';
                stars = '⭐⭐⭐';
                title = '超級記憶力！' + title;
            } else if (matchingAttempts <= score * 3) {
                emoji = '👍';
                stars = '⭐⭐';
                title = '記憶力不錯！' + title;
            } else {
                emoji = '💪';
                stars = '⭐';
                title = '繼續加油！' + title;
            }
            break;

        case 'spelling':
        case 'quiz':
        case 'balloon':
            const maxScore = total * 10;
            percentage = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;

            if (percentage >= 90) {
                emoji = '🏆';
                title = '太厲害了！你是單字王！';
                stars = '⭐⭐⭐';
            } else if (percentage >= 70) {
                emoji = '🎉';
                title = '表現很棒！';
                stars = '⭐⭐';
            } else if (percentage >= 50) {
                emoji = '👏';
                title = '不錯喔，繼續加油！';
                stars = '⭐';
            } else {
                emoji = '💪';
                title = '再練習一下就更棒了！';
                stars = '☆';
            }

            detail = `得分 ${score} / ${maxScore} 分`;
            break;
    }

    document.getElementById('result-emoji').textContent = emoji;
    document.getElementById('result-title').textContent = title;
    document.getElementById('result-score').textContent = gameType === 'matching' ? matchingTime : score;
    document.querySelector('.result-score-label').textContent = gameType === 'matching' ? '秒' : '分';
    document.getElementById('result-detail').textContent = detail;
    document.getElementById('result-stars').textContent = stars;
    document.getElementById('result-replay-btn').onclick = () => startGame(gameType);

    playSound('win');

    if (percentage >= 50 || gameType === 'matching') {
        fireConfetti();
    }
}

function replayGame() {
    if (currentGame) {
        startGame(currentGame);
    }
}

// ============ CONFETTI EFFECT ============
function fireConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const confetti = [];
    const colors = ['#FF6B6B', '#4ECDC4', '#FFE66D', '#45B7D1', '#A78BFA', '#6BCB77', '#FF9F43', '#F472B6'];

    for (let i = 0; i < 120; i++) {
        confetti.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height - canvas.height,
            w: Math.random() * 10 + 5,
            h: Math.random() * 6 + 3,
            color: colors[Math.floor(Math.random() * colors.length)],
            vx: (Math.random() - 0.5) * 4,
            vy: Math.random() * 4 + 2,
            rotation: Math.random() * 360,
            rotationSpeed: (Math.random() - 0.5) * 10,
            opacity: 1
        });
    }

    let frame = 0;
    const maxFrames = 180;

    function animate() {
        if (frame >= maxFrames) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            return;
        }

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        confetti.forEach(c => {
            c.x += c.vx;
            c.y += c.vy;
            c.vy += 0.05;
            c.rotation += c.rotationSpeed;

            if (frame > maxFrames * 0.7) {
                c.opacity = Math.max(0, 1 - (frame - maxFrames * 0.7) / (maxFrames * 0.3));
            }

            ctx.save();
            ctx.translate(c.x, c.y);
            ctx.rotate(c.rotation * Math.PI / 180);
            ctx.globalAlpha = c.opacity;
            ctx.fillStyle = c.color;
            ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
            ctx.restore();
        });

        frame++;
        requestAnimationFrame(animate);
    }

    animate();
}

// ============ TOAST NOTIFICATION ============
function showToast(message, type = 'info') {
    document.querySelectorAll('.toast').forEach(t => t.remove());

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    requestAnimationFrame(() => {
        toast.classList.add('show');
    });

    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 400);
    }, 2500);
}

// ============ UTILITIES ============
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function escapeAttr(text) {
    return text.replace(/'/g, "\\'").replace(/"/g, '\\"');
}

function shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

// Handle Enter key in word input fields
document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        const enInput = document.getElementById('input-english');
        const zhInput = document.getElementById('input-chinese');

        if (document.activeElement === enInput) {
            zhInput.focus();
        } else if (document.activeElement === zhInput) {
            addWord();
        }
    }
});

// Handle window resize
window.addEventListener('resize', () => {
    const canvas = document.getElementById('confetti-canvas');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});
