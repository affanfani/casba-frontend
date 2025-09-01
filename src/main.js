// Components
import App from "./App.vue";

import "@/style.scss";

// Composables
import { createApp } from "vue";
import { createVuetify } from "vuetify";
import * as components from "vuetify/components";
import * as directives from "vuetify/directives";
const vuetify = createVuetify({
  components,
  directives,
});

import Toast from "vue-toastification";
import "vue-toastification/dist/index.css";

// Plugins- has axios API and Router
import { registerPlugins } from "@/plugins";

// AWS Amplify
import { Amplify } from "aws-amplify";
import awsconfig from "./aws-exports";
import "@aws-amplify/ui-vue/styles.css";
import { Authenticator } from "@aws-amplify/ui-vue";
Amplify.configure(awsconfig);

const app = createApp(App);

app.use(Toast, {
  transition: "Vue-Toastification__bounce",
  maxToasts: 20,
  newestOnTop: true,
  closeButton: "button",
  icon: false,
});

registerPlugins(app);
app.use(vuetify);
app.use(Authenticator);
app.mount("#app");
