<template x-if="currentQuestion.type === 'spelling'">
    <div class="spell-container">

        <!-- LEFT (portrait: top) — the picture + the answer slots -->
        <div class="spell-left-col">
            <template x-if="currentQuestion.image">
                <img :src="currentQuestion.image" class="spell-main-image" x-on:error="currentQuestion.image = null">
            </template>

            <div class="spell-slots-row">
                <template x-for="(digit, i) in spellWord.split('')" :key="i">
                    <div class="spell-slot" :class="getSpellSlotClass(i)">
                        <span x-show="spellTyped[i] !== undefined" x-text="spellTyped[i] ? spellTyped[i].toUpperCase() : ''" class="spell-slot-letter"></span>
                    </div>
                </template>
            </div>
        </div>

        <!-- RIGHT (portrait: below) — tiles tray or keyboard -->
        <div class="spell-right-col">
            <!-- TILES TRAY (Easy tier) -->
            <template x-if="spellMode === 'tiles'">
                <div class="spell-tiles-tray">
                    <template x-for="(tile, i) in spellTiles" :key="i">
                        <button class="spell-tile" :class="getSpellTileClass(i)" @click="tapSpellTile(i)" x-text="tile.letter.toUpperCase()" :disabled="tile.used || spellAnswered"></button>
                    </template>
                    <button class="spell-backspace-btn" @click="backspaceSpell()" :disabled="spellTyped.length === 0 || spellAnswered" aria-label="Remove last letter">⌫</button>
                </div>
            </template>

            <!-- VIRTUAL KEYBOARD (Medium/Hard tier) -->
            <template x-if="spellMode === 'keyboard'">
                <div class="spell-keyboard">
                    <template x-for="(row, r) in spellKeyboardRows" :key="r">
                        <div class="spell-keyboard-row">
                            <template x-for="(key, k) in row" :key="k">
                                <button class="spell-key" @click="tapSpellKey(key)" x-text="key.toUpperCase()" :disabled="spellAnswered"></button>
                            </template>
                            <template x-if="r === spellKeyboardRows.length - 1">
                                <button class="spell-key spell-key-backspace" @click="backspaceSpell()" :disabled="spellTyped.length === 0 || spellAnswered" aria-label="Remove last letter">⌫</button>
                            </template>
                        </div>
                    </template>
                </div>
            </template>
        </div>

    </div>
</template>
