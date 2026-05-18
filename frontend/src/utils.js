export function generateSessionId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
        return crypto.randomUUID();
    }
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (character) => {
        const randomValue = (Math.random() * 16) | 0;
        const generatedValue = character === "x" ? randomValue : (randomValue & 0x3) | 0x8;
        return generatedValue.toString(16);
    });
}
