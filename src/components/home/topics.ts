// Small chapter illustrations share the same ink and hatching as the sorting scene.
export const illustrationDefs = `<svg width="0" height="0" aria-hidden="true" style="position:absolute">
  <defs>
    <pattern id="lab-lines" width="5" height="5" patternUnits="userSpaceOnUse">
      <path d="M-1 1l2-2M0 5l5-5M4 6l2-2" stroke="#18234a" opacity=".56" stroke-width="1"/>
    </pattern>
    <pattern id="lab-fine-lines" width="3.5" height="3.5" patternUnits="userSpaceOnUse">
      <path d="M0 3.5L3.5 0" stroke="#18234a" opacity=".6" stroke-width=".85"/>
    </pattern>
  </defs>
</svg>`;

const paint = (accent:boolean) => (accent ? "is-accent" : "");
function block(x:number, y:number, w:number, h:number, accent = false, label = "") {
  const d = w * 0.4;
  return `<g class="${paint(accent)}" transform="translate(${x} ${y - h})">
    <path d="M-${w} 0v${h}l${w} ${d} ${w} -${d}v-${h}" fill="var(--face)"/>
    <path d="M-${w} 0v${h}l${w} ${d}v-${h}" fill="var(--side)"/>
    <path d="M-${w} 0v${h}l${w} ${d}v-${h}" fill="url(#lab-fine-lines)"/>
    <path d="M-${w} 0L0 -${d} ${w} 0 0 ${d}Z" fill="var(--top)"/>
    ${label ? `<text fill="var(--art-outline)" stroke="none" text-anchor="middle" font-size="15" transform="translate(${w / 2} ${d / 2 + h / 2 + 5}) skewY(-21.8)">${label}</text>` : ""}
  </g>`;
}

const line = (d:string, dashed = false) =>
  `<path class="connector" fill="none" d="${d}" ${dashed ? 'stroke-dasharray="3 5"' : ""}/>`;
const node = (x:number, y:number, accent = false, r = 10) => `<g class="${accent ? 'is-accent' : 'is-teal'}">
  <circle cx="${x + 1}" cy="${y + 3}" r="${r}" fill="var(--side)"/>
  <circle cx="${x}" cy="${y}" r="${r}" fill="var(--face)"/></g>`;
const repeat = (n:number, fn:(index:number)=>string) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const tiles = (width:number, level = 0) =>
  repeat(3, (i) =>
    repeat(3, (j) =>
      block(
        90 + (i - j) * width,
        46 + (i + j) * width * 0.4 - level * 18,
        width,
        level === 0 ? 9 : 17,
        (i === j || i + j === 3) !== (level === 1),
      ),
    ),
  );
function coin(x:number, y:number, accent = false) {
  return `<g class="${paint(accent)}" transform="translate(${x} ${y})">
    <path d="M-21 0v9a21 8 0 0 0 42 0V0" fill="var(--face)"/>
    <ellipse rx="21" ry="8" fill="var(--top)"/>
    <ellipse rx="13" ry="4.5" fill="none" stroke-width="1"/>
  </g>`;
}

