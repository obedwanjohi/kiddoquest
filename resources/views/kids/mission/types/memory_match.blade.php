<template x-if="currentQuestion.type === 'memory_match'">
    <div class="memory-container">
        <div class="memory-grid">
            <template x-for="(card, i) in memoryCards" :key="i">
                <button class="memory-card" :class="getMemoryCardClass(i)" @click="flipMemoryCard(i)">
                    <div class="memory-card-inner">
                        <div class="memory-card-back">❓</div>
                        <div class="memory-card-front">
                            <template x-if="card.image">
                                <img :src="card.image" class="memory-card-img">
                            </template>
                            <template x-if="!card.image && card.text">
                                <span x-text="card.text" class="memory-card-text"></span>
                            </template>
                        </div>
                    </div>
                </button>
            </template>
        </div>
    </div>
</template>
