import App from './App.vue';
import { createApp } from 'vue';
import { createPinia } from 'pinia';
import vuetify from './plugins/vuetify';
import './assets/styles/global.css';

createApp(App).use(createPinia()).use(vuetify).mount('#app');
