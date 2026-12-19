<template x-if="currentQuestion.type === 'math_entry'">
    <div class="math-entry-container">

        <!-- ANSWER SLOTS -->
        <div class="math-entry-slots-row">
            <template x-for="(digit, i) in mathAnswer.split('')" :key="i">
                <div class="math-entry-slot" :class="getMathSlotClass(i)">
                    <span x-show="mathTyped[i] !== undefined" x-text="mathTyped[i]" class="math-entry-slot-digit"></span>
                </div>
            </template>
        </div>

        <!-- NUMBER KEYPAD — a flat wrapping list, not fixed rows, so CSS alone
             controls how many keys sit per row at each screen/orientation
             (3-per-row in portrait, 5/6-per-row in landscape — see CSS). -->
        <div class="math-entry-keypad">
            <template x-for="digit in [1,2,3,4,5,6,7,8,9]" :key="digit">
                <button class="math-entry-key" @click="tapMathKey(String(digit))" x-text="digit" :disabled="mathAnswered"></button>
            </template>
            <button class="math-entry-key" @click="tapMathKey('0')" x-text="0" :disabled="mathAnswered"></button>
            <button class="math-entry-key math-entry-key-backspace" @click="backspaceMathEntry()" :disabled="mathTyped.length === 0 || mathAnswered" aria-label="Remove last digit">⌫</button>
        </div>

    </div>
</template>
