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

        <!-- NUMBER KEYPAD -->
        <div class="math-entry-keypad">
            <template x-for="(row, r) in [[1,2,3],[4,5,6],[7,8,9]]" :key="r">
                <div class="math-entry-keypad-row">
                    <template x-for="digit in row" :key="digit">
                        <button class="math-entry-key" @click="tapMathKey(String(digit))" x-text="digit" :disabled="mathAnswered"></button>
                    </template>
                </div>
            </template>
            <div class="math-entry-keypad-row">
                <button class="math-entry-key math-entry-key-backspace" @click="backspaceMathEntry()" :disabled="mathTyped.length === 0 || mathAnswered" aria-label="Remove last digit">⌫</button>
                <button class="math-entry-key" @click="tapMathKey('0')" x-text="0" :disabled="mathAnswered"></button>
            </div>
        </div>

    </div>
</template>
