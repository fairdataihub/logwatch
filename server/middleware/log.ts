export default defineEventHandler((event) => {
  // Leave out the query string: the OAuth callback carries its code there
  console.log("New request: " + getRequestURL(event).pathname);
});
