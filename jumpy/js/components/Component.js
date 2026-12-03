/**
 * Component.js
 * Abstrakte Basisklasse für alle Komponenten im Spiel.
 * Komponenten kapseln spezifische Daten und Verhaltensweisen.
 */
export class Component {
    /**
     * @param {string} name - Eindeutiger Name oder Bezeichner der Komponente
     */
    constructor(name = "Component") {
        this.name = name;
        /** @type {import('../entities/Entity.js').Entity|null} */
        this.entity = null;
        this.enabled = true;
    }

    /**
     * Wird aufgerufen, wenn die Komponente an eine Entität angehängt wird.
     * @param {import('../entities/Entity.js').Entity} entity
     */
    onAttach(entity) {
        this.entity = entity;
    }

    /**
     * Wird aufgerufen, wenn die Komponente von einer Entität entfernt wird.
     */
    onDetach() {
        this.entity = null;
    }

    /**
     * Aktualisierungslogik der Komponente.
     * @param {number} deltaTime - Zeitdifferenz in Millisekunden
     */
    update(deltaTime) {
        // Kann in abgeleiteten Komponenten überschrieben werden
    }

    /**
     * Renderlogik der Komponente (falls vorhanden).
     * @param {CanvasRenderingContext2D} ctx
     * @param {number[]} cameraPos
     */
    render(ctx, cameraPos) {
        // Kann in abgeleiteten Komponenten überschrieben werden
    }
}