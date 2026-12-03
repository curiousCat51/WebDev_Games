import { Rectangle } from "../objects/Rectangle.js";
import { Box } from "../objects/Box.js";
import { Trampoline } from "../objects/Trampoline.js";
import { Player } from "../objects/Player.js";
import { Goal } from "../objects/Goal.js";
import { Circle } from "../objects/Circle.js";
import { Ball } from "../objects/Ball.js";
import { Level } from "../Level.js";

export const level2 = new Level({
    size: [800, 600],
    objects: [
        new Goal({pos: [125, 20], size: [50, 50], color: "gray"}),
        new Player({pos: [20, 500], size: [40, 40]}),
        new Rectangle({pos: [600, 250], size: [100, 10], color: "blue"}),
        new Trampoline({pos: [300, 150], size: [50, 5], color: "white"}),
        new Rectangle({ pos: [50, 100], size: [200, 10], color: "blue"}),
        new Box({pos: [180, 500], size: [60, 100], color: "orange"}),
        new Ball({center: [100, 300], radius: 40, color: "violet"})
    ],
});