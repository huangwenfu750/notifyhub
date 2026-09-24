import { createApp } from 'vue'
import App from './App.vue'
import { applyDocumentLang } from './i18n/index.js'
import './styles.css'

applyDocumentLang()
createApp(App).mount('#app')
