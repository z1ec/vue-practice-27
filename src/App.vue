<template>
  <div :class="['page', previewTheme]">
    <header class="hero">
      <div>
        <h1 class="hero-name">Генератор цветовых палитр</h1>
        <div class="hero-buttons">
          <button class="primary" @click="generatePalette">Случайная палитра</button>
        </div>
        <div class="controls-row">
          <div>
            <label class="inline-control">
              Количество цветов
              <select v-model.number="paletteSize">
                <option v-for="size in PALETTE_SIZES" :key="size" :value="size">
                  {{ size }}
                </option>
              </select>
            </label>
          </div>
          <div>
            <label class="inline-control">
              Формат
              <select v-model="formatMode">
                <option v-for="format in FORMATS" :key="format" :value="format">
                  {{ format.toUpperCase() }}
                </option>
              </select>
            </label>
          </div>
          <div>
            <label class="toggle-control">
              <input type="checkbox" v-model="isDarkPreview" />
              <span>Тёмный фон превью</span>
            </label>
          </div>
        </div>
      </div>
    </header>

    <main class="content">
      <section class="palette">
        <h2>Текущая палитра</h2>
        <div class="palette-strip">
          <div v-for="(color, index) in palette" :key="color.id" class="swatch-shell">
            <div class="swatch" :style="{ backgroundColor: color.hex }">
              <div class="swatch-top">
                <button class="lock" @click="toggleLock(index)" :aria-label="lockLabel(color.locked)">
                  {{ color.locked ? 'закреплено' : 'закрепить' }}
                </button>
                <button class="copy" @click="copyColor(color.hex)">⧉</button>
              </div>
            </div>
            <div class="swatch-info">
              <span class="value">{{ formatColor(color.hex) }}</span>
            </div>
          </div>
        </div>
      </section>

      <section class="preview" :class="isDarkPreview ? 'dark' : 'light'">
        <div class="preview-header">
          <div>
            <h3>Проверка контраста</h3>
          </div>
        </div>
        <div class="preview-grid">
          <div class="preview-card" :style="{ borderColor: thirdColor }">
            <h4 :style="{ color: firstColor }">Заголовок</h4>
            <p :style="{ color: neutralText }">
              Vue — JavaScript фреймворк для создания пользовательских интерфейсов. Он создан на стандартах HTML, CSS и JavaScript и предоставляет декларативную и компонентную модель программирования, которая помогает эффективно разрабатывать пользовательские интерфейсы любой сложности.
            </p>
            <button class="preview-btn" :style="buttonStyle">Кнопка действия</button>
          </div>
          <div class="preview-chip-list">
            <div
              v-for="(color, idx) in palette"
              :key="`preview-${color.id}`"
              class="chip"
              :style="{ backgroundColor: color.hex, color: chipText(color.hex) }"
            >
              {{ formatColor(color.hex) }}
              <span v-if="idx === 0" class="chip-tag">primary</span>
              <span v-else-if="idx === 1" class="chip-tag">secondary</span>
            </div>
          </div>
        </div>
      </section>
    </main>

    <div v-if="notification" class="toast">
      {{ notification }}
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { chipText, colorAt, formatColor as formatColorUtil, FORMATS, generatePalette as generatePaletteUtil, PALETTE_SIZES } from './utils/palette'
import { loadState, saveState } from './composables/usePaletteState'
import { useNotify } from './composables/useNotify'

const palette = ref([])
const paletteSize = ref(PALETTE_SIZES[1])
const formatMode = ref(FORMATS[0])
const isDarkPreview = ref(false)
const notification = ref('')
const { notify } = useNotify(notification)

const lockLabel = (locked) => (locked ? 'Разблокировать цвет' : 'Закрепить цвет')

const generatePalette = () => {
  palette.value = generatePaletteUtil(paletteSize.value, palette.value)
  notify('Новая палитра сгенерирована')
}

const toggleLock = (index) => {
  const color = palette.value[index]
  if (!color) return
  palette.value[index] = { ...color, locked: !color.locked }
}

const formatColor = (hex) => formatColorUtil(hex, formatMode.value)

const copyColor = async (hex) => {
  try {
    await navigator.clipboard.writeText(formatColor(hex))
    notify(`Скопировано: ${formatColor(hex)}`)
  } catch (e) {
    notify('Не удалось скопировать', true)
  }
}

const persist = () => {
  saveState({
    palette: palette.value,
    paletteSize: paletteSize.value,
    formatMode: formatMode.value,
    isDarkPreview: isDarkPreview.value,
  })
}

const restore = () => {
  const saved = loadState()
  if (!saved) return false
  palette.value = saved.palette || []
  paletteSize.value = saved.paletteSize || PALETTE_SIZES[1]
  formatMode.value = saved.formatMode || FORMATS[0]
  isDarkPreview.value = saved.isDarkPreview || false
  return true
}

watch([palette, paletteSize, formatMode, isDarkPreview], persist, { deep: true })

watch(paletteSize, (next) => {
  if (palette.value.length !== next) generatePalette()
})

const onFirstLoad = () => {
  const restored = restore()
  if (!restored || !palette.value.length) generatePalette()
}

onMounted(onFirstLoad)

const firstColor = computed(() => colorAt(palette.value, 0))
const thirdColor = computed(() => colorAt(palette.value, 2))

const previewTheme = computed(() => (isDarkPreview.value ? 'theme-dark' : 'theme-light'))

const neutralText = computed(() => (isDarkPreview.value ? '#f5f5f5' : '#2c2c2c'))

const buttonStyle = computed(() => ({
  backgroundColor: firstColor.value,
  color: chipText(firstColor.value),
  boxShadow: `0 10px 30px ${firstColor.value}33`,
}))
</script>
