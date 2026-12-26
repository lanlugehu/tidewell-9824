/* Offline copy of 02-input/level.json. Tests compare parsed values. */
(function(data){
  if (typeof module === 'object') module.exports = data;
  else globalThis.WellLevel = data;
})({
  "id": "TIDEWELL-00995",
  "version": 1,
  "viewport": [
    480,
    640
  ],
  "shaft": [
    28,
    452
  ],
  "depth": 1632,
  "tickRate": 120,
  "player": {
    "spawnX": 108,
    "spawnDeck": 0,
    "halfFoot": 9,
    "maxSpeed": 235,
    "acceleration": 1700,
    "braking": 2200,
    "jumpSpeed": 485,
    "gravity": 1000,
    "maxFall": 680,
    "coyote": 10,
    "buffer": 14
  },
  "tide": {
    "start": 1591,
    "rise": 11.5,
    "amplitude": 12,
    "period": 720,
    "catchupGap": 300,
    "catchupRate": 47,
    "gateDrop": 90,
    "safeClearance": 154,
    "freezeTicks": 90
  },
  "platforms": [
    {
      "id": 0,
      "left": 52,
      "right": 190,
      "base": 1510,
      "kind": "start"
    },
    {
      "id": 1,
      "left": 212,
      "right": 324,
      "base": 1432,
      "kind": "stone"
    },
    {
      "id": 2,
      "left": 336,
      "right": 438,
      "base": 1356,
      "kind": "stone"
    },
    {
      "id": 3,
      "left": 181,
      "right": 287,
      "base": 1258,
      "kind": "lift",
      "amplitude": 30,
      "cycles": 384,
      "phase": 0
    },
    {
      "id": 4,
      "left": 50,
      "right": 166,
      "base": 1160,
      "kind": "gate",
      "bit": 1,
      "switchX": 94,
      "range": 26
    },
    {
      "id": 5,
      "left": 208,
      "right": 320,
      "base": 1084,
      "kind": "stone"
    },
    {
      "id": 6,
      "left": 322,
      "right": 434,
      "base": 1008,
      "kind": "stone"
    },
    {
      "id": 7,
      "left": 170,
      "right": 278,
      "base": 910,
      "kind": "lift",
      "amplitude": 31,
      "cycles": 420,
      "phase": 102
    },
    {
      "id": 8,
      "left": 50,
      "right": 163,
      "base": 816,
      "kind": "stone"
    },
    {
      "id": 9,
      "left": 188,
      "right": 288,
      "base": 744,
      "kind": "stone"
    },
    {
      "id": 10,
      "left": 324,
      "right": 432,
      "base": 664,
      "kind": "gate",
      "bit": 2,
      "switchX": 390,
      "range": 26
    },
    {
      "id": 11,
      "left": 200,
      "right": 300,
      "base": 590,
      "kind": "stone"
    },
    {
      "id": 12,
      "left": 48,
      "right": 168,
      "base": 510,
      "kind": "stone"
    },
    {
      "id": 13,
      "left": 176,
      "right": 283,
      "base": 360,
      "kind": "lift",
      "amplitude": 48,
      "cycles": 480,
      "phase": 0
    },
    {
      "id": 14,
      "left": 322,
      "right": 434,
      "base": 232,
      "kind": "stone"
    },
    {
      "id": 15,
      "left": 174,
      "right": 281,
      "base": 153,
      "kind": "stone"
    },
    {
      "id": 16,
      "left": 45,
      "right": 168,
      "base": 82,
      "kind": "exit",
      "doorX": 96,
      "range": 27
    }
  ],
  "cameraTop": -104
});
