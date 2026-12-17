<template x-if="currentQuestion.type === 'tracing'">
    <div class="tracing-layout">

        <div class="tracing-board">
            <div class="tracing-canvases-row">

                <!-- REFERENCE PANEL — "how to draw it": colored steps, numbered,
                     with arrows. Stays visible the whole time, beside the trace
                     area. Only shown when there's a real character (skipped for
                     image-based tracing, which has no stroke-order data). -->
                <template x-if="tracingHasTarget">
                    <div class="tracing-reference-wrap">
                        <canvas x-ref="tracingRefCanvas" x-init="initTracingReferenceCanvas($refs.tracingRefCanvas)"></canvas>
                        <div class="tracing-reference-label">How to draw it</div>
                    </div>
                </template>

                <div class="tracing-canvas-wrap">
                    <!-- Canvas is bound to Alpine initTracingCanvas -->
                    <canvas x-ref="tracingCanvas"
                            x-init="initTracingCanvas($refs.tracingCanvas)"
                            :style="'width: 100%; aspect-ratio: 1; touch-action: none; border-radius: 20px;' + (currentQuestion.image ? ' background-image: url(' + currentQuestion.image + '); background-size: contain; background-position: center; background-repeat: no-repeat;' : '')">
                    </canvas>

                    <!-- LIVE SCORE RING — only when there's a real target to score against -->
                    <template x-if="tracingHasTarget && !tracingCompleted">
                        <div class="tracing-score-ring" :class="tracingScore >= 75 ? 'ring-great' : (tracingScore >= 45 ? 'ring-good' : 'ring-start')">
                            <svg viewBox="0 0 48 48">
                                <circle class="ring-track" cx="24" cy="24" r="20"></circle>
                                <circle class="ring-fill" cx="24" cy="24" r="20"
                                        :style="'stroke-dashoffset: ' + (125.66 - (125.66 * tracingScore / 100))"></circle>
                            </svg>
                            <span class="ring-label" x-text="tracingScore + '%'"></span>
                        </div>
                    </template>

                    <!-- RESULT CARD — appears when the child taps "I'm Done!" -->
                    <template x-if="tracingShowResult">
                        <div class="tracing-result-overlay">
                            <div class="tracing-result-card" :class="'stars-' + tracingStars">
                                <div class="tracing-result-stars">
                                    <span class="result-star" :class="{ earned: tracingStars >= 1 }">⭐</span>
                                    <span class="result-star" :class="{ earned: tracingStars >= 2 }">⭐</span>
                                    <span class="result-star" :class="{ earned: tracingStars >= 3 }">⭐</span>
                                </div>
                                <div class="tracing-result-score" x-show="tracingHasTarget" x-text="tracingScore + '%'"></div>
                            </div>
                        </div>
                    </template>
                </div>

            </div>

            <div class="tracing-controls-container">
                <div class="tracing-controls">
                    <button class="tracing-btn secondary" @click="playTracingDemo()" :disabled="tracingDemoPlaying">👀 Watch</button>
                    <button class="tracing-btn secondary" @click="clearTracing()">🧹 Clear</button>
                </div>

                <!-- Moved inside container, status text removed -->
                <button class="tracing-btn primary" @click="doneTracing()" :disabled="(tracingStrokes === 0 && !tracingDemoPlaying) || tracingCompleted" x-show="!tracingCompleted">I'm Done! ✨</button>
            </div>
        </div>

    </div>
</template>
