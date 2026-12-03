/**
 * Entity.js
 * Basisklasse für alle Spielobjekte und Akteure in der Spielwelt.
 * Unterstützt ein modulares Komponenten-System (Komposition).
 */
export class Entity {
    static nextId = 1;

    /**
     * @param {string} [name="Entity"] - Name der Entität
     */
    constructor(name = "Entity") {
        this.id = Entity.nextId++;
        this.name = name;
        this.tag = "Untagged";
        this.active = true;

        /** @type {Map<string, import('../components/Component.js').Component>} */
        this.components = new Map();
    }

    /**
     * Fügt eine Komponente zur Entität hinzu.
     * @param {import('../components/Component.js').Component} component
     * @returns {Entity} this
     */
    addComponent(component) {
        if (!component || !component.name) {
            console.error("Ungültige Komponente übergeben:", component);
            return this;
        }

        if (this.components.has(component.name)) {
            console.warn(`Komponente mit dem Namen "${component.name}" existiert bereits an Entität "${this.name}".`);
        }

        this.components.set(component.name, component);
        component.onAttach(this);
        return this;
    }

    /**
     * Holt eine Komponente anhand ihres Namens oder ihrer Klasse.
     * @param {string|Function} key - Name der Komponente oder Komponenten-Konstruktor
     * @returns {import('../components/Component.js').Component|null}
     */
    getComponent(key) {
        if (typeof key === "string") {
            return this.components.get(key) || null;
        }

        if (typeof key === "function") {
            for (const comp of this.components.values()) {
                if (comp instanceof key) {
                    return comp;
                }
            }
        }

        return null;
    }

    /**
     * Prüft, ob eine Komponente existiert.
     * @param {string|Function} key
     * @returns {boolean}
     */
    hasComponent(key) {
        return this.getComponent(key) !== null;
    }

    /**
     * Entfernt eine Komponente von der Entität.
     * @param {string} name
     * @returns {boolean} true wenn entfernt
     */
    removeComponent(name) {
        const comp = this.components.get(name);
        if (comp) {
            comp.onDetach();
            return this.components.delete(name);
        }
        return false;
    }

    /**
     * Aktualisiert die Entität und alle aktiven Komponenten.
     * @param {number} deltaTime
     */
    update(deltaTime) {
        if (!this.active) return;

        for (const component of this.components.values()) {
            if (component.enabled) {
                component.update(deltaTime);
            }
        }
    }

    /**
     * Rendert die Entität über alle renderfähigen Komponenten.
     * @param {CanvasRenderingContext2D} ctx
     * @param {number[]} cameraPos
     */
    render(ctx, cameraPos) {
        if (!this.active) return;

        for (const component of this.components.values()) {
            if (component.enabled) {
                component.render(ctx, cameraPos);
            }
        }
    }
}