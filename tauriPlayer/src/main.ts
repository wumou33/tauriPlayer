import { createApp } from "vue";
import App from "./App.vue";
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'

import './assets/css/index.css'
import router from './router'
const store = createPinia()
store.use(piniaPluginPersistedstate)



const app = createApp(App);
app.use(store)
app.use(router);

app.mount("#app");
