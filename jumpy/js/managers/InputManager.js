/**
 * InputManager.js
 * Verwaltet Tastatureingaben, Aktionszuweisungen (Action Mappings)
 * und bietet saubere Abfragen für gedrückte, gehaltene und losgelassene Tasten.
 */
export class InputManager {
    constructor() {
        /** @type {Map<string, boolean>} Aktueller Status aller physischen Tasten */
        this.keys = new Map();

        /** @type {Map<string, boolean>} Tasten, die genau in diesem Frame gedrückt wurden */
        this.keysJustPressed = new Map();

        /** @type {Map<string, string[]>} Mapping von Aktionsnamen auf Tastencodes */
        this.actions = new Map([
            ["moveLeft", ["ArrowLeft", "a", "A"]],
            ["moveRight", ["ArrowRight", "d", "D"]],
            ["jump", ["j", "J", " "]],
            ["reset", ["r", "R"]],
            ["togglePause", ["s", "S"]],
            ["portalBlue", ["b", "B"]],
            ["portalOrange", ["o", "O"]]
        ]);

        this.boundKeyDown = (e) => this.onKeyDown(e);
        this.boundKeyUp = (e) => this.onKeyUp(e);
        this.isListening = false;

        // Automatisch aktivieren, falls wir im Browser laufen
        if (typeof window !== "undefined") {
            this.startListening();
        }
    }

    /**
     * Startet das Lauschen auf Tastatur-Events.
     */
    startListening() {
        if (this.isListening || typeof window === "undefined") return;
        window.addEventListener("keydown", this.boundKeyDown);
        window.addEventListener("keyup", this.boundKeyUp);
        this.isListening = true;
    }

    /**
     * Stoppt das Lauschen und bereinigt Event-Listener.
     */
    stopListening() {
        if (!this.isListening || typeof window === "undefined") return;
        window.removeEventListener("keydown", this.boundKeyDown);
        window.removeEventListener("keyup", this.boundKeyUp);
        this.keys.clear();
        this.keysJustPressed.clear();
        this.isListening = false;
    }

    /**
     * @param {KeyboardEvent} e
     */
    onKeyDown(e) {
        if (!this.keys.get(e.key)) {
            this.keysJustPressed.set(e.key, true);
        }
        this.keys.set(e.key, true);
    }

    /**
     * @param {KeyboardEvent} e
     */
    onKeyUp(e) {
        this.keys.set(e.key, false);
        this.keysJustPressed.set(e.key, false);
    }

    /**
     * Registriert oder aktualisiert eine Aktion mit zugeordneten Tasten.
     * @param {string} actionName
     * @param {string[]} keyList
     */
    registerAction(actionName, keyList) {
        this.actions.set(actionName, keyList);
    }

    /**
     * Prüft, ob eine Aktion aktuell aktiv (Taste gehalten) ist.
     * @param {string} actionName
     * @returns {boolean}
     */
    isActionActive(actionName) {
        const mappedKeys = this.actions.get(actionName);
        if (!mappedKeys) return false;

        return mappedKeys.some(key => Boolean(this.keys.get(key)));
    }

    /**
     * Prüft, ob eine Aktion in genau diesem Frame erstmalig gedrückt wurde.
     * @param {string} actionName
     * @returns {boolean}
     */
    isActionJustPressed(actionName) {
        const mappedKeys = this.actions.get(actionName);
        if (!mappedKeys) return false;

        const triggered = mappedKeys.some(key => Boolean(this.keysJustPressed.get(key)));
        return triggered;
    }

    /**
     * Leert die Just-Pressed-Puffer am Ende eines Frames.
     */
    clearFramePuffers() {
        this.keysJustPressed.clear();
    }
}

// Zentrales Singleton für anwendungsweiten Zugriff
export const inputManager = new InputManager();