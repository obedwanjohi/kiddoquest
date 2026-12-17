function quizEngine(config) {
    return {
        // ---- STATE ----
        questions: config.questions,
        submitUrl: config.submitUrl,
        exitUrl: config.exitUrl,
        initialized: false,
        currentIndex: 0,
        currentQuestion: null,
        selectedIndex: null,
        answered: false,
        wrongIndices: [],
        wrongAttempts: 0,
        score: 0,
        starsEarned: 0,
        totalStars: config.childStars,
        starPulse: false,
        quizComplete: false,
        resultMessage: '',

        // Leo
        leoMessage: '',
        leoCelebrating: false,

        // Hint
        showHint: false,

        // Matching (QT-03)
        matchSelectedSide: null,
        matchSelectedIndex: null,
        matchedPairs: [],
        matchLeftItems: [],
        matchRightItems: [],
        matchWrongPair: null,

        // Sequence (QT-05)
        seqCards: [],      // shuffled cards [{text, correctIndex}]
        seqSlots: [],      // array of indices into seqCards, or null
        seqSelectedCard: null,
        seqAnswered: false,

        // Count Objects
        countObjectsTapped: [], // tracks which objects are marked [false, false, ...]

        // Drag & Sort (QT-04)
        sortChips: [],         // [{text, correctBucket, bucket}]
        sortCategories: [],    // strings e.g. ["Farm", "Wild"]
        sortSelectedChip: null,
        sortSelectedBucket: null,
        sortAnswered: false,

        // Listen & Choose (QT-06)
        isSpeaking: false,
        speechUtterance: null,

        // Memory Match (QT-11)
        memoryCards: [],          // [{text, pairKey, matched, flipped}]
        memoryFlippedIndices: [], // indices of currently face-up (non-matched) cards
        memoryMatchedPairs: 0,
        memoryTotalPairs: 0,
        memoryChecking: false,    // prevent clicks during match-check delay
        memoryAnswered: false,

        // Speak & Repeat (QT-07)
        speakListening: false,    // mic is "recording"
        speakAttempts: 0,         // how many times child tapped mic
        speakCompleted: false,    // question done
        speakStatus: '',          // status message shown to child
        speakDots: [false, false, false], // attempt indicators
        speakTimer: null,         // fallback timer if no speech API
        speakRecognition: null,   // SpeechRecognition instance (real mic)
        speakSupported: false,    // whether browser supports Web Speech API
        speakTargetWord: '',      // the word the child must say
        speakLastHeard: '',       // last transcript received

        // Tracing (QT-12) — practice only, never blocks advancing, but now scored
        // for honest feedback (stars + live %) instead of an always-perfect result.
        tracingStrokes: 0,        // how many strokes the child drew
        tracingStatus: '',        // status message
        tracingCompleted: false,  // question done
        tracingCanvasEl: null,    // canvas DOM reference
        tracingDemoPlaying: false, // animated demo is playing
        tracingHasTarget: false,   // false for image-based tracing (no scorable target)
        tracingTargetMask: null,   // Uint8Array — which canvas pixels belong to the character
        tracingTargetTotal: 0,      // how many pixels are in the target mask
        tracingCoverage: 0,          // 0-100 — % of the character the child has traced over
        tracingAccuracy: 0,           // 0-100 — % of the child's own ink that landed on the character
        tracingScore: 0,               // 0-100 — combined live score, drives the progress ring
        tracingStars: 0,                // 0-3 — stars earned this attempt
        tracingShowResult: false,        // show the result card overlay

        // Spot / Find (QT-13)
        spotFoundIndices: [],     // indices of options tapped correctly so far
        spotWrongIndex: null,      // index of a currently-wrong tap, flashed then cleared
        spotTotalTargets: 0,        // how many correct targets exist in this question
        spotAnswered: false,

        // Spelling (QT-14)
        spellMode: 'tiles',       // 'tiles' (easy tier) or 'keyboard' (medium/hard tier)
        spellWord: '',             // target word, lowercase letters only
        spellTyped: [],             // letters placed so far, in order
        spellTiles: [],              // tiles mode only: [{letter, used}], shuffled letters of the word
        spellPlacedTiles: [],         // tiles mode only: tile index used for each position in spellTyped
        spellKeyboardRows: [],         // keyboard mode only: rows of letter keys
        spellAnswered: false,
        spellRevealed: false,

        // Math Entry (QT-15)
        mathAnswer: '',    // target numeral as a string of digits, e.g. "12"
        mathTyped: [],      // digits typed so far, in order
        mathAnswered: false,
        mathRevealed: false,

        // Celebration
        celebrating: false,
        celebrationData: {},

        // Idle
        showIdleHint: false,
        idleHintText: '',
        lastInteraction: Date.now(),
        idleTimer: null,

        // Tracking
        startTime: Date.now(),
        timeSpent: 0,
        answerLog: [],

        // ---- COMPUTED ----
        get progressPercent() {
            if (this.quizComplete) return 100;
            return (this.currentIndex / this.questions.length) * 100;
        },

        // ---- INIT ----
        init() {
            if (this.questions.length === 0) {
                this.leoMessage = "No questions in this quiz yet!";
                this.initialized = true;
                return;
            }

            this.currentQuestion = this.questions[0];
            this.leoMessage = "Hi! I'm Leo! Let's play! 🦁";
            this.initialized = true;

            // Connect layers
            if (window.KidSoundLayer) window.KidSoundLayer.connect();
            if (window.KidRewardLayer) {
                window.KidRewardLayer.connect();
                window.KidRewardLayer.reset();
            }

            // Subscribe to events
            if (window.KidQuizEvents) {
                const E = window.KidQuizEvents.EVENTS;
                window.KidQuizEvents.on(E.STAR_EARNED, (data) => {
                    this.totalStars = config.childStars + data.total;
                    this.starPulse = true;
                    setTimeout(() => this.starPulse = false, 600);
                });
                window.KidQuizEvents.on(E.CELEBRATION_TRIGGERED, (data) => this.handleCelebration(data));
                window.KidQuizEvents.emit(E.QUIZ_STARTED, { totalQuestions: this.questions.length });
            }

            setTimeout(() => this.startQuestion(), 800);
            this.resetIdleTimer();
        },

        // ---- QUESTION FLOW ----
        startQuestion() {
            this.currentQuestion = this.questions[this.currentIndex];
            this.selectedIndex = null;
            this.answered = false;
            this.wrongIndices = [];
            this.wrongAttempts = 0;
            this.showIdleHint = false;
            this.leoCelebrating = false;
            this.leoMessage = this.getEncouragement();

            // Initialize matching if this is a matching question
            if (this.currentQuestion.type === 'matching') {
                this.initMatching();
            }

            // Initialize Count Objects state
            if (this.currentQuestion.type === 'count-objects' || this.currentQuestion.type === 'count_objects') {
                // CSV importer stores the target as scoring_config.target_count; legacy rows use .count
                const count = this.currentQuestion.scoring_config?.count || this.currentQuestion.scoring_config?.target_count || 5;
                this.countObjectsTapped = Array(count).fill(false);
            }

            // Initialize sequence if this is a sequence question
            if (this.currentQuestion.type === 'drag_sequence') {
                this.initSequence();
            }

            // Initialize sorting if this is a drag_sort question
            if (this.currentQuestion.type === 'drag_sort') {
                this.initSorting();
            }

            // Initialize memory match if this is a memory_match question
            if (this.currentQuestion.type === 'memory_match') {
                this.initMemoryMatch();
            }

            // Initialize speak & repeat if this is a speak_repeat question
            if (this.currentQuestion.type === 'speak_repeat') {
                this.initSpeakRecognition();
            }

            // Reset tracing state if this is a tracing question
            if (this.currentQuestion.type === 'tracing') {
                this.tracingStrokes = 0;
                this.tracingStatus = '✏️ Trace with your finger!';
                this.tracingCompleted = false;
                this.tracingDemoPlaying = false;
                this.initTracingTarget();

                // Redraw the canvas for the new letter/number if it already exists
                if (this.tracingCanvasEl) {
                    this.$nextTick(() => {
                        this.drawTracingGuide(this.tracingCanvasEl.getContext('2d'), 300);
                    });
                }
            }

            // Initialize spelling if this is a spelling question
            if (this.currentQuestion.type === 'spelling') {
                this.initSpelling();
            }

            // Initialize math entry if this is a math_entry question
            if (this.currentQuestion.type === 'math_entry') {
                this.initMathEntry();
            }

            // Initialize spot & find if this is a spot_find question
            if (this.currentQuestion.type === 'spot_find') {
                this.initSpotFind();
            }

            if (window.KidQuizEvents) {
                window.KidQuizEvents.emit(window.KidQuizEvents.EVENTS.QUESTION_STARTED, {
                    index: this.currentIndex,
                    prompt: this.currentQuestion.prompt,
                });
            }

            this.stopAllAudio();

            // 🔊 AUTO-PLAY question audio (narration or prompt_audio_url)
            // For listen_choose / speak_repeat, their own init methods handle audio.
            const skipAutoPlay = ['listen_choose', 'speak_repeat'].includes(this.currentQuestion.type);
            if (!skipAutoPlay) {
                setTimeout(() => this.playQuestionAudio(), 600);
            }

            this.resetIdleTimer();
        },

        stopAllAudio() {
            if ('speechSynthesis' in window) window.speechSynthesis.cancel();
            if (this.currentAudioInstance) {
                try {
                    this.currentAudioInstance.pause();
                    this.currentAudioInstance.currentTime = 0;
                } catch(e) {}
            }
            if (window.KidSoundLayer && window.KidSoundLayer.stopAll) {
                try { window.KidSoundLayer.stopAll(); } catch(e) {}
            }
        },

        // 🔊 Play question narration / prompt audio
        playQuestionAudio() {
            this.stopAllAudio();
            
            if (this.currentQuestion.audio) {
                this.currentAudioInstance = new Audio(this.currentQuestion.audio);
                this.currentAudioInstance.play().catch(e => console.log('Question audio playback deferred:', e));
            } else if (this.currentQuestion.narration_text) {
                this.speakText(this.currentQuestion.narration_text);
            } else if (this.currentQuestion.prompt) {
                this.speakText(this.currentQuestion.prompt);
            }
        },

        // 🔊 Play an option's audio (tap-to-play)
        // Called when a kid taps an answer card that has audio attached.
        // Returns true if audio was played (so the caller can decide whether
        // to also select the option or wait for the audio to finish).
        playOptionAudio(option) {
            if (!option.audio) return false;
            if ('speechSynthesis' in window) window.speechSynthesis.cancel();
            const audio = new Audio(option.audio);
            audio.play().catch(e => console.log('Option audio playback deferred:', e));
            return true;
        },

        getEncouragement() {
            const msgs = ["You can do it! 🌟", "Take your time! 😊", "I believe in you! 💪", "Let's go! 🚀"];
            return msgs[Math.floor(Math.random() * msgs.length)];
        },

        // ---- ANSWER SELECTION ----
        selectOption(index) {
            this.resetIdleTimer();
            if (this.answered) return;
            if (this.wrongIndices.includes(index)) return;

            const option = this.currentQuestion.options[index];

            // 🔊 Only play option audio for listen_choose type to prevent overlapping correct/wrong sound effects
            if (option.audio && this.currentQuestion.type === 'listen_choose') {
                this.playOptionAudio(option);
            }

            if (window.KidQuizEvents) {
                window.KidQuizEvents.emit(window.KidQuizEvents.EVENTS.ANSWER_SELECTED, {
                    index, correct: option.is_correct,
                });
            }

            if (option.is_correct) {
                this.handleCorrect(index);
            } else {
                this.handleWrong(index);
            }
        },

        selectFlashcard(correct) {
            this.resetIdleTimer();
            if (this.answered) return;

            this.selectedIndex = correct ? 1 : 0;
            this.answered = true;
            this.leoCelebrating = correct;
            this.leoMessage = correct ? "Great job! ⭐" : "That's okay! Keep practicing! 💪";

            if (correct) {
                this.score++;
                if (window.KidQuizEvents) {
                    window.KidQuizEvents.emit(window.KidQuizEvents.EVENTS.ANSWER_CORRECT, {
                        index: 1, firstTry: true,
                    });
                }
            }

            this.answerLog.push({
                question_id: this.currentQuestion.id,
                selected: correct ? 'yes' : 'no',
                correct: correct,
            });

            setTimeout(() => { this.leoCelebrating = false; }, 500);

            // ✨ AUTO-ADVANCE flashcard after 1.8s
            setTimeout(() => { this.nextQuestion(); }, 1800);
        },

        handleCorrect(index) {
            this.selectedIndex = index;
            this.answered = true;
            this.leoCelebrating = true;
            this.leoMessage = this.wrongAttempts === 0 ? "Perfect! You're a star! ⭐" : "You got it! Well done! 🎉";

            this.score++;

            if (window.KidQuizEvents) {
                window.KidQuizEvents.emit(window.KidQuizEvents.EVENTS.ANSWER_CORRECT, {
                    index, firstTry: this.wrongAttempts === 0,
                });
            }

            this.answerLog.push({
                question_id: this.currentQuestion.id,
                option_id: this.currentQuestion.options[index].id,
                correct: true,
                attempts: this.wrongAttempts + 1,
            });

            this.spawnConfetti(15);
            setTimeout(() => { this.leoCelebrating = false; }, 500);

            // ✨ AUTO-ADVANCE: After showing the correct answer for 1.8s, go to next question
            setTimeout(() => { this.nextQuestion(); }, 1800);
        },

        handleWrong(index) {
            this.wrongAttempts++;
            this.wrongIndices.push(index);
            this.showHint = true;
            this.leoMessage = this.getEncouragementMsg();

            if (window.KidQuizEvents) {
                window.KidQuizEvents.emit(window.KidQuizEvents.EVENTS.ANSWER_INCORRECT, {
                    index, attempts: this.wrongAttempts,
                });
            }

            if (this.wrongAttempts >= 3) {
                setTimeout(() => this.revealAnswer(), 800);
            }
        },

        getEncouragementMsg() {
            const msgs = ["Almost! Try again! 💪", "Good try! You can do it! 🌟", "Look carefully — you've got this! 👀"];
            return msgs[Math.min(this.wrongAttempts - 1, 2)];
        },

        revealAnswer() {
            this.answered = true;
            const correctIdx = this.currentQuestion.options.findIndex(o => o.is_correct);
            this.selectedIndex = correctIdx;
            this.leoMessage = "Here's the answer! Let's keep going! 💪";

            if (window.KidQuizEvents) {
                window.KidQuizEvents.emit(window.KidQuizEvents.EVENTS.ANSWER_REVEALED, {
                    correctIndex: correctIdx,
                });
            }

            this.answerLog.push({
                question_id: this.currentQuestion.id,
                option_id: this.currentQuestion.options[correctIdx].id,
                correct: false,
                revealed: true,
                attempts: this.wrongAttempts,
            });

            // ✨ AUTO-ADVANCE after reveal — give 3s to study the answer
            setTimeout(() => { this.nextQuestion(); }, 3000);
        },

        getCardClass(index, isCorrect) {
            if (this.answered && this.selectedIndex === index && isCorrect) return 'correct locked';
            if (this.wrongIndices.includes(index)) return 'incorrect locked';
            if (this.wrongAttempts >= 3 && isCorrect && !this.answered) return 'reveal locked';
            if (this.answered || this.wrongAttempts >= 3) return 'locked';
            if (this.selectedIndex === index) return 'selected';
            return '';
        },

        // ---- PATTERN HELPER (QT-10) ----
        getCorrectAnswerText() {
            const correct = this.currentQuestion.options.find(o => o.is_correct);
            return correct ? (correct.text || '') : '?';
        },
        getCorrectAnswerImage() {
            const correct = this.currentQuestion.options.find(o => o.is_correct);
            return correct ? correct.image : null;
        },

        // ---- LISTEN & CHOOSE — AUDIO PLAYBACK (QT-06) ----
        // Uses Web Speech API (browser built-in text-to-speech)
        // No audio files needed! Teacher just types the word in metadata.audio_text
        playAudio() {
            this.resetIdleTimer();
            if (this.isSpeaking) {
                // If already playing, stop and restart
                if ('speechSynthesis' in window) window.speechSynthesis.cancel();
            }

            const text = this.currentQuestion.metadata?.audio_text || 'Listen carefully!';
            // Prefer question-level audio (narration/prompt_audio_url), then metadata audio_url
            const audioUrl = this.currentQuestion.audio || this.currentQuestion.metadata?.audio_url || null;

            // If we have an actual audio file, use HTML5 audio
            if (audioUrl) {
                const audio = new Audio(audioUrl);
                this.isSpeaking = true;
                audio.onended = () => { this.isSpeaking = false; };
                audio.onerror = () => {
                    this.isSpeaking = false;
                    // Fallback to speech synthesis
                    this.speakText(text);
                };
                audio.play();
                return;
            }

            // Otherwise use Web Speech API (text-to-speech)
            this.speakText(text);
        },

        speakText(text) {
            if (!('speechSynthesis' in window)) {
                // Browser doesn't support speech — just show the text as a hint
                this.leoMessage = '🔊 ' + text;
                return;
            }

            window.speechSynthesis.cancel(); // clear any pending speech
            const utterance = new SpeechSynthesisUtterance(text);
            
            const isMale = (config.voiceProfile === 'male' || config.voiceProfile === 'david');
            utterance.rate = 0.8;   // slower for kids
            utterance.pitch = isMale ? 0.9 : 1.3;  // lower pitch for male
            utterance.volume = 1.0;

            // Try to pick a friendly English voice matching the profile
            const voices = window.speechSynthesis.getVoices();
            let preferredVoice;
            if (isMale) {
                preferredVoice = voices.find(v => v.lang.startsWith('en') && /male|david|daniel|google uk english male/i.test(v.name));
            } else {
                preferredVoice = voices.find(v => v.lang.startsWith('en') && /female|samantha|zira|google uk english female/i.test(v.name));
            }
            if (!preferredVoice) {
                preferredVoice = voices.find(v => /^en/i.test(v.lang));
            }
            if (preferredVoice) utterance.voice = preferredVoice;

            utterance.onstart = () => { this.isSpeaking = true; };
            utterance.onend = () => { this.isSpeaking = false; };
            utterance.onerror = () => { this.isSpeaking = false; };

            this.speechUtterance = utterance;
            window.speechSynthesis.speak(utterance);
        },

        // ---- NAVIGATION ----
        nextQuestion() {
            if (window.KidQuizEvents) {
                window.KidQuizEvents.emit(window.KidQuizEvents.EVENTS.QUESTION_COMPLETED, {
                    index: this.currentIndex, attempts: this.wrongAttempts,
                });
            }

            this.currentIndex++;
            if (this.currentIndex >= this.questions.length) {
                this.finishQuiz();
            } else {
                this.startQuestion();
            }
            window.scrollTo({ top: 0, behavior: 'smooth' });
        },

        finishQuiz() {
            console.log('%c 🎉 [QUIZ-ENGINE] Quiz Finished! Preparing submission...', 'background: #3b82f6; color: white; font-size: 14px; font-weight: bold; padding: 4px 8px; border-radius: 4px;');
            this.quizComplete = true;
            this.timeSpent = Math.round((Date.now() - this.startTime) / 1000);
            this.calculateStars();
            this.setResultMessage();

            if (window.KidRewardLayer) window.KidRewardLayer.completeQuiz();
            if (window.KidQuizEvents) {
                window.KidQuizEvents.emit(window.KidQuizEvents.EVENTS.QUIZ_COMPLETED, {
                    score: this.score, total: this.questions.length, stars: this.starsEarned,
                });
            }

            this.spawnConfetti(40);
            window.scrollTo({ top: 0, behavior: 'smooth' });

            // Automatically submit form to backend to persist score, stars, and coins in PostgreSQL
            setTimeout(() => {
                this.submitQuiz();
            }, 1200);
        },

        calculateStars() {
            const pct = (this.score / this.questions.length) * 100;
            if (pct >= 90) this.starsEarned = 3;
            else if (pct >= 60) this.starsEarned = 2;
            else if (pct >= 30) this.starsEarned = 1;
            else this.starsEarned = 0;
        },

        setResultMessage() {
            const pct = (this.score / this.questions.length) * 100;
            if (pct === 100) this.resultMessage = "🌟 Perfect Score! You're a superstar!";
            else if (pct >= 80) this.resultMessage = '🎉 Amazing! Almost perfect!';
            else if (pct >= 60) this.resultMessage = '👍 Great job! Keep practicing!';
            else if (pct >= 40) this.resultMessage = "💪 Good try! You're learning!";
            else this.resultMessage = '🌱 Every expert was once a beginner!';
        },

        // ---- CELEBRATION ----
        handleCelebration(data) {
            const levels = {
                mini: { emoji: '🎉', title: 'Yes!', subtitle: 'Great job!' },
                small: { emoji: '🌟', title: 'Awesome!', subtitle: 'Keep it up!' },
                medium: { emoji: '🏆', title: 'Amazing!', subtitle: `You earned ${this.starsEarned} stars!` },
            };
            this.celebrationData = levels[data.level] || levels.mini;
            this.celebrating = true;
            if (data.level !== 'medium') {
                setTimeout(() => this.dismissCelebration(), 1800);
            }
        },

        dismissCelebration() { this.celebrating = false; },

        // ---- IDLE ----
        resetIdleTimer() {
            this.lastInteraction = Date.now();
            this.showIdleHint = false;
            clearTimeout(this.idleTimer);
            this.idleTimer = setTimeout(() => this.checkIdle(), 5000);
        },

        checkIdle() {
            if (this.answered || this.quizComplete) return;
            const elapsed = (Date.now() - this.lastInteraction) / 1000;
            if (elapsed > 15 && elapsed < 30) {
                this.idleHintText = "Tap an answer! 👆";
                this.showIdleHint = true;
            } else if (elapsed >= 30) {
                this.idleHintText = "Need help? Tap any picture! 💛";
                this.showIdleHint = true;
            }
            this.idleTimer = setTimeout(() => this.checkIdle(), 5000);
        },

        // ---- MATCHING LOGIC (QT-03) ----
        initMatching() {
            this.matchSelectedSide = null;
            this.matchSelectedIndex = null;
            this.matchedPairs = [];
            this.matchWrongPair = null;

            // Paired-rows convention: one option per SIDE (content_type 'left'/'right'), joined by
            // a shared match_key (e.g. "pair_1"). Each side keeps its own image/text — this is the
            // only convention that supports a real image on the right column too.
            const leftOpts = this.currentQuestion.options.filter(o => o.content_type === 'left');
            const rightOpts = this.currentQuestion.options.filter(o => o.content_type === 'right');

            if (leftOpts.length > 0 && leftOpts.length === rightOpts.length) {
                this.matchLeftItems = leftOpts.map((o, i) => ({
                    text: o.text,
                    image: o.image,
                    matchKey: (o.match_key || '').toString().trim().toLowerCase(),
                    originalIndex: i,
                }));

                const rightMapped = rightOpts.map((o, i) => ({
                    text: o.text,
                    image: o.image,
                    matchKey: (o.match_key || '').toString().trim().toLowerCase(),
                    originalIndex: i,
                }));

                this.matchRightItems = this.shuffleArray([...rightMapped]);
                return;
            }

            // Single-row-per-pair convention: match_key = "<left label> <right label>" as one
            // string (e.g. "🐶 Puppy") — right side is always text-derived, never an image.
            const hasMatchKeys = this.currentQuestion.options.some(o => o.match_key || o.matchKey);

            if (hasMatchKeys) {
                this.matchLeftItems = this.currentQuestion.options.map((o, i) => ({
                    text: o.text,
                    image: o.image,
                    matchKey: (o.match_key || o.matchKey || o.text).toString().trim().toLowerCase(),
                    originalIndex: i,
                }));

                // match_key convention is "<left> <right>" (e.g. "🐶 Puppy") —
                // show only the right-side label so the left emoji isn't a giveaway
                const rightMapped = this.currentQuestion.options.map((o, i) => {
                    const matchKey = (o.match_key || o.matchKey || o.text).toString().trim();
                    const leftText = (o.text || '').toString().trim();
                    const label = (leftText && matchKey.toLowerCase().startsWith(leftText.toLowerCase() + ' '))
                        ? matchKey.slice(leftText.length + 1).trim()
                        : matchKey;

                    return {
                        text: label,
                        image: null,
                        matchKey: matchKey.toLowerCase(),
                        originalIndex: i,
                    };
                });

                this.matchRightItems = this.shuffleArray([...rightMapped]);
            } else {
                let leftOpts = this.currentQuestion.options.filter(o => o.is_correct === false);
                let rightOpts = this.currentQuestion.options.filter(o => o.is_correct === true);

                if (leftOpts.length === 0 || rightOpts.length === 0) {
                    const half = Math.ceil(this.currentQuestion.options.length / 2);
                    leftOpts = this.currentQuestion.options.slice(0, half);
                    rightOpts = this.currentQuestion.options.slice(half);
                }

                this.matchLeftItems = leftOpts.map((o, i) => ({
                    text: o.text,
                    image: o.image,
                    matchKey: (o.match_key || o.matchKey || o.text).toString().trim().toLowerCase(),
                    originalIndex: i,
                }));

                const rightMapped = rightOpts.map((o, i) => ({
                    text: o.text,
                    image: o.image,
                    matchKey: (o.match_key || o.matchKey || o.text).toString().trim().toLowerCase(),
                    originalIndex: i,
                }));

                this.matchRightItems = this.shuffleArray([...rightMapped]);
            }
        },

        shuffleArray(arr) {
            for (let i = arr.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [arr[i], arr[j]] = [arr[j], arr[i]];
            }
            return arr;
        },

        selectMatch(side, index) {
            this.resetIdleTimer();
            if (this.answered) return;

            if (side === 'left' && this.matchedPairs.some(p => p.leftIndex === index)) return;
            if (side === 'right' && this.matchedPairs.some(p => p.rightIndex === index)) return;

            if (this.matchSelectedSide === null) {
                this.matchSelectedSide = side;
                this.matchSelectedIndex = index;
                this.playClickSound();
                return;
            }

            if (this.matchSelectedSide === side) {
                this.matchSelectedIndex = index;
                this.playClickSound();
                return;
            }

            const leftIdx = side === 'left' ? index : this.matchSelectedIndex;
            const rightIdx = side === 'right' ? index : this.matchSelectedIndex;

            const leftItem = this.matchLeftItems[leftIdx];
            const rightItem = this.matchRightItems[rightIdx];

            const isCorrect = leftItem.matchKey === rightItem.matchKey;

            if (isCorrect) {
                // Correct match!
                this.matchedPairs.push({
                    leftIndex: leftIdx,
                    rightIndex: rightIdx,
                    matchKey: leftItem.matchKey,
                });

                if (window.KidQuizEvents) {
                    window.KidQuizEvents.emit(window.KidQuizEvents.EVENTS.ANSWER_CORRECT, {
                        index: leftIdx, firstTry: true,
                    });
                }

                this.spawnConfetti(8);
                this.leoCelebrating = true;
                this.leoMessage = "Perfect match! 🎉";
                setTimeout(() => { this.leoCelebrating = false; }, 400);

                this.matchSelectedSide = null;
                this.matchSelectedIndex = null;

                // Check if all matched
                if (this.matchedPairs.length === this.matchLeftItems.length) {
                    this.completeMatching();
                }
            } else {
                // Wrong match — flash red, then clear selection
                this.matchWrongPair = { leftIndex: leftIdx, rightIndex: rightIdx };
                this.leoMessage = "Oops! Try again! 💪";
                this.showHint = true;

                if (window.KidQuizEvents) {
                    window.KidQuizEvents.emit(window.KidQuizEvents.EVENTS.ANSWER_INCORRECT, {
                        index: leftIdx, attempts: 1,
                    });
                }

                setTimeout(() => {
                    this.matchWrongPair = null;
                    this.matchSelectedSide = null;
                    this.matchSelectedIndex = null;
                }, 600);
            }
        },

        completeMatching() {
            this.answered = true;
            this.score++;
            this.leoCelebrating = true;
            this.leoMessage = "You matched them all! Amazing! ⭐";

            this.answerLog.push({
                question_id: this.currentQuestion.id,
                all_matched: true,
                pairs: this.matchedPairs.length,
                correct: true,
            });

            if (window.KidQuizEvents) {
                window.KidQuizEvents.emit(window.KidQuizEvents.EVENTS.ANSWER_CORRECT, {
                    index: -1, firstTry: true, allMatched: true,
                });
            }

            this.spawnConfetti(20);
            setTimeout(() => { this.leoCelebrating = false; }, 600);

            // ✨ AUTO-ADVANCE matching after 2s
            setTimeout(() => { this.nextQuestion(); }, 2000);
        },

        getMatchItemClass(side, index) {
            const isMatched = side === 'left'
                ? this.matchedPairs.some(p => p.leftIndex === index)
                : this.matchedPairs.some(p => p.rightIndex === index);

            if (isMatched) return 'matched';

            if (this.matchWrongPair) {
                if (side === 'left' && this.matchWrongPair.leftIndex === index) return 'wrong';
                if (side === 'right' && this.matchWrongPair.rightIndex === index) return 'wrong';
            }

            if (this.matchSelectedSide === side && this.matchSelectedIndex === index) {
                return 'selected';
            }

            return '';
        },

        // ---- SEQUENCE LOGIC (QT-05) ----
        initSequence() {
            this.seqAnswered = false;
            this.seqSelectedCard = null;
            // Build cards from options. The "correct order" is the order of options
            // as stored in the database (option order = correct sequence position).
            const opts = this.currentQuestion.options.map((o, i) => ({
                text: o.text, image: o.image, correctIndex: i,
            }));
            // Shuffle for display in the tray
            this.seqCards = this.shuffleArray([...opts]);
            // Build empty slots (one per card)
            this.seqSlots = opts.map(() => null);
        },

        selectSeqCard(cardIndex) {
            this.resetIdleTimer();
            if (this.seqAnswered) return;

            // If this card is already placed, remove it from its slot first
            const placedIn = this.seqSlots.indexOf(cardIndex);
            if (placedIn !== -1) {
                this.seqSlots[placedIn] = null;
            }

            // Toggle selection
            this.seqSelectedCard = (this.seqSelectedCard === cardIndex) ? null : cardIndex;
        },

        selectSeqSlot(slotIndex) {
            this.resetIdleTimer();
            if (this.seqAnswered) return;

            // If no card selected and slot is filled, remove the card back to tray
            if (this.seqSelectedCard === null) {
                if (this.seqSlots[slotIndex] !== null) {
                    this.seqSlots[slotIndex] = null;
                }
                return;
            }

            // If target slot already has a card, remove it back to tray first
            if (this.seqSlots[slotIndex] !== null) {
                this.seqSlots[slotIndex] = null;
            }

            // Place selected card into this slot
            this.seqSlots[slotIndex] = this.seqSelectedCard;
            this.seqSelectedCard = null;
        },

        getSeqCardClass(cardIndex) {
            if (this.seqAnswered) return 'used';
            if (this.seqSlots.includes(cardIndex)) return 'used';
            if (this.seqSelectedCard === cardIndex) return 'dragging';
            return '';
        },

        getSeqSlotClass(slotIndex) {
            const filled = this.seqSlots[slotIndex] !== null;
            if (this.seqAnswered) {
                const cardIdx = this.seqSlots[slotIndex];
                if (cardIdx === null) return '';
                const card = this.seqCards[cardIdx];
                return card.correctIndex === slotIndex ? 'correct filled' : 'incorrect filled';
            }
            return filled ? 'filled' : '';
        },

        checkSequence() {
            this.resetIdleTimer();
            if (this.seqAnswered) return;
            if (this.seqSlots.includes(null)) return;

            this.seqAnswered = true;
            this.answered = true;

            let allCorrect = true;
            for (let i = 0; i < this.seqSlots.length; i++) {
                const card = this.seqCards[this.seqSlots[i]];
                if (card.correctIndex !== i) {
                    allCorrect = false;
                    break;
                }
            }

            if (allCorrect) {
                this.score++;
                this.leoCelebrating = true;
                this.leoMessage = "Perfect order! You're amazing! ⭐";

                if (window.KidQuizEvents) {
                    window.KidQuizEvents.emit(window.KidQuizEvents.EVENTS.ANSWER_CORRECT, {
                        index: -1, firstTry: true,
                    });
                }

                this.spawnConfetti(20);
            } else {
                this.leoMessage = "Almost! Check the order and try again next time! 💪";

                if (window.KidQuizEvents) {
                    window.KidQuizEvents.emit(window.KidQuizEvents.EVENTS.ANSWER_INCORRECT, {
                        index: -1, attempts: 1,
                    });
                }
            }

            this.answerLog.push({
                question_id: this.currentQuestion.id,
                slots: [...this.seqSlots],
                correct: allCorrect,
                type: 'drag_sequence',
            });

            setTimeout(() => { this.leoCelebrating = false; }, 600);

            // ✨ AUTO-ADVANCE after 2.5s (so kid sees the green/red feedback)
            setTimeout(() => { this.nextQuestion(); }, 2500);
        },

        // ---- DRAG & SORT LOGIC (QT-04) ----
        // Tap-to-sort pattern: child taps an item, then taps a category bucket.
        // No drag-and-drop needed — works perfectly on touchscreens!
        initSorting() {
            this.sortAnswered = false;
            this.sortSelectedChip = null;
            this.sortSelectedBucket = null;

            // Use metadata buckets if available, else derive from options' match_key
            if (this.currentQuestion.metadata && this.currentQuestion.metadata.buckets && this.currentQuestion.metadata.buckets.length > 0) {
                this.sortCategories = this.currentQuestion.metadata.buckets.map(b => b.name);
            } else {
                const buckets = [...new Set(this.currentQuestion.options.map(o => o.match_key))];
                this.sortCategories = buckets.filter(b => b); // filter out nulls/empty
            }

            // Build chips from options. Each option has:
            //   - text (e.g., "🐷 Pig")
            //   - match_key = the correct category (e.g., "🚜 Farm")
            //   - metadata.categories = array of category labels
            this.sortChips = this.currentQuestion.options.map((o) => ({
                text: o.text,
                image: o.image,
                correctBucket: o.match_key,   // e.g., "🚜 Farm"
                bucket: null,                  // null = in tray (unsorted)
            }));

            // Shuffle the chips so they appear in random order in the tray
            this.sortChips = this.shuffleArray(this.sortChips);
        },

        selectSortChip(chipIndex) {
            this.resetIdleTimer();
            if (this.sortAnswered) return;
            // If chip is in a bucket, tapping it returns it to the tray
            if (this.sortChips[chipIndex].bucket !== null) {
                this.sortChips[chipIndex].bucket = null;
                return;
            }
            // Toggle selection
            this.sortSelectedChip = (this.sortSelectedChip === chipIndex) ? null : chipIndex;
        },

                selectSortBucket(bucketIndex) {
            this.resetIdleTimer();
            if (this.sortAnswered) return;

            // If no chip was explicitly selected, pick the active unsorted target chip!
            if (this.sortSelectedChip === null) {
                const activeIndex = this.sortChips.findIndex(c => c.bucket === null);
                if (activeIndex !== -1) {
                    this.sortSelectedChip = activeIndex;
                } else {
                    return;
                }
            }

            const categoryName = this.sortCategories[bucketIndex];

            // Place the selected chip into this bucket
            this.sortChips[this.sortSelectedChip].bucket = categoryName;
            this.sortSelectedChip = null;

            // Auto-submit when all chips are sorted
            if (!this.sortChips.some(c => c.bucket === null)) {
                setTimeout(() => { this.checkSorting(); }, 200);
            }
        },

        getSortChipClass(chipIndex) {
            if (this.sortSelectedChip === chipIndex) return 'selected';
            return '';
        },

        getSortBucketClass(bucketIndex) {
            const categoryName = this.sortCategories[bucketIndex];

            if (this.sortAnswered) {
                // Check if all chips in this bucket are correct
                const chipsInBucket = this.sortChips.filter(c => c.bucket === categoryName);
                const allCorrect = chipsInBucket.every(c => c.correctBucket === categoryName);
                return allCorrect ? 'correct' : 'incorrect';
            }

            // Highlight the bucket when a chip is selected (invites the child to tap)
            if (this.sortSelectedChip !== null) return 'highlight';
            return '';
        },

        getSortChipInBucketClass(chipIndex) {
            if (!this.sortAnswered) return '';
            const chip = this.sortChips[chipIndex];
            return chip.correctBucket === chip.bucket ? 'correct' : 'incorrect';
        },

        checkSorting() {
            this.resetIdleTimer();
            if (this.sortAnswered) return;
            if (this.sortChips.some(c => c.bucket === null)) return;

            this.sortAnswered = true;
            this.answered = true;

            let allCorrect = true;
            for (const chip of this.sortChips) {
                if (chip.correctBucket !== chip.bucket) {
                    allCorrect = false;
                    break;
                }
            }

            if (allCorrect) {
                this.score++;
                this.leoCelebrating = true;
                this.leoMessage = "Perfect sorting! You're a star! ⭐";

                if (window.KidQuizEvents) {
                    window.KidQuizEvents.emit(window.KidQuizEvents.EVENTS.ANSWER_CORRECT, {
                        index: -1, firstTry: true,
                    });
                }

                this.spawnConfetti(20);
            } else {
                this.leoMessage = "Almost! Check the boxes and try again next time! 💪";

                if (window.KidQuizEvents) {
                    window.KidQuizEvents.emit(window.KidQuizEvents.EVENTS.ANSWER_INCORRECT, {
                        index: -1, attempts: 1,
                    });
                }
            }

            this.answerLog.push({
                question_id: this.currentQuestion.id,
                chips: [...this.sortChips],
                correct: allCorrect,
                type: 'drag_sort',
            });

            setTimeout(() => { this.leoCelebrating = false; }, 600);

            // ✨ AUTO-ADVANCE after 2.5s (so kid sees the green/red feedback)
            setTimeout(() => { this.nextQuestion(); }, 2500);
        },

        // ---- SPELLING LOGIC (QT-14) ----
        // Easy tier: child taps letter tiles (only the word's own letters, shuffled)
        // into slots in order. Medium/Hard tier: child types on a full virtual keyboard.
        // Both modes build the same `spellTyped` array. A wrong attempt reveals the
        // correct spelling immediately (no retries), mirroring revealAnswer() above.
        initSpelling() {
            this.spellAnswered = false;
            this.spellRevealed = false;
            this.spellTyped = [];
            this.spellPlacedTiles = [];

            const scoring = this.currentQuestion.scoring_config || {};
            this.spellWord = (scoring.word || this.currentQuestion.prompt || '').toLowerCase().replace(/[^a-z]/g, '');
            this.spellMode = scoring.input_mode === 'keyboard' ? 'keyboard' : 'tiles';

            if (this.spellMode === 'tiles') {
                const letters = this.spellWord.split('');
                this.spellTiles = this.shuffleArray(letters.map((letter) => ({ letter, used: false })));
            } else {
                this.spellKeyboardRows = [
                    ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
                    ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
                    ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
                ];
            }
        },

        // Tiles mode: tap an unused tile to append its letter to the word being built.
        tapSpellTile(tileIndex) {
            this.resetIdleTimer();
            if (this.spellAnswered) return;
            if (this.spellTiles[tileIndex].used) return;
            if (this.spellTyped.length >= this.spellWord.length) return;

            this.spellTiles[tileIndex].used = true;
            this.spellPlacedTiles.push(tileIndex);
            this.spellTyped.push(this.spellTiles[tileIndex].letter);

            if (this.spellTyped.length === this.spellWord.length) {
                setTimeout(() => this.checkSpelling(), 300);
            }
        },

        // Keyboard mode: tap a key to type a letter; keys can be reused like a real keyboard.
        tapSpellKey(letter) {
            this.resetIdleTimer();
            if (this.spellAnswered) return;
            if (this.spellTyped.length >= this.spellWord.length) return;

            this.spellTyped.push(letter);

            if (this.spellTyped.length === this.spellWord.length) {
                setTimeout(() => this.checkSpelling(), 300);
            }
        },

        // Shared backspace: undoes the last placed letter in either mode.
        backspaceSpell() {
            this.resetIdleTimer();
            if (this.spellAnswered) return;
            if (this.spellTyped.length === 0) return;

            this.spellTyped.pop();

            if (this.spellMode === 'tiles') {
                const tileIndex = this.spellPlacedTiles.pop();
                this.spellTiles[tileIndex].used = false;
            }
        },

        getSpellTileClass(tileIndex) {
            return this.spellTiles[tileIndex].used ? 'used' : '';
        },

        getSpellSlotClass(slotIndex) {
            if (this.spellRevealed) return 'revealed filled';
            return this.spellTyped[slotIndex] !== undefined ? 'filled' : '';
        },

        checkSpelling() {
            this.resetIdleTimer();
            if (this.spellAnswered) return;
            if (this.spellTyped.length !== this.spellWord.length) return;

            this.spellAnswered = true;
            this.answered = true;

            const isCorrect = this.spellTyped.join('') === this.spellWord;

            this.answerLog.push({
                question_id: this.currentQuestion.id,
                typed: this.spellTyped.join(''),
                correct: isCorrect,
                revealed: !isCorrect,
                type: 'spelling',
            });

            if (isCorrect) {
                this.score++;
                this.leoCelebrating = true;
                this.leoMessage = "Perfect spelling! You're a star! ⭐";

                if (window.KidQuizEvents) {
                    window.KidQuizEvents.emit(window.KidQuizEvents.EVENTS.ANSWER_CORRECT, {
                        index: -1, firstTry: true,
                    });
                }

                this.spawnConfetti(20);
                setTimeout(() => { this.leoCelebrating = false; }, 600);

                // ✨ AUTO-ADVANCE after 1.8s
                setTimeout(() => { this.nextQuestion(); }, 1800);
            } else {
                this.leoMessage = "Not quite — here's the right spelling! 💪";

                if (window.KidQuizEvents) {
                    window.KidQuizEvents.emit(window.KidQuizEvents.EVENTS.ANSWER_INCORRECT, {
                        index: -1, attempts: 1,
                    });
                }

                // No retries for Spelling — reveal the correct word right away.
                setTimeout(() => this.revealSpelling(), 600);
            }
        },

        revealSpelling() {
            this.spellRevealed = true;
            this.spellTyped = this.spellWord.split('');

            if (window.KidQuizEvents) {
                window.KidQuizEvents.emit(window.KidQuizEvents.EVENTS.ANSWER_REVEALED, {
                    word: this.spellWord,
                });
            }

            // ✨ AUTO-ADVANCE after reveal — give 3s to study the correct spelling
            setTimeout(() => { this.nextQuestion(); }, 3000);
        },

        // ---- MATH ENTRY LOGIC (QT-15) ----
        // Simpler than Spelling: a number keypad only has 10 digits + backspace,
        // so unlike the full alphabet there's no need for a separate easy-tier
        // tiles mode — one keypad works for every tier. Same shared pattern
        // otherwise: known answer length shown as empty slots, auto-check once
        // filled, wrong answers reveal the correct number immediately.
        initMathEntry() {
            this.mathAnswered = false;
            this.mathRevealed = false;
            this.mathTyped = [];

            const scoring = this.currentQuestion.scoring_config || {};
            const digits = String(scoring.answer ?? '0').replace(/[^0-9]/g, '');
            this.mathAnswer = digits !== '' ? digits : '0';
        },

        tapMathKey(digit) {
            this.resetIdleTimer();
            if (this.mathAnswered) return;
            if (this.mathTyped.length >= this.mathAnswer.length) return;

            this.mathTyped.push(digit);

            if (this.mathTyped.length === this.mathAnswer.length) {
                setTimeout(() => this.checkMathEntry(), 300);
            }
        },

        backspaceMathEntry() {
            this.resetIdleTimer();
            if (this.mathAnswered) return;
            if (this.mathTyped.length === 0) return;
            this.mathTyped.pop();
        },

        getMathSlotClass(slotIndex) {
            if (this.mathRevealed) return 'revealed filled';
            return this.mathTyped[slotIndex] !== undefined ? 'filled' : '';
        },

        checkMathEntry() {
            this.resetIdleTimer();
            if (this.mathAnswered) return;
            if (this.mathTyped.length !== this.mathAnswer.length) return;

            this.mathAnswered = true;
            this.answered = true;

            const isCorrect = this.mathTyped.join('') === this.mathAnswer;

            this.answerLog.push({
                question_id: this.currentQuestion.id,
                typed: this.mathTyped.join(''),
                correct: isCorrect,
                revealed: !isCorrect,
                type: 'math_entry',
            });

            if (isCorrect) {
                this.score++;
                this.leoCelebrating = true;
                this.leoMessage = "Perfect math! You're a star! ⭐";

                if (window.KidQuizEvents) {
                    window.KidQuizEvents.emit(window.KidQuizEvents.EVENTS.ANSWER_CORRECT, {
                        index: -1, firstTry: true,
                    });
                }

                this.spawnConfetti(20);
                setTimeout(() => { this.leoCelebrating = false; }, 600);

                // ✨ AUTO-ADVANCE after 1.8s
                setTimeout(() => { this.nextQuestion(); }, 1800);
            } else {
                this.leoMessage = "Not quite — here's the right answer! 💪";

                if (window.KidQuizEvents) {
                    window.KidQuizEvents.emit(window.KidQuizEvents.EVENTS.ANSWER_INCORRECT, {
                        index: -1, attempts: 1,
                    });
                }

                // No retries — reveal the correct answer right away.
                setTimeout(() => this.revealMathEntry(), 600);
            }
        },

        revealMathEntry() {
            this.mathRevealed = true;
            this.mathTyped = this.mathAnswer.split('');

            if (window.KidQuizEvents) {
                window.KidQuizEvents.emit(window.KidQuizEvents.EVENTS.ANSWER_REVEALED, {
                    answer: this.mathAnswer,
                });
            }

            // ✨ AUTO-ADVANCE after reveal — give 3s to study the correct answer
            setTimeout(() => { this.nextQuestion(); }, 3000);
        },

        // ---- MEMORY MATCH LOGIC (QT-11) ----
        // Classic concentration game: each option becomes 2 identical face-down
        // cards; the child flips two at a time looking for pairs.
        initMemoryMatch() {
            this.memoryAnswered = false;
            this.memoryChecking = false;
            this.memoryFlippedIndices = [];
            this.memoryMatchedPairs = 0;

            const items = this.currentQuestion.options.map((o, i) => ({
                text: o.text, image: o.image, pairKey: i,
            }));
            this.memoryTotalPairs = items.length;

            const cards = [];
            items.forEach((item) => {
                cards.push({ ...item, matched: false, flipped: false });
                cards.push({ ...item, matched: false, flipped: false });
            });
            this.memoryCards = this.shuffleArray(cards);
        },

        flipMemoryCard(cardIndex) {
            this.resetIdleTimer();
            if (this.memoryAnswered || this.memoryChecking) return;
            if (this.memoryCards[cardIndex].matched || this.memoryCards[cardIndex].flipped) return;
            if (this.memoryFlippedIndices.length >= 2) return;

            this.memoryCards[cardIndex].flipped = true;
            this.memoryFlippedIndices.push(cardIndex);

            if (this.memoryFlippedIndices.length === 2) {
                this.memoryChecking = true;
                setTimeout(() => this.checkMemoryPair(), 700);
            }
        },

        checkMemoryPair() {
            const [a, b] = this.memoryFlippedIndices;
            const cardA = this.memoryCards[a];
            const cardB = this.memoryCards[b];

            if (cardA.pairKey === cardB.pairKey) {
                cardA.matched = true;
                cardB.matched = true;
                this.memoryMatchedPairs++;
                this.spawnConfetti(8);

                if (window.KidQuizEvents) {
                    window.KidQuizEvents.emit(window.KidQuizEvents.EVENTS.ANSWER_CORRECT, {
                        index: -1, firstTry: true,
                    });
                }
            } else {
                cardA.flipped = false;
                cardB.flipped = false;

                if (window.KidQuizEvents) {
                    window.KidQuizEvents.emit(window.KidQuizEvents.EVENTS.ANSWER_INCORRECT, {
                        index: -1, attempts: 1,
                    });
                }
            }

            this.memoryFlippedIndices = [];
            this.memoryChecking = false;

            if (this.memoryMatchedPairs === this.memoryTotalPairs) {
                this.finishMemoryMatch();
            }
        },

        finishMemoryMatch() {
            this.memoryAnswered = true;
            this.answered = true;
            this.score++;
            this.leoCelebrating = true;
            this.leoMessage = "Amazing memory! You found them all! ⭐";

            this.answerLog.push({
                question_id: this.currentQuestion.id,
                correct: true,
                type: 'memory_match',
            });

            setTimeout(() => { this.leoCelebrating = false; }, 600);

            // ✨ AUTO-ADVANCE after 2s
            setTimeout(() => { this.nextQuestion(); }, 2000);
        },

        getMemoryCardClass(cardIndex) {
            const card = this.memoryCards[cardIndex];
            if (card.matched) return 'matched';
            if (card.flipped) return 'flipped';
            return '';
        },

        // ---- SPOT & FIND LOGIC (QT-13) ----
        // A grid of tiles; the child must tap every tile marked correct in the
        // CSV (correct_answer holds a comma-separated list of option numbers,
        // e.g. "1,3" finds options 1 and 3 among the tray). Wrong taps flash
        // red and clear — no penalty, no lock-out.
        initSpotFind() {
            this.spotAnswered = false;
            this.spotFoundIndices = [];
            this.spotWrongIndex = null;
            this.spotTotalTargets = this.currentQuestion.options.filter(o => o.is_correct).length;
        },

        tapSpotOption(index) {
            this.resetIdleTimer();
            if (this.spotAnswered) return;
            if (this.spotWrongIndex !== null) return;
            if (this.spotFoundIndices.includes(index)) return;

            const option = this.currentQuestion.options[index];

            if (option.is_correct) {
                this.spotFoundIndices.push(index);
                this.spawnConfetti(6);

                if (window.KidQuizEvents) {
                    window.KidQuizEvents.emit(window.KidQuizEvents.EVENTS.ANSWER_CORRECT, {
                        index, firstTry: true,
                    });
                }

                if (this.spotFoundIndices.length === this.spotTotalTargets) {
                    this.finishSpotFind();
                }
            } else {
                this.spotWrongIndex = index;
                this.leoMessage = "Not that one — look again! 👀";

                if (window.KidQuizEvents) {
                    window.KidQuizEvents.emit(window.KidQuizEvents.EVENTS.ANSWER_INCORRECT, {
                        index, attempts: 1,
                    });
                }

                setTimeout(() => { this.spotWrongIndex = null; }, 600);
            }
        },

        finishSpotFind() {
            this.spotAnswered = true;
            this.answered = true;
            this.score++;
            this.leoCelebrating = true;
            this.leoMessage = "You found them all! Amazing eyes! ⭐";

            this.answerLog.push({
                question_id: this.currentQuestion.id,
                found: [...this.spotFoundIndices],
                correct: true,
                type: 'spot_find',
            });

            setTimeout(() => { this.leoCelebrating = false; }, 600);

            // ✨ AUTO-ADVANCE after 2s
            setTimeout(() => { this.nextQuestion(); }, 2000);
        },

        getSpotOptionClass(index) {
            if (this.spotFoundIndices.includes(index)) return 'found';
            if (this.spotWrongIndex === index) return 'wrong';
            return '';
        },

        // ---- SPEAK & REPEAT LOGIC (QT-07) ----
        // REAL speech recognition via the Web Speech API.
        // Verifies the child actually said the target word.
        // Falls back to practice mode if the browser/device has no speech recognition
        // support (no points awarded in practice mode — fair to the child).
        //
        // KEY FLOW:
        //   1. App speaks the word out loud (text-to-speech) so the child hears it
        //   2. Child taps mic and repeats the word
        //   3. Speech recognition verifies accuracy

        // 🔊 Play the target word out loud using text-to-speech
        playTargetWord() {
            this.resetIdleTimer();
            if (this.speakCompleted) return;

            const word = this.speakTargetWord ||
                this.currentQuestion.metadata?.word ||
                (this.currentQuestion.options && this.currentQuestion.options[0] ? this.currentQuestion.options[0].text : '') ||
                '';

            if (this.currentQuestion.audio) {
                this.isSpeaking = true;
                this.speakStatus = '🔊 Listen carefully...';
                const audio = new Audio(this.currentQuestion.audio);
                audio.play().then(() => {
                    audio.onended = () => {
                        this.isSpeaking = false;
                        if (!this.speakCompleted) {
                            this.speakStatus = word ? `🎤 Now YOU say "${word}"!` : '🎤 Now YOU say the word!';
                        }
                    };
                }).catch(() => {
                    this.speakWithTTS(word);
                });
                return;
            }

            this.speakWithTTS(word);
        },

        speakWithTTS(word) {
            if (!word) {
                this.isSpeaking = false;
                return;
            }

            if ('speechSynthesis' in window) window.speechSynthesis.cancel();

            this.isSpeaking = true;
            this.speakStatus = '🔊 Listen carefully...';

            if ('speechSynthesis' in window) {
                const utterance = new SpeechSynthesisUtterance(word);
                utterance.rate = 0.7;   // slow so kids can hear each sound
                utterance.pitch = 1.2;
                utterance.volume = 1.0;
                utterance.lang = 'en-US';

                const voices = window.speechSynthesis.getVoices();
                const preferredVoice = voices.find(v =>
                    v.lang.startsWith('en') && (v.name.includes('Female') || v.name.includes('Google') || v.name.includes('Samantha'))
                );
                if (preferredVoice) utterance.voice = preferredVoice;

                utterance.onend = () => {
                    this.isSpeaking = false;
                    if (!this.speakCompleted) {
                        this.speakStatus = `🎤 Now YOU say "${word}"!`;
                        this.leoMessage = `Say "${word}"! 🎤`;
                    }
                };
                utterance.onerror = () => {
                    this.isSpeaking = false;
                    if (!this.speakCompleted) {
                        this.speakStatus = `🎤 Now YOU say "${word}"!`;
                    }
                };

                window.speechSynthesis.speak(utterance);
            } else {
                this.isSpeaking = false;
                this.speakStatus = `🎤 Say "${word}"!`;
            }
        },

        initSpeakRecognition() {
            // Reset per-question state
            this.speakListening = false;
            this.speakAttempts = 0;
            this.speakCompleted = false;
            this.speakDots = [false, false, false];
            this.speakLastHeard = '';
            clearTimeout(this.speakTimer);

            // Extract the target word from metadata, options, or prompt text
            const promptMatch = (this.currentQuestion.prompt || '').match(/(?:say|word)\s+(?:out\s+loud\s*:\s*|['"]?\s*)?([A-Za-z0-9\s]+?)(?:['"]|!|\.|\?|$)/i);
            const promptWord = promptMatch ? promptMatch[1].trim() : '';

            this.speakTargetWord = (
                this.currentQuestion.metadata?.word ||
                this.currentQuestion.options?.find(o => o.is_correct)?.text ||
                promptWord ||
                ''
            ).toLowerCase().trim();

            // Detect Web Speech API support
            const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.speakSupported = !!SR;

            if (this.speakSupported) {
                // Create a recognition instance per question
                this.speakRecognition = new SR();
                this.speakRecognition.lang = 'en-US';
                this.speakRecognition.interimResults = false;
                this.speakRecognition.maxAlternatives = 3;
                this.speakRecognition.continuous = false;

                // When speech is recognized, check if it matches
                this.speakRecognition.onresult = (event) => {
                    let bestTranscript = '';
                    for (let i = event.resultIndex; i < event.results.length; i++) {
                        bestTranscript += event.results[i][0].transcript;
                    }
                    this.speakLastHeard = bestTranscript.toLowerCase().trim();
                    this.handleSpeakResult();
                };

                // When recognition ends on its own (timeout / silence)
                this.speakRecognition.onend = () => {
                    if (this.speakListening && !this.speakCompleted) {
                        this.speakListening = false;
                        // If no transcript was captured, count it as an attempt anyway
                        if (!this.speakLastHeard) {
                            this.handleSpeakResult();
                        }
                    }
                };

                // Handle errors gracefully (no mic, permission denied, etc.)
                this.speakRecognition.onerror = (event) => {
                    this.speakListening = false;
                    if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
                        // User blocked mic access — switch to practice mode permanently
                        this.speakSupported = false;
                        this.speakStatus = '📵 No mic access — practice mode! Tap to try!';
                    } else if (event.error === 'no-speech') {
                        // No speech detected — count as an attempt
                        this.handleSpeakResult();
                    } else {
                        this.speakStatus = '⚠️ Mic issue — try again!';
                    }
                };

                this.speakStatus = '🔊 Listen to the word...';
            } else {
                // Browser doesn't support speech recognition — practice mode
                this.speakStatus = '🔊 Listen to the word...';
            }

            // 🔊 AUTO-PLAY the target word after a short delay so the child hears it immediately
            setTimeout(() => {
                if (!this.speakCompleted && this.currentQuestion.type === 'speak_repeat') {
                    this.playTargetWord();
                }
            }, 800);
        },

        // ▼▼ HOLD-TO-RECORD: press = start listening, release = stop & check ▼▼
        // Much more intuitive for kids than tap-to-toggle!
        startSpeakHold() {
            this.resetIdleTimer();
            if (this.speakCompleted || this.speakListening) return;

            // Cancel any playing word audio so it doesn't interfere with mic
            if ('speechSynthesis' in window) window.speechSynthesis.cancel();
            this.isSpeaking = false;

            // Start listening
            this.speakListening = true;
            this.speakLastHeard = '';

            if (this.speakSupported && this.speakRecognition) {
                // REAL speech recognition
                this.speakStatus = '🔴 Listening... Say the word!';
                try {
                    // Abort any previous session first, then start fresh
                    this.speakRecognition.abort();
                    setTimeout(() => {
                        try { this.speakRecognition.start(); } catch (e) {}
                    }, 100);
                } catch (e) {
                    try { this.speakRecognition.abort(); } catch (e2) {}
                    this.speakListening = false;
                    this.speakStatus = '⚠️ Try again!';
                }
                // Safety timeout: auto-stop after 8 seconds of holding
                this.speakTimer = setTimeout(() => {
                    if (this.speakListening) this.endSpeakHold();
                }, 8000);
            } else {
                // PRACTICE MODE (no speech API) — visual "listening" feedback
                this.speakStatus = '🔴 Listening... Say the word!';
                this.speakTimer = setTimeout(() => {
                    if (this.speakListening) this.endSpeakHold();
                }, 3000);
            }
        },

        endSpeakHold() {
            this.resetIdleTimer();
            if (this.speakCompleted || !this.speakListening) return;

            clearTimeout(this.speakTimer);
            this.speakListening = false;

            // Stop recognition — onresult/onend will fire and call handleSpeakResult()
            if (this.speakSupported && this.speakRecognition) {
                this.speakStatus = '⏳ Checking...';
                try {
                    this.speakRecognition.stop();
                } catch (e) {
                    // If stop fails, handle result directly
                    this.handleSpeakResult();
                }
                // Safety: if no result fires within 1.5s, handle it manually
                setTimeout(() => {
                    if (!this.speakCompleted && !this.answered && this.speakAttempts === 0) {
                        this.handleSpeakResult();
                    }
                }, 1500);
            } else {
                // PRACTICE MODE — count it as an attempt
                this.handleSpeakResult();
            }
        },

        // Process the result of one speech attempt
        handleSpeakResult() {
            if (this.speakCompleted) return;
            this.speakAttempts++;
            this.speakDots[this.speakAttempts - 1] = true;

            if (this.speakSupported && this.speakTargetWord) {
                // REAL mode: check if the child said the correct word
                // Fuzzy match: correct if target word appears anywhere in transcript
                // (e.g., transcript "the cat" matches target "cat")
                const saidCorrectly = this.speakLastHeard.includes(this.speakTargetWord);

                if (saidCorrectly) {
                    // 🎉 Correct! Complete the question immediately
                    this.speakCompleted = true;
                    this.score++;
                    this.answered = true;
                    this.speakStatus = `🎉 You said "${this.speakTargetWord}"! Amazing!`;
                    this.leoCelebrating = true;
                    this.leoMessage = 'Awesome speaking! ⭐';
                    this.spawnConfetti(20);

                    this.answerLog.push({
                        question_id: this.currentQuestion.id,
                        attempts: this.speakAttempts,
                        correct: true,
                        heard: this.speakLastHeard,
                        type: 'speak_repeat',
                    });

                    if (window.KidQuizEvents) {
                        window.KidQuizEvents.emit(window.KidQuizEvents.EVENTS.ANSWER_CORRECT, {
                            index: -1, firstTry: this.speakAttempts === 1,
                        });
                    }

                    setTimeout(() => { this.leoCelebrating = false; }, 600);
                    setTimeout(() => { this.nextQuestion(); }, 2000);
                    return;
                }

                // Wrong word — give feedback
                if (this.speakAttempts >= 3) {
                    // After 3 wrong attempts, gently move on (no points)
                    this.speakCompleted = true;
                    this.answered = true;
                    this.speakStatus = `💪 Good try! The word was "${this.speakTargetWord}".`;
                    this.leoMessage = 'Keep practicing! Next one! 💛';

                    this.answerLog.push({
                        question_id: this.currentQuestion.id,
                        attempts: this.speakAttempts,
                        correct: false,
                        heard: this.speakLastHeard,
                        type: 'speak_repeat',
                    });

                    setTimeout(() => { this.nextQuestion(); }, 2000);
                } else {
                    // Encourage them to try again
                    const encouragements = [
                        `🤔 I heard "${this.speakLastHeard || '...'}". Try again!`,
                        `💪 Try saying "${this.speakTargetWord}"!`,
                        `🌟 One more time! You can do it!`,
                    ];
                    this.speakStatus = encouragements[this.speakAttempts - 1] || 'Try again!';
                    this.leoMessage = 'Give it another try! 🎤';
                }
            } else {
                // PRACTICE MODE (no speech recognition) — no accuracy check
                // Child just practices saying the word. No points awarded.
                if (this.speakAttempts >= 3) {
                    this.speakCompleted = true;
                    this.answered = true;
                    this.speakStatus = '🎉 Great practice! Keep speaking!';
                    this.leoMessage = 'Awesome effort! ⭐';
                    this.spawnConfetti(10);

                    this.answerLog.push({
                        question_id: this.currentQuestion.id,
                        attempts: this.speakAttempts,
                        correct: false,
                        practice_mode: true,
                        type: 'speak_repeat',
                    });

                    setTimeout(() => { this.nextQuestion(); }, 2000);
                } else {
                    const encouragements = [
                        '🌟 Great! Say it again!',
                        '💪 Good try! One more time!',
                        '🎉 Almost there!',
                    ];
                    this.speakStatus = encouragements[this.speakAttempts - 1] || 'Keep going!';
                    this.leoMessage = 'Good job! Try again! 🎤';
                }
            }
        },

        skipSpeak() {
            this.resetIdleTimer();
            if (this.speakCompleted) return;

            clearTimeout(this.speakTimer);
            if (this.speakRecognition && this.speakSupported) {
                try { this.speakRecognition.abort(); } catch (e) {}
            }
            this.speakListening = false;
            this.speakCompleted = true;
            this.answered = true;
            this.speakStatus = '⏭️ No problem! Let\'s continue!';
            this.leoMessage = 'That\'s okay! Next question! 💛';

            this.answerLog.push({
                question_id: this.currentQuestion.id,
                attempts: this.speakAttempts,
                correct: false,
                skipped: true,
                type: 'speak_repeat',
            });

            // ✨ AUTO-ADVANCE after 1.5s
            setTimeout(() => { this.nextQuestion(); }, 1500);
        },

        // ---- TRACING (QT-12) — PRACTICE ONLY (no scoring) ----
        // Kids trace freely for practice — it never blocks advancing. But the
        // child's own strokes are now scored against the character's shape
        // (pixel-coverage, see initTracingTarget/updateTracingScore below) so
        // the live ring and the final stars reflect how close the trace was,
        // instead of always showing a perfect result.
        // A "Watch How!" button plays an animated stroke demo.
        // The child taps "I'm Done!" when finished — always encouraging.

        initTracingCanvas(canvasEl) {
            this.$nextTick(() => {
                const ctx = canvasEl.getContext('2d');
                const size = 300;
                canvasEl.width = size;
                canvasEl.height = size;
                this.tracingCanvasEl = canvasEl;
                this.drawTracingGuide(ctx, size);
                this.initTracingTarget();

                // Event listeners for touch + mouse. Drawing uses quadratic-curve
                // smoothing through a 3-point rolling window (standard freehand-
                // canvas technique) instead of raw point-to-point lines — raw
                // lineTo on every jittery touchmove is what made strokes look
                // scribbled/"rubbed" rather than like a clean pen line.
                let isDrawing = false;
                let tracePoints = [];
                const getPos = (e) => {
                    const rect = canvasEl.getBoundingClientRect();
                    const sx = size / rect.width;
                    const sy = size / rect.height;
                    const px = e.touches ? e.touches[0].clientX : e.clientX;
                    const py = e.touches ? e.touches[0].clientY : e.clientY;
                    return { x: (px - rect.left) * sx, y: (py - rect.top) * sy };
                };
                const setPenStyle = () => {
                    // Set explicitly every stroke — don't rely on whatever the
                    // guide's dashed-line drawing left on the shared context.
                    ctx.strokeStyle = '#7C3AED';
                    ctx.lineWidth = 13;
                    ctx.lineCap = 'round';
                    ctx.lineJoin = 'round';
                };
                const start = (e) => {
                    e.preventDefault(); isDrawing = true;
                    this.resetIdleTimer();
                    const p = getPos(e);
                    tracePoints = [p, p];
                    setPenStyle();
                    // A single tap with no movement should still leave a dot.
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, ctx.lineWidth / 2, 0, Math.PI * 2);
                    ctx.fillStyle = ctx.strokeStyle;
                    ctx.fill();
                };
                const move = (e) => {
                    if (!isDrawing) return;
                    e.preventDefault();
                    const p = getPos(e);
                    tracePoints.push(p);
                    if (tracePoints.length > 3) tracePoints.shift();

                    if (tracePoints.length === 3) {
                        const [p0, p1, p2] = tracePoints;
                        const mid1 = { x: (p0.x + p1.x) / 2, y: (p0.y + p1.y) / 2 };
                        const mid2 = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
                        setPenStyle();
                        ctx.beginPath();
                        ctx.moveTo(mid1.x, mid1.y);
                        ctx.quadraticCurveTo(p1.x, p1.y, mid2.x, mid2.y);
                        ctx.stroke();
                    }
                };
                const end = (e) => {
                    if (!isDrawing) return;
                    e.preventDefault(); isDrawing = false;
                    this.tracingStrokes++;
                    tracePoints = [];
                    this.updateTracingScore();

                    // Status stays encouraging regardless of score — only the live
                    // ring and the final result card show the real number.
                    if (this.tracingStrokes === 1) {
                        this.tracingStatus = '✏️ Great! Keep going!';
                    } else {
                        this.tracingStatus = '🌟 Awesome tracing!';
                    }
                };

                canvasEl.addEventListener('touchstart', start, { passive: false });
                canvasEl.addEventListener('touchmove', move, { passive: false });
                canvasEl.addEventListener('touchend', end, { passive: false });
                canvasEl.addEventListener('mousedown', start);
                canvasEl.addEventListener('mousemove', move);
                canvasEl.addEventListener('mouseup', end);
                canvasEl.addEventListener('mouseleave', end);
            });
        },

        // Separate canvas that shows how to draw the character: each stroke in
        // its own color, numbered start badge, arrowhead at the end. Stays up
        // beside the blank trace canvas as a permanent reference — it only gets
        // wiped/rebuilt when a new tracing question starts.
        initTracingReferenceCanvas(canvasEl) {
            this.$nextTick(() => {
                canvasEl.width = 300;
                canvasEl.height = 300;
                this.tracingRefCanvasEl = canvasEl;
                this.drawTracingReference();
            });
        },

        // Draw the guide letter (faint fill + dashed outline)
        drawTracingGuide(ctx, size) {
            // Set child stroke style (purple) for both image and text modes
            ctx.strokeStyle = '#7C3AED';
            ctx.lineWidth = 16;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            // If an image was uploaded for tracing, don't draw text!
            // The image is displayed via CSS background on the canvas.
            if (this.currentQuestion.image) {
                ctx.clearRect(0, 0, size, size);
                return;
            }

            // Otherwise, draw the text guide
            const character = this.getTracingCharacter();

            const fontSize = 200;
            const cx = size / 2;
            const cy = size / 2 + 10;

            ctx.clearRect(0, 0, size, size);
            ctx.font = `bold ${fontSize}px Arial, sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';

            ctx.fillStyle = 'rgba(196, 181, 253, 0.15)';
            ctx.fillText(character, cx, cy);

            ctx.strokeStyle = '#C4B5FD';
            ctx.lineWidth = 2;
            ctx.setLineDash([12, 8]);
            ctx.strokeText(character, cx, cy);
            ctx.setLineDash([]);

            // Restore child pen style (this used to only restore strokeStyle,
            // leaving lineWidth stuck at 2 from the dashed text above — every
            // child stroke was drawing at 2px instead of the intended weight).
            ctx.strokeStyle = '#7C3AED';
            ctx.lineWidth = 13;
        },

        // Resolve the character being traced (uppercase letter, lowercase letter,
        // or digit) from metadata, or guess it from the prompt text as a fallback.
        getTracingCharacter() {
            let character = this.currentQuestion.metadata?.character;
            if (!character) {
                const p = this.currentQuestion.prompt || '';
                if (p.length > 0 && p.length <= 5) {
                    character = p;
                } else {
                    const promptMatch = p.match(/(?:letter|number)\s+([a-zA-Z0-9])/i)
                                     || p.match(/trace\s+([a-zA-Z0-9])/i);
                    character = promptMatch ? promptMatch[1].toUpperCase() : 'A';
                }
            }
            return character;
        },

        // ---- SCORED TRACING (pixel-coverage accuracy) ----
        // The target mask is just the character rendered solid on an offscreen
        // canvas, generalizing to any letter/number for free (no hand-authored
        // paths needed). The child's ink is a known solid color (#7C3AED), so a
        // tight color match on the real canvas tells us which pixels they drew —
        // comparing those against the mask gives both a coverage % (how much of
        // the letter they traced) and an accuracy % (how much of their ink
        // actually landed on it).
        computeTracingTargetMask(character, size) {
            const off = document.createElement('canvas');
            off.width = size;
            off.height = size;
            const octx = off.getContext('2d');
            octx.clearRect(0, 0, size, size);
            octx.font = 'bold 200px Arial, sans-serif';
            octx.textAlign = 'center';
            octx.textBaseline = 'middle';
            octx.lineWidth = 34; // generous tolerance for little fingers
            octx.lineCap = 'round';
            octx.lineJoin = 'round';
            octx.strokeStyle = '#000';
            octx.strokeText(character, size / 2, size / 2 + 10);

            const data = octx.getImageData(0, 0, size, size).data;
            const mask = new Uint8Array(size * size);
            let total = 0;
            for (let p = 0, i = 0; i < data.length; i += 4, p++) {
                if (data[i + 3] > 40) {
                    mask[p] = 1;
                    total++;
                }
            }
            return { mask, total };
        },

        // Builds (or clears) the scoring target for the current question, and
        // resets the score/result state — called whenever a tracing question starts.
        initTracingTarget() {
            this.tracingHasTarget = !this.currentQuestion.image;
            this.tracingCoverage = 0;
            this.tracingAccuracy = 0;
            this.tracingScore = 0;
            this.tracingStars = 0;
            this.tracingShowResult = false;

            if (this.tracingHasTarget) {
                const { mask, total } = this.computeTracingTargetMask(this.getTracingCharacter(), 300);
                this.tracingTargetMask = mask;
                this.tracingTargetTotal = total;
            } else {
                this.tracingTargetMask = null;
                this.tracingTargetTotal = 0;
            }

            this.drawTracingReference();
        },

        // ---- ANNOTATED REFERENCE PANEL ----
        tracingStrokeColors() {
            return ['#1CB0F6', '#FF9600', '#58CC02', '#CE82FF', '#FF4B4B'];
        },

        drawTracingReferenceBackground(ctx, size, character) {
            ctx.clearRect(0, 0, size, size);
            ctx.font = 'bold 200px Arial, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = 'rgba(148, 130, 212, 0.10)';
            ctx.fillText(character, size / 2, size / 2 + 10);
        },

        drawTracingBadge(ctx, x, y, number, color) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(x, y, 12, 0, Math.PI * 2);
            ctx.fillStyle = color;
            ctx.fill();
            ctx.lineWidth = 2;
            ctx.strokeStyle = 'white';
            ctx.stroke();
            ctx.fillStyle = 'white';
            ctx.font = 'bold 15px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(String(number), x, y + 1);
            ctx.restore();
        },

        drawTracingArrow(ctx, fromX, fromY, toX, toY, color) {
            const angle = Math.atan2(toY - fromY, toX - fromX);
            const size = 11;
            ctx.save();
            ctx.translate(toX, toY);
            ctx.rotate(angle);
            ctx.beginPath();
            ctx.moveTo(4, 0);
            ctx.lineTo(4 - size * 1.4, -size * 0.6);
            ctx.lineTo(4 - size * 1.4, size * 0.6);
            ctx.closePath();
            ctx.fillStyle = color;
            ctx.fill();
            ctx.restore();
        },

        // The static "how to draw it" card: every stroke drawn in its own color,
        // a numbered badge at its start, an arrowhead at its end. Called whenever
        // a tracing question starts, and again once playTracingDemo() finishes
        // animating, so the fully-annotated character just stays there.
        drawTracingReference() {
            if (!this.tracingRefCanvasEl || !this.tracingHasTarget) return;

            const ctx = this.tracingRefCanvasEl.getContext('2d');
            const size = 300;
            const character = this.getTracingCharacter();
            const allPaths = this.tracingStrokePaths();
            const strokes = allPaths[character] || [[[150, 100], [150, 220]]];
            const palette = this.tracingStrokeColors();

            this.drawTracingReferenceBackground(ctx, size, character);

            strokes.forEach((stroke, si) => {
                const color = palette[si % palette.length];
                ctx.strokeStyle = color;
                ctx.lineWidth = 11;
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                ctx.beginPath();
                ctx.moveTo(stroke[0][0], stroke[0][1]);
                for (let i = 1; i < stroke.length; i++) {
                    ctx.lineTo(stroke[i][0], stroke[i][1]);
                }
                ctx.stroke();

                const end = stroke[stroke.length - 1];
                const beforeEnd = stroke[stroke.length - 2] || stroke[0];
                this.drawTracingArrow(ctx, beforeEnd[0], beforeEnd[1], end[0], end[1], color);
                this.drawTracingBadge(ctx, stroke[0][0], stroke[0][1], si + 1, color);
            });
        },

        // Live recompute after every stroke — cheap at 300x300, so safe to call often.
        updateTracingScore() {
            if (!this.tracingHasTarget || !this.tracingCanvasEl || !this.tracingTargetMask) return;

            const size = 300;
            const ctx = this.tracingCanvasEl.getContext('2d');
            const data = ctx.getImageData(0, 0, size, size).data;

            let drawnTotal = 0;
            let covered = 0;
            for (let p = 0, i = 0; i < data.length; i += 4, p++) {
                const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
                // Child's ink is solid #7C3AED (124, 58, 237) — distinct enough from
                // the guide's faint fill / light dashed outline for a tight match.
                const isChildInk = a > 180 && Math.abs(r - 124) < 30 && Math.abs(g - 58) < 30 && Math.abs(b - 237) < 30;
                if (isChildInk) {
                    drawnTotal++;
                    if (this.tracingTargetMask[p]) covered++;
                }
            }

            this.tracingCoverage = this.tracingTargetTotal > 0 ? Math.round((covered / this.tracingTargetTotal) * 100) : 0;
            this.tracingAccuracy = drawnTotal > 0 ? Math.round((covered / drawnTotal) * 100) : 0;
            this.tracingScore = Math.round(this.tracingCoverage * 0.6 + this.tracingAccuracy * 0.4);
        },

        // ---- STROKE PATHS (real writing order) ----
        // Each character = array of strokes; each stroke = array of [x, y] points.
        // The animated pencil follows these exact paths in order. Coordinates are
        // hand-authored against a shared 300x300 box: uppercase/ascenders run
        // y 95 (top) to y 225 (baseline); lowercase x-height runs y 140-225;
        // descenders (g, j, p, q, y) continue to y ~255. This is a visual stroke
        // demo only — tracing accuracy is scored separately via pixel-coverage
        // against the rendered glyph, so these paths don't need to be exact.
        tracingStrokePaths() {
            return {
                // ---- UPPERCASE ----
                'A': [
                    [[85, 225], [150, 95]],
                    [[150, 95], [215, 225]],
                    [[108, 170], [192, 170]],
                ],
                'B': [
                    [[110, 95], [110, 225]],
                    [[110, 95], [165, 110], [180, 135], [165, 158], [110, 160]],
                    [[110, 160], [170, 175], [188, 205], [170, 225], [110, 225]],
                ],
                'C': [
                    [[195, 120], [160, 100], [120, 105], [95, 150], [100, 195], [130, 222], [175, 220], [200, 200]],
                ],
                'D': [
                    [[90, 95], [90, 225]],
                    [[90, 95], [175, 105], [200, 140], [200, 180], [175, 215], [90, 225]],
                ],
                'E': [
                    [[90, 95], [90, 225]],
                    [[90, 95], [190, 95]],
                    [[90, 160], [170, 160]],
                    [[90, 225], [190, 225]],
                ],
                'F': [
                    [[90, 95], [90, 225]],
                    [[90, 95], [190, 95]],
                    [[90, 160], [170, 160]],
                ],
                'G': [
                    [[195, 120], [160, 100], [120, 105], [95, 150], [100, 195], [130, 222], [180, 220], [205, 195]],
                    [[205, 195], [205, 160], [150, 160]],
                ],
                'H': [
                    [[90, 95], [90, 225]],
                    [[210, 95], [210, 225]],
                    [[90, 160], [210, 160]],
                ],
                'I': [
                    [[150, 95], [150, 225]],
                ],
                'J': [
                    [[180, 95], [180, 190], [170, 215], [145, 225], [120, 215]],
                ],
                'K': [
                    [[90, 95], [90, 225]],
                    [[190, 95], [90, 160]],
                    [[90, 160], [190, 225]],
                ],
                'L': [
                    [[90, 95], [90, 225]],
                    [[90, 225], [190, 225]],
                ],
                'M': [
                    [[90, 225], [90, 95], [150, 170], [210, 95], [210, 225]],
                ],
                'N': [
                    [[90, 225], [90, 95], [210, 225], [210, 95]],
                ],
                'O': [
                    [[150, 95], [110, 105], [90, 150], [100, 195], [150, 225], [190, 205], [210, 160], [195, 115], [150, 95]],
                ],
                'P': [
                    [[90, 95], [90, 225]],
                    [[90, 95], [165, 105], [180, 135], [165, 158], [90, 160]],
                ],
                'Q': [
                    [[150, 95], [110, 105], [90, 150], [100, 195], [150, 225], [190, 205], [210, 160], [195, 115], [150, 95]],
                    [[170, 195], [210, 230]],
                ],
                'R': [
                    [[90, 95], [90, 225]],
                    [[90, 95], [165, 105], [180, 135], [165, 158], [90, 160]],
                    [[110, 160], [195, 225]],
                ],
                'S': [
                    [[190, 115], [150, 95], [110, 110], [100, 140], [130, 160], [170, 160], [200, 185], [190, 215], [150, 228], [105, 210]],
                ],
                'T': [
                    [[90, 95], [210, 95]],
                    [[150, 95], [150, 225]],
                ],
                'U': [
                    [[90, 95], [90, 180], [110, 215], [150, 225], [190, 215], [210, 180], [210, 95]],
                ],
                'V': [
                    [[90, 95], [150, 225], [210, 95]],
                ],
                'W': [
                    [[85, 95], [115, 225], [150, 140], [185, 225], [215, 95]],
                ],
                'X': [
                    [[90, 95], [210, 225]],
                    [[210, 95], [90, 225]],
                ],
                'Y': [
                    [[90, 95], [150, 165]],
                    [[210, 95], [150, 165]],
                    [[150, 165], [150, 225]],
                ],
                'Z': [
                    [[90, 95], [210, 95], [90, 225], [210, 225]],
                ],

                // ---- LOWERCASE (x-height 140-225; ascenders to 95; descenders to ~255) ----
                'a': [
                    [[190, 180], [160, 160], [125, 165], [105, 195], [125, 218], [160, 225], [190, 215]],
                    [[190, 145], [190, 225]],
                ],
                'b': [
                    [[100, 95], [100, 225]],
                    [[100, 180], [130, 160], [165, 165], [185, 195], [165, 218], [130, 225], [100, 215]],
                ],
                'c': [
                    [[190, 160], [165, 145], [135, 145], [112, 165], [110, 195], [130, 218], [165, 222], [188, 205]],
                ],
                'd': [
                    [[190, 180], [160, 160], [125, 165], [105, 195], [125, 218], [160, 225], [190, 215]],
                    [[190, 95], [190, 225]],
                ],
                'e': [
                    [[108, 168], [185, 168], [185, 155], [160, 143], [130, 145], [108, 163], [102, 188], [112, 212], [140, 225], [170, 218], [185, 198]],
                ],
                'f': [
                    [[175, 100], [145, 95], [128, 110], [125, 140], [125, 225]],
                    [[105, 160], [165, 160]],
                ],
                'g': [
                    [[190, 180], [160, 160], [125, 165], [105, 195], [125, 218], [160, 225], [190, 215]],
                    [[190, 160], [190, 235], [170, 255], [135, 258], [108, 248]],
                ],
                'h': [
                    [[100, 95], [100, 225]],
                    [[100, 175], [120, 152], [150, 148], [172, 160], [178, 185], [178, 225]],
                ],
                'i': [
                    [[150, 105], [150, 112]],
                    [[150, 145], [150, 225]],
                ],
                'j': [
                    [[165, 105], [165, 112]],
                    [[165, 145], [165, 235], [150, 255], [125, 255]],
                ],
                'k': [
                    [[100, 95], [100, 225]],
                    [[180, 145], [108, 188]],
                    [[115, 188], [190, 225]],
                ],
                'l': [
                    [[150, 95], [150, 225]],
                ],
                'm': [
                    [[90, 225], [90, 155], [105, 145], [125, 145], [138, 155], [138, 225], [138, 155], [150, 145], [170, 145], [183, 155], [183, 225]],
                ],
                'n': [
                    [[105, 225], [105, 150], [120, 142], [150, 145], [170, 152], [180, 180], [180, 225]],
                ],
                'o': [
                    [[150, 140], [185, 150], [195, 180], [185, 210], [150, 225], [115, 210], [105, 180], [115, 150], [150, 140]],
                ],
                'p': [
                    [[100, 145], [100, 258]],
                    [[100, 180], [130, 160], [165, 165], [185, 195], [165, 218], [130, 225], [100, 215]],
                ],
                'q': [
                    [[190, 180], [160, 160], [125, 165], [105, 195], [125, 218], [160, 225], [190, 215]],
                    [[190, 145], [190, 258]],
                ],
                'r': [
                    [[105, 145], [105, 225]],
                    [[105, 150], [130, 142], [155, 145], [170, 155]],
                ],
                's': [
                    [[185, 152], [150, 140], [118, 150], [112, 168], [140, 180], [165, 185], [182, 200], [170, 218], [135, 224], [108, 210]],
                ],
                't': [
                    [[140, 105], [140, 210], [150, 222], [170, 220]],
                    [[112, 160], [172, 160]],
                ],
                'u': [
                    [[108, 145], [108, 200], [125, 222], [155, 225], [175, 205], [180, 180], [180, 145]],
                ],
                'v': [
                    [[105, 145], [150, 225], [195, 145]],
                ],
                'w': [
                    [[100, 145], [122, 225], [150, 170], [178, 225], [200, 145]],
                ],
                'x': [
                    [[108, 145], [192, 225]],
                    [[192, 145], [108, 225]],
                ],
                'y': [
                    [[108, 145], [150, 195]],
                    [[192, 145], [150, 195], [120, 255]],
                ],
                'z': [
                    [[108, 148], [192, 148], [108, 222], [192, 222]],
                ],

                // ---- NUMBERS 0-9 ----
                '0': [
                    [[150, 95], [110, 105], [90, 150], [100, 195], [150, 225], [190, 205], [210, 160], [195, 115], [150, 95]],
                ],
                '1': [
                    [[125, 125], [150, 100]],
                    [[150, 100], [150, 225]],
                ],
                '2': [
                    [[115, 135], [140, 108], [175, 108], [195, 138], [170, 168], [115, 218], [200, 218]],
                ],
                '3': [
                    [[110, 120], [150, 100], [185, 118], [185, 150], [155, 162], [120, 158], [155, 162], [190, 182], [190, 212], [155, 228], [115, 220]],
                ],
                '4': [
                    [[175, 95], [100, 170]],
                    [[100, 170], [195, 170]],
                    [[175, 95], [175, 225]],
                ],
                '5': [
                    [[195, 100], [105, 100], [105, 165]],
                    [[105, 165], [150, 158], [185, 175], [190, 200], [165, 220], [115, 222], [100, 205]],
                ],
                '6': [
                    [[178, 100], [145, 95], [115, 105], [90, 135], [80, 170], [82, 195], [100, 212], [130, 222], [160, 215], [175, 195], [168, 172], [140, 160], [110, 168]],
                ],
                '7': [
                    [[95, 100], [205, 100]],
                    [[205, 100], [120, 225]],
                ],
                '8': [
                    [[150, 100], [122, 108], [112, 130], [122, 152], [150, 160], [178, 152], [188, 130], [178, 108], [150, 100], [122, 172], [108, 198], [118, 218], [150, 225], [182, 218], [192, 198], [178, 172], [150, 160]],
                ],
                '9': [
                    [[165, 158], [195, 145], [200, 115], [175, 98], [140, 100], [112, 122], [110, 150], [135, 165], [165, 158], [150, 175], [135, 205], [130, 225]],
                ],
            };
        },

        // Animated demo: pencil follows real stroke paths, drawn in color on the
        // reference panel (NOT the child's own trace canvas — watching the demo
        // no longer wipes whatever the child has already drawn). Each stroke
        // gets its number badge as soon as it starts, and its arrowhead once it
        // finishes; when the animation ends it settles into the exact same
        // static card drawTracingReference() draws, so nothing jumps.
        playTracingDemo() {
            if (!this.tracingRefCanvasEl || !this.tracingHasTarget || this.tracingDemoPlaying) return;
            this.resetIdleTimer();
            this.tracingDemoPlaying = true;
            this.tracingStatus = '👀 Watch how to write it!';

            const ctx = this.tracingRefCanvasEl.getContext('2d');
            const size = 300;
            const character = this.getTracingCharacter();
            const allPaths = this.tracingStrokePaths();
            const strokes = allPaths[character] || [[[150, 100], [150, 220]]];
            const palette = this.tracingStrokeColors();

            const strokeLens = strokes.map((stroke) => {
                let len = 0;
                for (let i = 0; i < stroke.length - 1; i++) {
                    len += Math.hypot(stroke[i + 1][0] - stroke[i][0], stroke[i + 1][1] - stroke[i][1]);
                }
                return len;
            });
            const totalLen = strokeLens.reduce((a, b) => a + b, 0);

            const speed = 110; // pixels per second — slow so kids can follow along
            const duration = Math.max(400, (totalLen / speed) * 1000);
            const startTime = performance.now();

            // Draws every stroke up to distLimit (in color, with badge/arrow as
            // each stroke starts/finishes) and returns the current pen tip position.
            const drawUpTo = (distLimit) => {
                this.drawTracingReferenceBackground(ctx, size, character);
                let distSoFar = 0;
                let px = strokes[0][0][0];
                let py = strokes[0][0][1];

                strokes.forEach((stroke, si) => {
                    const color = palette[si % palette.length];
                    const budget = distLimit - distSoFar;
                    if (budget <= 0) {
                        distSoFar += strokeLens[si];
                        return;
                    }

                    ctx.strokeStyle = color;
                    ctx.lineWidth = 11;
                    ctx.lineCap = 'round';
                    ctx.lineJoin = 'round';
                    ctx.beginPath();
                    ctx.moveTo(stroke[0][0], stroke[0][1]);

                    let d = 0;
                    let strokeComplete = true;
                    for (let i = 0; i < stroke.length - 1; i++) {
                        const [x1, y1] = stroke[i];
                        const [x2, y2] = stroke[i + 1];
                        const segLen = Math.hypot(x2 - x1, y2 - y1);
                        if (d + segLen <= budget) {
                            ctx.lineTo(x2, y2);
                            d += segLen;
                            px = x2; py = y2;
                        } else {
                            const t = segLen > 0 ? (budget - d) / segLen : 0;
                            px = x1 + (x2 - x1) * t;
                            py = y1 + (y2 - y1) * t;
                            ctx.lineTo(px, py);
                            strokeComplete = false;
                            break;
                        }
                    }
                    ctx.stroke();

                    // Badge appears the moment this stroke starts drawing.
                    this.drawTracingBadge(ctx, stroke[0][0], stroke[0][1], si + 1, color);

                    // Arrowhead only once the stroke has fully finished.
                    if (strokeComplete) {
                        const end = stroke[stroke.length - 1];
                        const beforeEnd = stroke[stroke.length - 2] || stroke[0];
                        this.drawTracingArrow(ctx, beforeEnd[0], beforeEnd[1], end[0], end[1], color);
                    }

                    distSoFar += strokeLens[si];
                });

                return { px, py };
            };

            const animate = (now) => {
                const elapsed = now - startTime;
                const dist = Math.min(totalLen, (elapsed / duration) * totalLen);
                const { px, py } = drawUpTo(dist);

                // Moving pencil at the leading edge
                ctx.save();
                ctx.font = '30px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('✏️', px, py - 4);
                ctx.restore();

                if (dist < totalLen) {
                    requestAnimationFrame(animate);
                } else {
                    setTimeout(() => {
                        this.tracingDemoPlaying = false;
                        this.tracingStatus = '✏️ Now you try!';
                        // Settle into the clean static reference card.
                        this.drawTracingReference();
                    }, 500);
                }
            };
            requestAnimationFrame(animate);
        },

        clearTracing() {
            if (!this.tracingCanvasEl || this.answered) return;
            this.resetIdleTimer();
            const ctx = this.tracingCanvasEl.getContext('2d');
            const size = 300;
            this.drawTracingGuide(ctx, size);
            this.tracingStrokes = 0;
            this.tracingCoverage = 0;
            this.tracingAccuracy = 0;
            this.tracingScore = 0;
            this.tracingStatus = '✏️ Try again!';
        },

        // "I'm Done!" — never blocks advancing (practice activity), but the
        // result is now honest: stars and message scale with how closely the
        // child actually traced the character, via a result card reveal.
        doneTracing() {
            if (this.answered) return;
            this.resetIdleTimer();
            this.updateTracingScore();

            // Image-based tracing has no scorable target — always full marks.
            const score = this.tracingHasTarget ? this.tracingScore : 100;
            this.tracingScore = score;
            this.tracingStars = score >= 75 ? 3 : (score >= 45 ? 2 : 1);

            const messages = {
                3: ['Perfect tracing! 🌟', 'Wow, amazing! 🏆', 'You nailed it! ✨'],
                2: ['Great job! Keep practicing! ⭐', 'Nice tracing! 👏', 'Getting so good at this! 💪'],
                1: ['Good try! Trace along the dashed line next time! 💪', "Keep practicing — you'll get it! 🌱", 'Nice start! Follow the lines next time! ✏️'],
            };
            const pool = messages[this.tracingStars];
            const message = pool[Math.floor(Math.random() * pool.length)];

            this.tracingCompleted = true;
            this.answered = true;
            this.leoCelebrating = true;
            this.leoMessage = message;
            this.tracingShowResult = true;

            if (window.KidQuizEvents) {
                window.KidQuizEvents.emit(window.KidQuizEvents.EVENTS.ANSWER_CORRECT, {
                    index: -1, firstTry: true,
                });
            }
            this.spawnConfetti(this.tracingStars >= 2 ? 20 : 10);

            this.answerLog.push({
                question_id: this.currentQuestion.id,
                correct: true,
                type: 'tracing',
                practice: true,
                strokes: this.tracingStrokes,
                score: score,
                stars: this.tracingStars,
            });

            setTimeout(() => { this.leoCelebrating = false; }, 700);

            // ✨ AUTO-ADVANCE after 2.8s — gives the result card time to land
            setTimeout(() => { this.nextQuestion(); }, 2800);
        },

        // ---- SUBMIT QUIZ (via AJAX JSON POST -> Returns HTTP 200 OK) ----
        async submitQuiz() {
            console.log('%c 🚀 [QUIZ-ENGINE] Submitting Quiz Results via Fetch JSON AJAX...', 'background: #22c55e; color: white; font-size: 14px; font-weight: bold; padding: 4px 8px; border-radius: 4px;', {
                action: config.submitUrl,
                score: this.score,
                total: this.questions.length,
                stars: this.starsEarned,
                timeSpent: this.timeSpent
            });

            try {
                const response = await fetch(config.submitUrl, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json',
                        'X-CSRF-TOKEN': config.csrfToken
                    },
                    body: JSON.stringify({
                        _token: config.csrfToken,
                        score: this.score,
                        total: this.questions.length,
                        stars: this.starsEarned,
                        time_spent: this.timeSpent,
                        answers: JSON.stringify(this.answerLog)
                    })
                });

                const data = await response.json();
                console.log('✅ BACKEND RESPONSE STATUS:', response.status, data);

                if (response.ok && data.success) {
                    window.location.href = data.redirect_url || config.exitUrl;
                } else {
                    console.error('❌ SUBMISSION FAILED:', data);
                    alert('Server error saving quiz: ' + (data.error || JSON.stringify(data)));
                }
            } catch (err) {
                console.error('❌ FETCH NETWORK ERROR:', err);
                alert('Network error submitting quiz: ' + err.message);
            }
        },

        // ---- EXIT / RESTART ----
        exitQuiz() {
            if (confirm('Leave the quiz? Your progress will be saved.')) {
                window.location.href = config.exitUrl;
            }
        },

        restartQuiz() {
            this.currentIndex = 0;
            this.score = 0;
            this.starsEarned = 0;
            this.quizComplete = false;
            this.answerLog = [];
            this.startTime = Date.now();
            if (window.KidRewardLayer) window.KidRewardLayer.reset();
            this.startQuestion();
        },

        // ---- CONFETTI ----
        spawnConfetti(count) {
            const colors = ['#FBBF24', '#F472B6', '#A78BFA', '#34D399', '#60A5FA', '#F87171'];
            for (let i = 0; i < count; i++) {
                const c = document.createElement('div');
                c.className = 'confetti-piece';
                c.style.left = Math.random() * 100 + 'vw';
                c.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
                c.style.borderRadius = Math.random() > 0.5 ? '50%' : '0';
                c.style.animation = `confetti-fall ${1 + Math.random()}s ease-out forwards`;
                c.style.animationDelay = Math.random() * 0.3 + 's';
                document.body.appendChild(c);
                setTimeout(() => c.remove(), 3000);
            }
        },
    };
}
