// Expo wstawia wartość tylko przy zapisie `process.env.NAZWA`; po destrukturyzacji w aplikacji jest `undefined`.
const { EXPO_PUBLIC_API_URL } = process.env;

export const apiUrl = EXPO_PUBLIC_API_URL;
