# Portal Jumpy – Architektur-Dokumentation

## Schichtenmodell

1. **Geometry (`js/geometry/`):**
   - `Vector2`, `AABB`, `CircleShape`, `Viewport`.

2. **Components (`js/components/`):**
   - `Transform`, `Collider`, `BoxCollider`, `CircleCollider`, `RigidBody`, `ShapeRenderer`.

3. **Rendering & Assets (`js/rendering/PortalRenderer.js`):**
   - Native Vektor-Grafikgenerierung im authentischen Aperture Science Design:
     - Test-Subjekt (Chell-Jumpsuit, Long Fall Boots, zielgerichtete Portal Gun).
     - Weighted Storage Cube (Metallpanzerung, Ecknieten, leuchtendes Aperture-Logo).
     - Edgeless Safety Sphere (Kugelschale mit rotierendem Energiekern).
     - Chamber Airlock / Exit (Schiebetür mit grünem EXIT-Display).
     - Aerial Faith Plate (Katapultrampe mit Hydraulik und Richtungs-Pfeilen).
     - Modulare Testkammer-Wandpaneele.

4. **Systems (`js/systems/`):**
   - `CollisionSystem`, `PhysicsSystem`, `PortalSystem`.

5. **Objects & Portal Gun (`js/objects/`):**
   - `PortalProjectile`, `Portal`, `Player`, `Box`, `Ball`, `Goal`, `Trampoline`, `Rectangle`.

6. **Levels & Loader (`js/levels/`, `js/Level.js`):**
   - Deklaratives Level-Design für Kammern 01, 02 und 03.