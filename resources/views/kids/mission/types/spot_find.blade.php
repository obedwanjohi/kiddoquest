<template x-if="currentQuestion.type === 'spot_find'">
    <div class="spot-container">
        <div class="spot-grid">
            <template x-for="(option, i) in currentQuestion.options" :key="option.id">
                <button class="spot-tile" :class="getSpotOptionClass(i)" @click="tapSpotOption(i)" :disabled="spotAnswered">
                    <template x-if="option.image">
                        <img :src="option.image" class="spot-tile-img">
                    </template>
                    <template x-if="!option.image && option.text">
                        <span x-text="option.text" class="spot-tile-text"></span>
                    </template>
                    <span x-show="spotFoundIndices.includes(i)" class="spot-check">✓</span>
                </button>
            </template>
        </div>
        <div class="spot-progress" x-text="spotFoundIndices.length + ' / ' + spotTotalTargets + ' found'"></div>
    </div>
</template>
