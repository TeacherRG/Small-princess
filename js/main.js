import { App } from './app.js';
const app = new App();
app.boot();
// Окно для автотестов: только по явному параметру адреса
if (new URLSearchParams(location.search).has('test')) window.__app = app;
