import { Rectangle } from "../objects/Rectangle.js";
import { Box } from "../objects/Box.js";
import { Player } from "../objects/Player.js";
import { Goal } from "../objects/Goal.js";
import { Circle } from "../objects/Circle.js";
import { Ball } from "../objects/Ball.js";
import { Level } from "../Level.js";

export const level1 = new Level({
    size: [1200, 1000],
    objects: [
        new Player({pos: [0, 960], size: [40, 40]}),
        new Box({pos: [300, 940], size: [60, 60], color: "orange"}),
        new Rectangle({pos: [200, 900], size: [10, 100], color: "blue"}),
        new Rectangle({pos: [500, 720], size: [500, 10], color: "green"}),
        new Rectangle({pos: [350, 520], size: [100, 10], color: "blue"}),
        new Goal({pos: [700, 300], size: [50, 50], color: "gray"}),
        new Ball({center: [100, 300], radius: 40, color: "purple"}),
    ]
});