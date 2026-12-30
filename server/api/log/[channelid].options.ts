// Answer CORS preflights, the headers come from the route rules in nuxt.config
export default defineEventHandler((event) => sendNoContent(event));
