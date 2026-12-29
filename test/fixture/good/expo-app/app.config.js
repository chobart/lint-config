// Plik konfiguracji Expo uruchamia Node przy buildzie, nie aplikacja: pełny dostęp do process.env.
const { APP_VARIANT } = process.env;

export default { name: APP_VARIANT === "demo" ? "Aplikacja (demo)" : "Aplikacja" };
