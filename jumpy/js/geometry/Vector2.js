/**
 * Vector2.js
 * Repräsentiert einen zweidimensionalen Vektor für Positionen,
 * Geschwindigkeiten und Richtungsberechnungen.
 */
export class Vector2 {
    /**
     * @param {number} x - X-Koordinate
     * @param {number} y - Y-Koordinate
     */
    constructor(x = 0, y = 0) {
        this.x = Number(x) || 0;
        this.y = Number(y) || 0;
    }

    /**
     * Setzt neue Werte für x und y.
     * @param {number} x
     * @param {number} y
     * @returns {Vector2} this
     */
    set(x, y) {
        this.x = Number(x) || 0;
        this.y = Number(y) || 0;
        return this;
    }

    /**
     * Erstellt eine exakte Kopie dieses Vektors.
     * @returns {Vector2}
     */
    clone() {
        return new Vector2(this.x, this.y);
    }

    /**
     * Übernimmt die Koordinaten eines anderen Vektors.
     * @param {Vector2} v
     * @returns {Vector2} this
     */
    copy(v) {
        this.x = v.x;
        this.y = v.y;
        return this;
    }

    /**
     * Addiert einen anderen Vektor zu diesem.
     * @param {Vector2} v
     * @returns {Vector2} this
     */
    add(v) {
        this.x += v.x;
        this.y += v.y;
        return this;
    }

    /**
     * Subtrahiert einen anderen Vektor von diesem.
     * @param {Vector2} v
     * @returns {Vector2} this
     */
    sub(v) {
        this.x -= v.x;
        this.y -= v.y;
        return this;
    }

    /**
     * Multipliziert den Vektor mit einem Skalar.
     * @param {number} scalar
     * @returns {Vector2} this
     */
    mult(scalar) {
        this.x *= scalar;
        this.y *= scalar;
        return this;
    }

    /**
     * Teilt den Vektor durch einen Skalar.
     * @param {number} scalar
     * @returns {Vector2} this
     */
    div(scalar) {
        if (scalar !== 0) {
            this.x /= scalar;
            this.y /= scalar;
        } else {
            this.x = 0;
            this.y = 0;
        }
        return this;
    }

    /**
     * Berechnet das Skalarprodukt mit einem anderen Vektor.
     * @param {Vector2} v
     * @returns {number}
     */
    dot(v) {
        return this.x * v.x + this.y * v.y;
    }

    /**
     * Berechnet die quadrierte Länge (performanter für Vergleiche).
     * @returns {number}
     */
    lengthSquared() {
        return this.x * this.x + this.y * this.y;
    }

    /**
     * Berechnet die euklidische Länge des Vektors.
     * @returns {number}
     */
    length() {
        return Math.sqrt(this.lengthSquared());
    }

    /**
     * Normalisiert den Vektor auf die Länge 1.
     * @returns {Vector2} this
     */
    normalize() {
        const len = this.length();
        if (len > 0) {
            this.div(len);
        }
        return this;
    }

    /**
     * Berechnet den Abstand zu einem anderen Vektor.
     * @param {Vector2} v
     * @returns {number}
     */
    distanceTo(v) {
        const dx = this.x - v.x;
        const dy = this.y - v.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    /**
     * Prüft die Gleichheit mit einem anderen Vektor unter Berücksichtigung einer Toleranz.
     * @param {Vector2} v
     * @param {number} epsilon
     * @returns {boolean}
     */
    equals(v, epsilon = 0.00001) {
        return Math.abs(this.x - v.x) <= epsilon && Math.abs(this.y - v.y) <= epsilon;
    }

    /**
     * Konvertiert den Vektor in ein [x, y]-Array für Abwärtskompatibilität.
     * @returns {number[]}
     */
    toArray() {
        return [this.x, this.y];
    }

    /**
     * Erstellt einen Vector2 aus einem Array [x, y].
     * @param {number[]} arr
     * @returns {Vector2}
     */
    static fromArray(arr) {
        return new Vector2(arr[0] || 0, arr[1] || 0);
    }
}