/**
 * ComponentProfile.js
 * Repräsentiert ein Profil vordefinierter Komponentenkombinationen.
 * Ermöglicht die konsistente und schnelle Konfiguration von Entitäten.
 */
export class ComponentProfile {
    /**
     * @param {string} name - Name des Profils (z. B. "PhysicsBody", "StaticObstacle")
     */
    constructor(name = "DefaultProfile") {
        this.name = name;
        /** @type {Array<() => import('../components/Component.js').Component>} */
        this.factories = [];
    }

    /**
     * Fügt eine Factory-Funktion hinzu, die eine neue Instanz einer Komponente erzeugt.
     * @param {() => import('../components/Component.js').Component} factory
     * @returns {ComponentProfile} this
     */
    withComponent(factory) {
        if (typeof factory === "function") {
            this.factories.push(factory);
        }
        return this;
    }

    /**
     * Wendet das Profil auf eine bestehende Entität an.
     * @param {import('../entities/Entity.js').Entity} entity
     * @returns {import('../entities/Entity.js').Entity}
     */
    applyTo(entity) {
        for (const factory of this.factories) {
            const component = factory();
            if (component) {
                entity.addComponent(component);
            }
        }
        return entity;
    }
}