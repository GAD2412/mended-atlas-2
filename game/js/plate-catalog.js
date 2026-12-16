// The atlas: every plate and its authored pool of differences.
// A difference lives in an ellipse `at: [cx, cy, rx, ry]` in plate pixels (1200x800).
// Its fractured look is made by one local operation on the true plate:
//   flipH / flipV  mirror the ellipse's content
//   rotate (deg)   turn it about the centre
//   scale (k)      enlarge it about the centre
//   tint {h,s,l}   hue-rotate / saturate / brightness
//   patch [dx,dy]  cover it with the picture from an offset (removes an object)
// lv: 1 easy, 2 medium, 3 hard. cat: the category shown in the journal.

export const PLATE_W = 1200;
export const PLATE_H = 800;

export const TIERS = [
  { id: 1, name: 'Tier I · The Near Coasts', startActive: 7, meterSeconds: 38 },
  { id: 2, name: 'Tier II · The Glass Interior', startActive: 8, meterSeconds: 32 },
  { id: 3, name: 'Tier III · The Deep Leaves', startActive: 9, meterSeconds: 26 },
];

const d = (id, at, op, v, cat, lv, text) => ({ id, at, op, v, cat, lv, text });

export const PLATES = [
  {
    id: 'harbour', name: 'Harbour Market at Dusk', tier: 1, image: 'plates/plate1.webp',
    blurb: 'Lanterns over the quay, the last fish sold, the bell waiting for the tide.',
    diffs: [
      d('harbour-moon', [918, 68, 30, 30], 'patch', [-110, 0], 'Gone', 2, 'The crescent moon has slipped out of the evening sky.'),
      d('harbour-lantern', [682, 108, 30, 40], 'tint', { h: 110 }, 'Colour', 1, 'The first paper lantern glows green instead of red.'),
      d('harbour-gull', [1070, 92, 55, 38], 'flipH', null, 'Mirrored', 2, 'The big gull has turned and flies the other way.'),
      d('harbour-banner', [318, 195, 36, 58], 'flipH', null, 'Mirrored', 2, 'The sun banner now swings the other way on its pole.'),
      d('harbour-cat', [500, 690, 52, 68], 'tint', { s: 0.1, l: 1.05 }, 'Colour', 1, 'The ginger harbour cat has turned smoke-grey.'),
      d('harbour-bell', [1122, 452, 48, 58], 'scale', 1.3, 'Grown', 2, 'The brass harbour bell hangs larger on its post.'),
      d('harbour-scales', [603, 560, 62, 62], 'rotate', 14, 'Turned', 2, "The merchant's balance now tips to one side."),
      d('harbour-lighthouse', [1103, 235, 24, 55], 'patch', [-60, 0], 'Gone', 2, 'The lighthouse on the far point has vanished.'),
      d('harbour-oranges', [182, 606, 36, 20], 'tint', { h: 70 }, 'Colour', 2, 'The front basket of oranges has turned green.'),
      d('harbour-kettle', [490, 395, 26, 22], 'flipH', null, 'Mirrored', 3, "The copper kettle's spout now points left."),
      d('harbour-fish', [836, 372, 18, 40], 'flipV', null, 'Turned', 3, 'The fish carved on the mooring post now dives downward.'),
      d('harbour-grapes', [75, 400, 20, 30], 'tint', { h: -160 }, 'Colour', 2, 'The hanging grapes are blue, not red-purple.'),
    ],
  },
  {
    id: 'snowbound', name: 'Snowbound Square', tier: 1, image: 'plates/plate5.webp',
    blurb: 'A winter fair under the bell tower, the fountain frozen mid-splash.',
    diffs: [
      d('snow-star', [605, 140, 22, 22], 'tint', { s: 0.2, l: 0.5 }, 'Unlit', 1, 'The star on top of the tree has gone dark.'),
      d('snow-scarf', [672, 628, 34, 40], 'tint', { h: -110 }, 'Colour', 1, "The snowman's scarf is red, not green."),
      d('snow-nose', [646, 582, 18, 12], 'scale', 1.6, 'Grown', 3, "The snowman's carrot nose has grown longer."),
      d('snow-bell', [895, 218, 24, 28], 'rotate', 25, 'Turned', 2, 'The church bell has swung to one side.'),
      d('snow-sled', [160, 712, 88, 42], 'tint', { h: 200 }, 'Colour', 1, 'The red sled is painted blue.'),
      d('snow-fox', [1088, 712, 60, 35], 'flipH', null, 'Mirrored', 2, 'The sleeping fox faces the other way.'),
      d('snow-lantern', [1147, 618, 28, 42], 'tint', { s: 0.5, l: 0.4 }, 'Unlit', 2, 'The lantern on the wall post has gone out.'),
      d('snow-stocking', [287, 498, 16, 24], 'tint', { h: 200 }, 'Colour', 3, 'One hanging stocking is blue.'),
      d('snow-basket', [355, 625, 32, 32], 'scale', 1.3, 'Grown', 2, 'The pinecone basket has grown bigger.'),
      d('snow-smoke', [282, 70, 40, 60], 'patch', [130, 0], 'Gone', 2, 'No smoke curls from the chalet chimney.'),
      d('snow-skis', [757, 655, 36, 110], 'flipH', null, 'Mirrored', 3, 'The skis lean the other way against the fence.'),
      d('snow-window', [372, 240, 14, 18], 'tint', { s: 0.4, l: 0.35 }, 'Unlit', 3, 'An upstairs chalet window has gone dark.'),
    ],
  },
  {
    id: 'glasshouse', name: 'The Glasshouse', tier: 2, image: 'plates/plate2.webp',
    blurb: 'Morning under iron and glass; a gardener tends the lily fountain.',
    diffs: [
      d('glass-bird', [895, 478, 26, 22], 'tint', { h: 170 }, 'Colour', 2, "The caged bluebird's head and breast have turned rust-red."),
      d('glass-cat', [545, 718, 72, 40], 'flipH', null, 'Mirrored', 1, 'The sleeping calico cat curls the other way.'),
      d('glass-basket', [692, 205, 38, 36], 'patch', [-90, 0], 'Gone', 1, 'The hanging fern basket has been taken down.'),
      d('glass-sunflower', [90, 402, 36, 36], 'scale', 1.35, 'Grown', 2, 'The tallest sunflower head has swollen larger.'),
      d('glass-can', [285, 545, 58, 55], 'flipH', null, 'Mirrored', 1, "The copper watering can's spout points the other way."),
      d('glass-butterfly', [1086, 485, 24, 20], 'tint', { h: 180 }, 'Colour', 2, 'The orange butterfly by the tree has turned blue.'),
      d('glass-orange', [1088, 355, 14, 14], 'patch', [0, -40], 'Gone', 3, 'One orange is missing from the little tree.'),
      d('glass-urn', [965, 668, 48, 78], 'tint', { h: -110 }, 'Colour', 1, 'The fern spilling from the cobalt urn has turned pink.'),
      d('glass-cushion', [1095, 700, 75, 32], 'tint', { h: 200 }, 'Colour', 1, "The bench cushion's red stripes are now blue."),
      d('glass-orchids', [200, 445, 45, 35], 'scale', 1.3, 'Grown', 2, 'The orchid spray has grown bigger.'),
      d('glass-window', [210, 180, 48, 42], 'tint', { h: 180 }, 'Colour', 2, 'The amber petals in the left arch window glow blue.'),
      d('glass-shears', [230, 610, 32, 14], 'flipH', null, 'Mirrored', 3, 'The garden shears on the bench face the other way.'),
    ],
  },
  {
    id: 'observatory', name: 'The Sky Observatory', tier: 2, image: 'plates/plate4.webp',
    blurb: 'An island above the clouds, a comet overhead and an airship at the pier.',
    diffs: [
      d('sky-moon', [396, 115, 46, 48], 'flipH', null, 'Mirrored', 2, 'The crescent moon opens the other way.'),
      d('sky-comet', [990, 105, 120, 55], 'flipH', null, 'Mirrored', 1, "The comet's tail now streams the other way."),
      d('sky-airship', [300, 262, 100, 48], 'tint', { h: 190 }, 'Colour', 1, "The airship's envelope is striped blue."),
      d('sky-lantern', [386, 628, 26, 45], 'tint', { s: 0.6, l: 0.42 }, 'Unlit', 2, 'The lantern on the terrace has gone dark.'),
      d('sky-crystal', [922, 650, 18, 34], 'tint', { h: 120 }, 'Colour', 2, 'The glowing crystal shines pink instead of violet-white.'),
      d('sky-teapot', [872, 658, 32, 26], 'flipH', null, 'Mirrored', 2, "The teapot's spout now points the other way."),
      d('sky-vane', [1125, 372, 50, 32], 'flipH', null, 'Mirrored', 2, 'The weathervane arrow now points west.'),
      d('sky-window', [680, 300, 16, 26], 'tint', { s: 0.4, l: 0.35 }, 'Unlit', 3, 'One arched tower window has gone dark.'),
      d('sky-telescope', [160, 505, 82, 60], 'flipH', null, 'Mirrored', 1, 'The brass telescope on the tripod points the other way.'),
      d('sky-bucket', [1022, 525, 26, 26], 'scale', 1.35, 'Grown', 3, 'The well bucket is bigger.'),
      d('sky-rock', [137, 322, 22, 24], 'patch', [0, -70], 'Gone', 2, 'A small floating rock beside the airship has vanished.'),
      d('sky-sphere', [640, 570, 62, 62], 'rotate', 30, 'Turned', 3, "The armillary sphere's rings have turned."),
    ],
  },
  {
    id: 'clockmaker', name: "The Clockmaker's Loft", tier: 3, image: 'plates/plate3.webp',
    blurb: 'Every clock in the loft keeps its own time, and the brass bird keeps watch.',
    diffs: [
      d('clock-great', [516, 236, 42, 42], 'rotate', 70, 'Turned', 2, "The great clock's hands have jumped forward."),
      d('clock-wall', [343, 86, 26, 26], 'rotate', -100, 'Turned', 2, 'The wall clock above the clockmaker shows a different hour.'),
      d('clock-tall', [935, 196, 28, 28], 'rotate', 80, 'Turned', 2, "The tall case clock's hands point to another time."),
      d('clock-pliers', [185, 205, 22, 48], 'flipV', null, 'Turned', 2, 'The pliers on the pegboard hang upside down.'),
      d('clock-lamp', [75, 640, 62, 100], 'tint', { h: 110 }, 'Colour', 1, "The oil lamp's glass is blue instead of green."),
      d('clock-hourglass', [1137, 565, 34, 85], 'flipV', null, 'Turned', 1, 'The hourglass has been flipped: the sand sits on top.'),
      d('clock-bird', [515, 548, 100, 82], 'flipH', null, 'Mirrored', 1, 'The brass songbird now faces left.'),
      d('clock-magnifier', [560, 722, 95, 40], 'flipH', null, 'Mirrored', 2, 'The magnifying glass handle now points right.'),
      d('clock-blueprint', [880, 680, 160, 80], 'tint', { h: -90 }, 'Colour', 1, 'The blueprint paper has turned green.'),
      d('clock-lantern', [215, 62, 30, 50], 'tint', { s: 0.6, l: 0.4 }, 'Unlit', 2, 'The hanging lantern by the pegboard has gone out.'),
      d('clock-jar', [762, 262, 18, 24], 'tint', { h: 180 }, 'Colour', 3, 'One jar on the shelf holds blue gears.'),
      d('clock-oilcan', [200, 390, 20, 26], 'tint', { s: 0.05, l: 1.1 }, 'Colour', 3, 'The copper oil can on the shelf is now pewter.'),
    ],
  },
  {
    id: 'sunken', name: 'The Sunken Colonnade', tier: 3, image: 'plates/plate6.webp',
    blurb: 'A drowned temple where the light falls in ribbons over spilled treasure.',
    diffs: [
      d('sea-clownfish', [1068, 642, 60, 34], 'flipH', null, 'Mirrored', 1, 'The clownfish swims the other way.'),
      d('sea-tang', [355, 388, 30, 22], 'tint', { h: 170 }, 'Colour', 2, 'One yellow tang has turned blue.'),
      d('sea-pearl', [330, 616, 13, 13], 'tint', { s: 0.3, l: 0.3 }, 'Colour', 3, "The right clam's pearl is black."),
      d('sea-jelly', [877, 388, 40, 55], 'tint', { h: -150 }, 'Colour', 1, 'The near jellyfish glows green.'),
      d('sea-trident', [1016, 455, 28, 85], 'flipV', null, 'Turned', 2, 'The trident stands upside down in its plinth.'),
      d('sea-starfish', [810, 745, 38, 38], 'rotate', 36, 'Turned', 3, 'The starfish has rolled onto another arm.'),
      d('sea-amphora', [352, 705, 72, 58], 'flipH', null, 'Mirrored', 1, 'The amphora lies the other way.'),
      d('sea-turtle', [800, 415, 34, 24], 'flipH', null, 'Mirrored', 3, 'The little sea turtle swims away from the jellyfish.'),
      d('sea-mermaid', [627, 385, 34, 85], 'flipH', null, 'Mirrored', 2, 'The mermaid statue looks the other way.'),
      d('sea-gem', [736, 612, 12, 12], 'tint', { h: 200 }, 'Colour', 3, 'The emerald in the chest is now a pink gem.'),
      d('sea-coral', [1105, 742, 90, 55], 'tint', { h: 60 }, 'Colour', 1, 'The brain coral has turned olive green.'),
      d('sea-coins', [688, 712, 45, 28], 'patch', [-95, 0], 'Gone', 2, 'The spilled gold coins have vanished from the sand.'),
    ],
  },
];

export const totalDifferences = () => PLATES.reduce((n, p) => n + p.diffs.length, 0);
