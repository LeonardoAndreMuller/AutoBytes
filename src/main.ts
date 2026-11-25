import 'vuetify/styles'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import { createVuetify } from 'vuetify'
import { VApp, VBtn, VCard, VTextField } from 'vuetify/components'

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(
  createVuetify({
    components: { VApp, VBtn, VCard, VTextField },
    theme: { defaultTheme: 'dark' },
  }),
)

app.mount('#app')