const scenes = [
  // Foundations
  () =>
    block(90, 54, 27, 25) +
    block(63, 65, 27, 25) +
    block(117, 65, 27, 25) +
    block(90, 76, 27, 25) +
    block(90, 39, 27, 25, true),
  // Arrays & Strings
  () =>
    repeat(5, (i) =>
      block(140 - i * 25, 45 + i * 10 - (i === 2 ? 9 : 0), 23, 25, i === 2),
    ),
  // Linked Lists
  () =>
    line("M48 62l18-7m-8-4 8 4-4 8M111 38l18-7m-8-4 8 4-4 8") +
    block(30, 83, 20, 21) +
    block(90, 60, 20, 21, true) +
    block(150, 37, 20, 21),
  // Stacks & Queues
  () => repeat(3, (i) => block(90, 77 - i * 24, 39, 11, i === 2)),
  // Hashing
  () =>
    repeat(3, (i) => block(124 - i * 28, 63 + i * 11, 26, 22, i === 1)) +
    line(
      "M40 28L65 49m-10-1 10 1-1-10M82 15l14 21m-10-3 10 3 2-9M128 12l-5 14m-4-8 4 8 8-4",
    ) +
    node(39, 27, false, 7) +
    node(82, 15, true, 7) +
    node(128, 12, false, 7),
  // Trees
  () =>
    line("M31 79 56 47 90 16 124 47 149 79M56 47 79 79M124 47 105 79") +
    node(90, 16, true) +
    node(56, 47) +
    node(124, 47) +
    node(31, 79) +
    node(79, 79, true) +
    node(105, 79) +
    node(149, 79),
  // Heaps
  () =>
    repeat(3, (i) => block(123 - 33 * i, 68 + i * 6, 24, 22)) +
    block(105, 51, 24, 22) +
    block(74, 56, 24, 22) +
    block(90, 34, 24, 22, true),
  // Graphs
  () =>
    line("M29 42 82 15 146 36 118 79 52 77Z M29 42 118 79 82 15 52 77 146 36") +
    node(29, 42, true) +
    node(82, 15) +
    node(146, 36) +
    node(118, 79, true) +
    node(52, 77),
  // Sorting & Searching
  () =>
    repeat(5, (i) =>
      block(138 - 24 * i, 64 + i * 6, 19, 52 - i * 10, i === 0 || i === 1),
    ),
  // Greedy Algorithms
  () =>
    repeat(3, (i) => coin(53, 63 - i * 11, false)) +
    repeat(5, (i) => coin(94, 62 - i * 11, i > 2)) +
    coin(131, 75, true),
  // Backtracking
  () =>
    line("M90 16 50 50 25 79M50 50 74 79M90 16 130 50 154 79", true) +
    line("M90 16 130 50 108 79M65 71l17 17m0-17L65 88") +
    node(90, 16) +
    node(50, 50) +
    node(130, 50, true) +
    node(25, 79) +
    node(108, 79, true) +
    node(154, 79),
  // Dynamic Programming
  () => tiles(23),
  // Bits
  () =>
    repeat(4, (i) =>
      block(135 - i * 30, 46 + i * 12, 27, 29, i === 1, "1011"[i]),
    ),
  // Hard Problems
  () =>
    `<g transform="translate(0 13)">${tiles(18) + tiles(18, 1) + tiles(18, 2)}</g>`,
  // Recursion: decreasing sizes
  () => repeat(4, i => block(130-i*31, 65+i*6, 26-i*3, 52-i*11, i===2)),
  // Queue
  () => repeat(4, i => block(134-i*28, 45+i*11, 22, 24, i===3)) +
    line('M18 42l41 -16m-10 -3 10 3-5 10'),
  // Binary search tree
  () => line('M33 77 60 48 90 16 128 48 149 78M60 48 84 78') +
    [[90,16],[60,48],[128,48],[33,77],[84,78],[149,78]].map(([x,y],i)=>node(x,y,i===1||i===4)).join(''),
  // Balanced trees
  () => line('M46 54 90 17 134 54M22 81 46 54 68 81M112 81 134 54 158 81') +
    [[90,17],[46,54],[134,54],[22,81],[68,81],[112,81],[158,81]].map(([x,y],i)=>node(x,y,i===2||i===1,9)).join(''),
  // Trie
  () => line('M24 70 52 38 90 14 134 39 157 72 M52 38 80 72') +
    node(90,14,false,7) + node(52,38,true) + node(134,39) +
    ['a','e','t'].map((s,i) => block([24,80,157][i],92,17,20,i===1,s)).join(''),
  // Shortest paths
  () => line('M26 48 68 17 111 80 150 40 68 17M26 48 111 80',true) +
    line('M26 48 75 50 150 40') + node(26,48,true)+node(68,17)+node(111,80)+node(150,40,true)+node(75,50,true),
  // Spanning trees
  () => line('M28 27 77 16 147 32M28 27 44 77 128 76 147 32',true) +
    line('M77 16 28 27 87 51 147 32M44 77 87 51 128 76') +
    [[77,16],[28,27],[147,32],[44,77],[128,76],[87,51]].map(([x,y],i)=>node(x,y,i%2===1)).join(''),
  // Ordering
  () => line('M23 54 70 20 112 54 154 54 M23 54 70 82 112 54 M142 47l10 7-10 7') +
    node(23,54)+node(70,20,true)+node(70,82,true)+node(112,54)+node(160,54),
  // Components
  () => line('M25 38 65 22 50 70ZM111 28 150 51 116 77Z') +
    node(25,38,true)+node(65,22,true)+node(50,70,true)+node(111,28)+node(150,51)+node(116,77),
  // Cycle
  () => line('M23 52 66 52 120 18 150 61 102 83 66 52M81 56l-15-4 5 13') +
    node(23,52)+node(66,52,true)+node(120,18,true)+node(150,61,true)+node(102,83,true),
  // Divide and conquer
  () => line('M30 75 90 27 147 75') + block(90,40,31,20,true) +
    block(30,86,19,20)+block(147,86,19,20),
  // Strings
  () => repeat(4, i => block(135-i*30,46+i*12,27,29,i===2||i===3,'ACBA'[i])),
  // Number theory
  () => repeat(4, i => block(135-i*30,46+i*12,27,29,i===1,'7532'[i])),
  // Matrix
  () => tiles(22) + block(90,55,22,23,true),
  // Convex hull
  () => line('M23 64 44 23 122 16 158 63 91 85Z') +
    [[23,64],[44,23],[122,16],[158,63],[91,85],[85,38],[123,53],[65,60]].map(([x,y],i)=>node(x,y,i<5,7)).join(''),
  // Flow
  () => line('M23 49 70 19 116 19 156 49 116 78 70 78 23 49M70 19 116 78M95 12l11 7-11 7M95 71l11 7-11 7') +
    node(23,49,true)+node(70,19)+node(116,19)+node(156,49,true)+node(70,78)+node(116,78),
  // Range queries
  () => line('M26 79 50 48 90 19 130 48 155 79M50 48 71 79M130 48 109 79') + node(90,19)+node(50,48,true)+node(130,48) +
    repeat(4, i => block(27+42*i,93,17,20,i<2)),
  // Random permutations
  () => repeat(5, i => block(138-24*i,65+5*i,20,[24,55,28,61,45][i],i===2)),
  // Parallel branches
  () => line('M21 50 65 19H115L159 50 115 80H65ZM21 50H159') + node(21,50)+node(159,50) +
    repeat(3,i=>block(90,31+30*i,22,16,i===1)),
  // Neural net
  () => repeat(3,i=>repeat(3,j=>line('M42 '+(19+i*31)+'L96 '+(19+j*31)))) +
    repeat(3,i=>line('M96 '+(19+i*31)+'L144 50')) + repeat(3,i=>node(42,19+i*31)+node(96,19+i*31,true)) + node(144,50),
];

function renderArt(i: number) {
  return `<svg class="home-art" viewBox="0 0 180 100" aria-hidden="true" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" dir="ltr">${scenes[i]()}</svg>`;
}

export const topicArt = scenes.map((_,index) => renderArt(index));
