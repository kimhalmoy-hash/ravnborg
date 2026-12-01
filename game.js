/* Ravnborg — original retro first-person game.
   Inspired by 1990s grid raycasters. All art, audio, names and maps are original.
   Not affiliated with id Software or Wolfenstein. */
(function () {
  "use strict";

  const W = 512, VIEW_H = 320, HUD_H = 64, H = VIEW_H + HUD_H;
  const TEX = 64;
  const FOG = 14;
  const PLAYER_R = 0.22;
  const MOVE_SPEED = 3.4;
  const TURN_SPEED = 2.4;
  const MOUSE_SENS = 0.0022;
  const TOUCH_TURN = 0.0055;

  const T = {
    EMPTY: 0, STONE: 1, MOSS: 2, WOOD: 3, IRON: 4, CARVED: 5, BANNER: 6, ICE: 7,
    DOOR: 10, DOOR_B: 11, DOOR_S: 12, DOOR_G: 13, SECRET: 20, EXIT: 30
  };

  const I18N = {
    no: {
      subtitle: "Nattens festning",
      story: "Du er nattvakten som sendes inn i den forlatte festningen Ravnborg. De gamle vaktene vandrer ennå i steinhallene. Finn nøklene, åpne portene, og ta heisen videre ned.",
      start: "Start spill", help: "Slik spiller du", credit: "Et originalt retro-spill i 90-tallsstil. Ikke tilknyttet andre spill eller studioer.",
      helpTitle: "Slik spiller du", back: "Tilbake", paused: "Pause", resume: "Fortsett",
      mute: "Lyd av", unmute: "Lyd på", quit: "Til tittel", continue: "Fortsett",
      winTitle: "Festningen er din", playAgain: "Spill igjen", deadTitle: "Du falt", retry: "Prøv igjen",
      rotate: "Snu telefonen liggende for å spille",
      helpBody: "<b>PC</b><br>Gå: WASD eller piltaster. Snu: mus (klikk for å låse pekeren) eller venstre/høyre piltast. Skyt: museklikk eller mellomrom. Åpne dør / hemmelig vegg: E. Våpen: 1 seax, 2 pistol, 3 maskingevær. Pause: Esc eller P.<br><br><b>Mobil</b><br>Venstre styrespak for å gå. Sveip på høyre side for å snu. SKYT og ÅPNE-knappene til høyre. Liggende skjerm anbefales. FS er fullskjerm.<br><br><b>Mål</b><br>Rydd hallene, samle nøkler til låste dører, finn hemmelige skyvevegger, og ta heisen til neste etasje. Tre våpen: seax (nærkamp), pistol og maskingevær. Bandasjer og krutt fyller helse og ammunisjon.",
      levelNames: ["Ytre port", "Sølvhallene", "Ravnkammeret"],
      elevator: "Heisen går",
      elevatorBody: "Etasje fullført. Poeng: {score}. Neste: {next}.",
      winBody: "Skyggene slipper taket. Du kom gjennom alle tre etasjene. Poeng: {score}.",
      deadBody: "Steinhallene tok deg. Poeng: {score}.",
      floor: "ETASJE", health: "HELSE", ammo: "AMMO", score: "POENG",
      use: "ÅPNE", fire: "SKYT",
      needKey: "Du trenger en nøkkel.",
      foundKey: "Nøkkel plukket opp.",
      foundSecret: "Hemmelig vegg!",
      foundMg: "Maskingevær!",
      foundHealth: "Bandasje +{n}",
      foundAmmo: "Krutt +{n}"
    },
    en: {
      subtitle: "The Night Fortress",
      story: "You are the night watch sent into the abandoned fortress of Ravnborg. The old sentries still walk its stone halls. Find the keys, open the gates, and take the lift deeper in.",
      start: "Start game", help: "How to play", credit: "An original retro game in 1990s style. Not affiliated with any other game or studio.",
      helpTitle: "How to play", back: "Back", paused: "Paused", resume: "Resume",
      mute: "Mute", unmute: "Unmute", quit: "Title screen", continue: "Continue",
      winTitle: "The fortress is yours", playAgain: "Play again", deadTitle: "You fell", retry: "Try again",
      rotate: "Turn your phone sideways to play",
      helpBody: "<b>PC</b><br>Move: WASD or arrow keys. Turn: mouse (click to lock pointer) or left/right arrows. Shoot: click or space. Open door / secret wall: E. Weapons: 1 seax, 2 pistol, 3 machine gun. Pause: Esc or P.<br><br><b>Mobile</b><br>Left stick to move. Swipe the right side to turn. FIRE and OPEN buttons on the right. Landscape is recommended. FS is fullscreen.<br><br><b>Goal</b><br>Clear the halls, collect keys for locked doors, find secret sliding walls, and take the lift to the next floor. Three weapons: seax (melee), pistol and machine gun. Bandages and powder refill health and ammo.",
      levelNames: ["Outer Gate", "The Silver Halls", "The Raven Chamber"],
      elevator: "The lift moves",
      elevatorBody: "Floor cleared. Score: {score}. Next: {next}.",
      winBody: "The shadows let go. You made it through all three floors. Score: {score}.",
      deadBody: "The stone halls took you. Score: {score}.",
      floor: "FLOOR", health: "HEALTH", ammo: "AMMO", score: "SCORE",
      use: "OPEN", fire: "FIRE",
      needKey: "You need a key.",
      foundKey: "Key picked up.",
      foundSecret: "Secret wall!",
      foundMg: "Machine gun!",
      foundHealth: "Bandage +{n}",
      foundAmmo: "Powder +{n}"
    }
  };

  /* Map chars:
     # stone  % moss  = wood  + iron  @ carved  & banner  ~ ice
     D door   B bronze lock  S silver lock  G gold lock
     * secret   X exit/lift
     P player start
     1 2 3 enemies
     h health  H big health  a ammo  m machine gun
     b s g keys
     c crate  k candlestick (decor)
  */
  const LEVELS = [
    {
      nameKey: 0,
      map: [
        "#########################",
        "#P......#.....a....#....#",
        "#.#####.#.########.#.##.#",
        "#.#...#.#.#......#.#.#..#",
        "#.#.#.#.#.#.####.#.#.#.##",
        "#...#.....#.#h...#...#..#",
        "#####D#####.#.##.#####D.#",
        "#....1....#.#..#....1...#",
        "#.a.......#.#h.#........#",
        "#.......###D####........#",
        "#.###................##.#",
        "#.#*#....c....c......#h.#",
        "#.#.#.##############.#..#",
        "#.#.......1..........#D##",
        "#.########D############.#",
        "#..........b...2........#",
        "#.######+######+#######.#",
        "#.#...................#.#",
        "#.#..h..a......c......#.#",
        "#B#...................#X#",
        "#########################"
      ]
    },
    {
      nameKey: 1,
      map: [
        "##############################",
        "#P....#..........#...........#",
        "#.###.#.########.#.#########.#",
        "#.#...#.#......#.#.#.......#.#",
        "#.#.###.#.####.#.#.#.#####.#.#",
        "#.#.....#.#h.a.#.#.#.#...#.#.#",
        "#.#######.#.##.#D#.#.#.#.#.#.#",
        "#....1....#..#.....#.#.#.#...#",
        "####D##########.######.#.#####",
        "#.........#....1.....#.#.....#",
        "#.#######.#.########.#.#####.#",
        "#.#.....#.#.#......#.#.....#.#",
        "#.#.###.#.#.#.m.c..#D#.###.#.#",
        "#.#.#h#.#.#.#......#.#.#a#...#",
        "#.#.#.#.#.#.########.#.#####.#",
        "#.....#.#..............2.....#",
        "#####D#.#.####################",
        "#.....#.#.#......b...........#",
        "#.###.#.#.#.######+#########.#",
        "#.#...#...#.#..............#.#",
        "#.#.#######.#.##.#########.#.#",
        "#.#....1....#..#.#....h..#...#",
        "#.###########D##.#.#####.###.#",
        "#..............#.#...........#",
        "#*##############B###########X#",
        "#.....a....H.........3...a...#",
        "#............................#",
        "##############################"
      ]
    },
    {
      nameKey: 2,
      map: [
        "##############################",
        "#P~~~~#........#~~~~~~#~~~~~~#",
        "#~####~.######~#~####~#~####~#",
        "#~~~~#~#~~~~~~#~#~~~~#~#~~~~##",
        "#####D########D#######D#######",
        "#....1....#....2....#....1...#",
        "#.a.......#...h.....#......a.#",
        "#.......@#@.......@#@........#",
        "####D#####D#########D#####D###",
        "#........#....c....#.........#",
        "#.######.#.&#####&.#.#######.#",
        "#.#....#.#.#..m..#.#.#....h#.#",
        "#.#.##.#.#.#..c..#.#.#.##..#.#",
        "#.#h.#.#.#.#.....#.#.#..#..#.#",
        "#.#..#...#D#######D#....#..#.#",
        "#.#..#.................##..#.#",
        "#....#...2..........2......#.#",
        "###B##+###############+###D#.#",
        "#....#....b..............#...#",
        "#.##.#.#################.#.#.#",
        "#.##.#.#~~~#~~~~~#~~~#.#.#.#.#",
        "#....#.#~h~#~~3~~#~a~#.#...#.#",
        "######D#~~~#~~~~~#~~~#D#####.#",
        "#......#...................G.#",
        "#*#####&###################+X#",
        "#........H....3......g.......#",
        "#..c......................c..#",
        "##############################"
      ]
    }
  ];

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d", { alpha: false });
  const imgData = ctx.createImageData(W, H);
  const buf32 = new Uint32Array(imgData.data.buffer);
  const zbuf = new Float32Array(W);

  let lang = "no";
  let muted = false;
  let mode = "title";
  let levelIndex = 0;
  let grid = [];
  let mapW = 0, mapH = 0;
  let doors = [];
  let secrets = [];
  let enemies = [];
  let items = [];
  let decors = [];
  let player = null;
  let keysHeld = Object.create(null);
  let mouseDx = 0;
  let shooting = false;
  let score = 0;
  let message = "";
  let messageT = 0;
  let hurtFlash = 0;
  let walkPhase = 0;
  let lastT = 0;
  let audio = null;
  let touchMoveX = 0, touchMoveY = 0;
  let fireHeld = false;
  let useHeld = false;
  let useLatched = false;
  const pointer = { lookId: null, lastX: 0, joyId: null };

  const CHAR_TILE = {
    "#": T.STONE, "%": T.MOSS, "=": T.WOOD, "+": T.IRON,
    "@": T.CARVED, "&": T.BANNER, "~": T.ICE,
    "D": T.DOOR, "B": T.DOOR_B, "S": T.DOOR_S, "G": T.DOOR_G,
    "*": T.SECRET, "X": T.EXIT
  };

  function t(key) { return I18N[lang][key]; }
  function fmt(s, vars) {
    return s.replace(/\{(\w+)\}/g, (_, k) => vars[k] != null ? vars[k] : "");
  }
  function applyLang() {
    document.documentElement.lang = lang === "no" ? "no" : "en";
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.getAttribute("data-i18n");
      if (I18N[lang][k]) el.innerHTML = I18N[lang][k];
    });
    const helpBody = document.getElementById("help-body");
    if (helpBody) helpBody.innerHTML = t("helpBody");
    const other = lang === "no" ? "English" : "Norsk";
    const b1 = document.getElementById("btn-lang");
    const b2 = document.getElementById("btn-lang-2");
    if (b1) b1.textContent = other;
    if (b2) b2.textContent = other;
    const mute = document.getElementById("btn-mute");
    if (mute) mute.textContent = muted ? t("unmute") : t("mute");
    const use = document.getElementById("btn-use");
    const fire = document.getElementById("btn-fire");
    if (use) use.textContent = t("use");
    if (fire) fire.textContent = t("fire");
  }
  function toggleLang() {
    lang = lang === "no" ? "en" : "no";
    applyLang();
  }
  function showOverlay(id) {
    ["title", "help", "pause", "levelup", "win", "dead"].forEach((k) => {
      const el = document.getElementById(k);
      if (el) el.classList.toggle("hidden", k !== id);
    });
  }
  function hideOverlays() {
    ["title", "help", "pause", "levelup", "win", "dead"].forEach((k) => {
      const el = document.getElementById(k);
      if (el) el.classList.add("hidden");
    });
  }

  function hash(x, y) {
    let n = (x * 374761393 + y * 668265263) | 0;
    n = (n ^ (n >>> 13)) * 1274126177;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t0) { return a + (b - a) * t0; }
  function pack(r, g, b, a) {
    if (a == null) a = 255;
    return (a << 24) | (b << 16) | (g << 8) | r;
  }

  function makeTex(fn) {
    const data = new Uint32Array(TEX * TEX);
    for (let y = 0; y < TEX; y++) {
      for (let x = 0; x < TEX; x++) {
        const c = fn(x, y);
        data[y * TEX + x] = pack(c[0], c[1], c[2], c[3] == null ? 255 : c[3]);
      }
    }
    return data;
  }
  function makeSprite(size, fn) {
    const data = new Uint32Array(size * size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const c = fn(x, y, size) || [0, 0, 0, 0];
        data[y * size + x] = pack(c[0], c[1], c[2], c[3] == null ? 0 : c[3]);
      }
    }
    return { data, size };
  }

  const textures = [];
  const sprites = {};

  function brick(x, y, base, mortar, bw, bh) {
    const row = Math.floor(y / bh);
    const off = (row % 2) * (bw >> 1);
    const bx = Math.floor((x + off) / bw);
    const lx = (x + off) % bw;
    const ly = y % bh;
    const isM = lx === 0 || ly === 0;
    const n = hash(bx, row) * 18 - 9;
    if (isM) return mortar;
    return [
      clamp(base[0] + n, 0, 255),
      clamp(base[1] + n, 0, 255),
      clamp(base[2] + n, 0, 255)
    ];
  }

  function buildTextures() {
    textures[T.STONE] = makeTex((x, y) => brick(x, y, [72, 66, 58], [28, 26, 24], 16, 8));
    textures[T.MOSS] = makeTex((x, y) => {
      const c = brick(x, y, [62, 70, 54], [24, 28, 22], 16, 8);
      if (hash(x, y) > 0.82) return [46, 86, 44];
      if (hash(x + 3, y * 2) > 0.9) return [34, 58, 32];
      return c;
    });
    textures[T.WOOD] = makeTex((x, y) => {
      const grain = Math.sin(x * 0.7 + Math.sin(y * 0.2) * 2) * 8;
      const n = hash(x, Math.floor(y / 3)) * 14;
      const knot = Math.hypot(x - 40, y - 22) < 5 ? 20 : 0;
      return [clamp(86 + grain - n - knot, 20, 160), clamp(54 + grain * 0.5 - n, 10, 110), clamp(32 - n, 8, 80)];
    });
    textures[T.IRON] = makeTex((x, y) => {
      const px = x % 32, py = y % 32;
      const panel = (px < 2 || py < 2 || px > 29 || py > 29);
      const rivet = (px === 4 || px === 27) && (py === 4 || py === 27);
      const n = hash(x, y) * 16;
      if (rivet) return [180, 176, 168];
      if (panel) return [28, 30, 34];
      return [58 + n, 62 + n, 70 + n];
    });
    textures[T.CARVED] = makeTex((x, y) => {
      const base = brick(x, y, [68, 62, 54], [26, 24, 22], 16, 8);
      const cx = x - 32, cy = y - 28;
      const wing = Math.abs(cy + Math.abs(cx) * 0.45 - 4) < 2.2 && Math.abs(cx) > 6 && Math.abs(cx) < 26 && cy < 10;
      const body = Math.abs(cx) < 6 && cy > -8 && cy < 18;
      const head = Math.hypot(cx - 7, cy + 10) < 5;
      const beak = cy + 10 > -1 && cy + 10 < 3 && cx > 10 && cx < 18;
      const eye = Math.hypot(cx - 8, cy + 11) < 1.3;
      if (eye) return [232, 180, 76];
      if (wing || body || head || beak) return [28, 24, 20];
      return base;
    });
    textures[T.BANNER] = makeTex((x, y) => {
      const fold = Math.sin(x / 64 * Math.PI) * 16;
      const cloth = y < 4 || y > 60 || x < 6 || x > 57;
      const diamond = Math.abs(x - 32) + Math.abs(y - 30) < 12;
      const diamondIn = Math.abs(x - 32) + Math.abs(y - 30) < 6;
      const chev = Math.abs((y - 48) - Math.abs(x - 32) * 0.5) < 1.5 && y > 40 && y < 56;
      if (cloth) return [40, 32, 22];
      if (diamondIn) return [30, 70, 72];
      if (diamond || chev) return [212, 176, 80];
      return [clamp(22 + fold, 10, 60), clamp(52 + fold, 20, 90), clamp(56 + fold, 24, 96)];
    });
    textures[T.ICE] = makeTex((x, y) => {
      const base = brick(x, y, [70, 86, 96], [36, 44, 52], 16, 10);
      const crack = (Math.abs((x * 1.4 + y * 0.6) % 17 - 8) < 0.7) || (Math.abs((x * 0.5 + y) % 23 - 11) < 0.6);
      if (crack && hash(x, y) > 0.4) return [190, 210, 220];
      if (hash(x * 2, y) > 0.93) return [200, 220, 230];
      return [base[0] + 10, base[1] + 16, base[2] + 22];
    });
    textures[8] = makeTex((x, y) => {
      const plank = Math.floor(x / 10);
      const n = hash(plank, y) * 12;
      const band = (y > 10 && y < 14) || (y > 50 && y < 54);
      const handle = Math.hypot(x - 50, y - 32) < 4;
      if (handle) return [200, 170, 70];
      if (band) return [48, 48, 52];
      return [92 - n + (x % 10 === 0 ? -20 : 0), 58 - n, 32];
    });
    textures[9] = makeTex((x, y) => {
      const plank = Math.floor(x / 10);
      const n = hash(plank, y) * 12;
      const band = (y > 8 && y < 16) || (y > 48 && y < 56);
      const lock = Math.abs(x - 32) < 6 && Math.abs(y - 32) < 8;
      if (lock) return [180, 130, 40];
      if (band) return [140, 108, 42];
      return [70 - n, 46 - n, 28];
    });
    textures[14] = makeTex((x, y) => {
      const g = x % 8 === 0 || y % 8 === 0;
      const n = hash(x, y) * 20;
      if (g) return [20, 22, 24];
      return [40 + n, 70 + n * 0.5, 64 + n];
    });
  }

  function enemySprite(kind, frame) {
    return makeSprite(64, (x, y) => {
      if (frame === 4) {
        const body = y > 44 && y < 58 && x > 8 && x < 56;
        const head = Math.hypot(x - 50, y - 50) < 7;
        if (head) return kind === 3 ? [40, 30, 50] : [40, 36, 32];
        if (body) return kind === 2 ? [48, 50, 56] : [24, 28, 32];
        return null;
      }
      const bob = frame === 1 ? ((x + y) % 2 === 0 ? 1 : 0) : 0;
      const yy = y - bob;
      const cx = 32;
      const legL = x > 24 && x < 30 && yy > 44 && yy < 62;
      const legR = x > 34 && x < 40 && yy > 44 && yy < 62;
      const boot = (legL || legR) && yy > 58;
      const torso = Math.abs(x - cx) < (kind === 2 ? 11 : 9) && yy > 22 && yy < 46;
      const cloak = kind !== 2 && Math.abs(x - cx) < 13 && yy > 24 && yy < 50 && Math.abs(x - cx) > 8;
      const head = Math.hypot(x - cx, yy - 16) < 8;
      const helmCrest = Math.abs(x - cx) < 2 && yy > 4 && yy < 12;
      const visor = Math.abs(x - cx) < 6 && yy > 14 && yy < 18;
      const eyeL = Math.hypot(x - (cx - 3), yy - 16) < 1.4;
      const eyeR = Math.hypot(x - (cx + 3), yy - 16) < 1.4;
      let wep = false;
      if (frame === 2) wep = x > 38 && x < 60 && Math.abs(yy - 28) < 2;
      else wep = x > 40 && x < 46 && yy > 20 && yy < 48;
      const arm = Math.abs(x - (cx + (frame === 2 ? 10 : 12))) < 3 && yy > 24 && yy < 36;
      let col = null;
      const pal = kind === 3
        ? { body: [48, 32, 70], cloak: [28, 16, 44], helm: [30, 24, 40], eye: [180, 80, 220] }
        : kind === 2
          ? { body: [70, 74, 82], cloak: [50, 52, 60], helm: [88, 86, 80], eye: [232, 180, 76] }
          : { body: [36, 42, 46], cloak: [18, 22, 26], helm: [42, 40, 38], eye: [232, 160, 50] };
      if (boot) col = [20, 18, 16];
      else if (legL || legR) col = pal.body;
      else if (cloak) col = pal.cloak;
      else if (torso) col = pal.body;
      else if (arm || wep) col = kind === 2 ? [90, 90, 96] : [50, 48, 44];
      else if (eyeL || eyeR) col = frame === 3 ? [220, 60, 40] : pal.eye;
      else if (visor) col = [16, 16, 18];
      else if (helmCrest && kind !== 1) col = [232, 180, 76];
      else if (head) col = pal.helm;
      if (col && frame === 3) {
        col = [clamp(col[0] + 40, 0, 255), clamp(col[1] - 10, 0, 255), clamp(col[2] - 10, 0, 255)];
      }
      return col ? [col[0], col[1], col[2], 255] : null;
    });
  }

  function buildSprites() {
    sprites.enemy = {
      1: [0, 1, 2, 3, 4].map((f) => enemySprite(1, f)),
      2: [0, 1, 2, 3, 4].map((f) => enemySprite(2, f)),
      3: [0, 1, 2, 3, 4].map((f) => enemySprite(3, f))
    };
    sprites.health = makeSprite(64, (x, y) => {
      const flask = Math.abs(x - 32) < 8 + (y > 36 ? 2 : 0) && y > 18 && y < 54;
      const neck = Math.abs(x - 32) < 4 && y > 12 && y < 20;
      const cap = Math.abs(x - 32) < 6 && y > 8 && y < 13;
      const crossH = Math.abs(y - 36) < 2 && Math.abs(x - 32) < 6;
      const crossV = Math.abs(x - 32) < 2 && Math.abs(y - 36) < 6;
      if (cap) return [180, 160, 80, 255];
      if (neck) return [160, 200, 200, 255];
      if (crossH || crossV) return [240, 240, 230, 255];
      if (flask) return [160, 40, 44, 255];
      return null;
    });
    sprites.healthBig = makeSprite(64, (x, y) => {
      const bag = Math.abs(x - 32) < 14 && y > 20 && y < 54;
      const strap = Math.abs(x - 32) < 3 && y > 10 && y < 22;
      const crossH = Math.abs(y - 36) < 2 && Math.abs(x - 32) < 8;
      const crossV = Math.abs(x - 32) < 2 && Math.abs(y - 36) < 8;
      if (strap) return [90, 70, 40, 255];
      if (crossH || crossV) return [240, 230, 220, 255];
      if (bag) return [140, 36, 36, 255];
      return null;
    });
    sprites.ammo = makeSprite(64, (x, y) => {
      const pouch = Math.abs(x - 32) < 12 && y > 24 && y < 54 && (y - 24) * 0.3 + Math.abs(x - 32) < 14;
      const flap = Math.abs(x - 32) < 12 && y > 20 && y < 28;
      const buckle = Math.hypot(x - 32, y - 26) < 2.5;
      if (buckle) return [212, 176, 80, 255];
      if (flap) return [70, 50, 28, 255];
      if (pouch) return [92, 68, 36, 255];
      return null;
    });
    sprites.mg = makeSprite(64, (x, y) => {
      const body = x > 10 && x < 54 && Math.abs(y - 30) < 5;
      const barrel = x > 40 && x < 60 && Math.abs(y - 30) < 2;
      const mag = x > 24 && x < 34 && y > 32 && y < 48;
      const stock = x > 6 && x < 16 && Math.abs(y - 32) < 6;
      const grip = x > 18 && x < 24 && y > 32 && y < 44;
      if (barrel || body) return [50, 52, 56, 255];
      if (mag || stock || grip) return [36, 32, 28, 255];
      return null;
    });
    function keySprite(col) {
      return makeSprite(64, (x, y) => {
        const ring = Math.abs(Math.hypot(x - 24, y - 32) - 8) < 2;
        const shaft = x > 30 && x < 54 && Math.abs(y - 32) < 2;
        const bit1 = x > 48 && x < 54 && y > 32 && y < 42;
        const bit2 = x > 42 && x < 46 && y > 32 && y < 38;
        if (ring || shaft || bit1 || bit2) return [col[0], col[1], col[2], 255];
        return null;
      });
    }
    sprites.keyB = keySprite([196, 132, 48]);
    sprites.keyS = keySprite([196, 200, 210]);
    sprites.keyG = keySprite([220, 184, 64]);
    sprites.crate = makeSprite(64, (x, y) => {
      if (y < 20 || y > 58 || x < 10 || x > 54) return null;
      const edge = x === 10 || x === 54 || y === 20 || y === 58 || Math.abs(x - 32) < 1 || Math.abs(y - 39) < 1;
      const n = hash(x, y) * 16;
      if (edge) return [40, 28, 16, 255];
      return [120 - n, 86 - n, 48, 255];
    });
    sprites.candle = makeSprite(64, (x, y) => {
      const stand = Math.abs(x - 32) < 2 && y > 28 && y < 58;
      const base = Math.abs(x - 32) < 8 && y > 54 && y < 60;
      const flame = Math.hypot(x - 32, y - 22) < 4 + (y < 20 ? 1 : 0) && y < 28;
      const wick = Math.abs(x - 32) < 1 && y > 26 && y < 30;
      if (flame) return [255, y < 20 ? 220 : 140, 40, 255];
      if (wick) return [30, 20, 10, 255];
      if (stand || base) return [70, 64, 58, 255];
      return null;
    });
    sprites.wep = [];
    sprites.wep[0] = makeSprite(128, (x, y) => {
      const hand = Math.hypot(x - 86, y - 100) < 22 && y > 80;
      const finger = x > 64 && x < 100 && y > 86 && y < 110 && (y - 86) > (100 - x) * 0.15;
      const grip = x > 70 && x < 90 && y > 70 && y < 96;
      const guard = x > 60 && x < 100 && y > 66 && y < 72;
      const blade = x > 20 && x < 78 && Math.abs(y - (58 - (78 - x) * 0.08)) < 5 && y < 72;
      const edge = blade && (y < 56 - (78 - x) * 0.08);
      if (edge) return [210, 214, 220, 255];
      if (blade) return [150, 154, 160, 255];
      if (guard) return [180, 150, 60, 255];
      if (grip) return [70, 44, 28, 255];
      if (hand || finger) return [168, 120, 88, 255];
      return null;
    });
    sprites.wep[1] = makeSprite(128, (x, y) => {
      const hand = Math.hypot(x - 70, y - 104) < 20 && y > 86;
      const grip = x > 58 && x < 78 && y > 78 && y < 112;
      const body = x > 48 && x < 100 && y > 62 && y < 82;
      const barrel = x > 96 && x < 124 && Math.abs(y - 70) < 5;
      const hammer = x > 52 && x < 62 && y > 54 && y < 66;
      const trigger = Math.abs(x - 70) < 4 && y > 80 && y < 90;
      if (barrel || body) return [48, 50, 54, 255];
      if (hammer || trigger) return [30, 30, 32, 255];
      if (grip) return [62, 40, 28, 255];
      if (hand) return [168, 120, 88, 255];
      return null;
    });
    sprites.wep[2] = makeSprite(128, (x, y) => {
      const handF = Math.hypot(x - 96, y - 90) < 16 && y > 78;
      const handB = Math.hypot(x - 52, y - 108) < 18 && y > 92;
      const body = x > 28 && x < 108 && Math.abs(y - 64) < 8;
      const barrel = x > 100 && x < 126 && Math.abs(y - 62) < 3;
      const jacket = x > 86 && x < 112 && Math.abs(y - 62) < 6 && (x + y) % 3 === 0;
      const mag = x > 60 && x < 78 && y > 70 && y < 100;
      const stock = x > 16 && x < 36 && Math.abs(y - 70) < 10;
      const grip = x > 44 && x < 58 && y > 70 && y < 96;
      if (jacket) return [70, 72, 76, 255];
      if (barrel || body) return [42, 44, 48, 255];
      if (mag || stock || grip) return [40, 32, 24, 255];
      if (handF || handB) return [168, 120, 88, 255];
      return null;
    });
    sprites.faces = [];
    for (let band = 0; band < 5; band++) {
      sprites.faces[band] = [];
      for (let expr = 0; expr < 3; expr++) {
        sprites.faces[band][expr] = makeSprite(64, (x, y) => {
          const bruise = band * 18;
          const skin = [clamp(190 - bruise, 60, 210), clamp(140 - bruise * 0.8, 40, 160), clamp(100 - bruise * 0.5, 30, 120)];
          const hair = [28, 24, 22];
          const brow = [40, 32, 28];
          const eyeOpen = expr !== 1 || (x < 32);
          const mouthPain = expr === 1;
          const mouthGrin = expr === 2 && band < 3;
          if (y < 8 || y > 60 || x < 8 || x > 55) return [20, 18, 16, 255];
          const inHead = Math.hypot((x - 32) / 22, (y - 34) / 26) < 1;
          if (!inHead) return [24, 22, 20, 255];
          const inHair = y < 20 + Math.sin(x * 0.4) * 2;
          const beard = band > 0 && y > 46 && Math.abs(x - 32) < 16;
          const eyeL = Math.hypot(x - 24, y - 30) < 3.2;
          const eyeR = Math.hypot(x - 40, y - 30) < 3.2;
          const pupilL = Math.hypot(x - 24, y - 30) < 1.3;
          const pupilR = Math.hypot(x - 40, y - 30) < 1.3;
          const browL = Math.abs(y - (26 - (band > 2 ? 1 : 0) - (expr === 1 ? 2 : 0))) < 1.2 && x > 19 && x < 29;
          const browR = Math.abs(y - (26 - (band > 2 ? 1 : 0) - (expr === 1 ? 2 : 0))) < 1.2 && x > 35 && x < 45;
          const mouth = mouthGrin
            ? (Math.abs(y - 50) < 2 && Math.abs(x - 32) < 8 && (y > 49 || Math.abs(x - 32) > 5))
            : mouthPain
              ? (Math.hypot((x - 32) / 5, (y - 50) / 3) < 1)
              : (Math.abs(y - 48) < 1 && Math.abs(x - 32) < 6);
          if (inHair) return [hair[0], hair[1], hair[2], 255];
          if (browL || browR) return [brow[0], brow[1], brow[2], 255];
          if (eyeL || eyeR) {
            if (!eyeOpen) return [skin[0], skin[1], skin[2], 255];
            if (pupilL || pupilR) return [20, 16, 12, 255];
            return [240, 236, 228, 255];
          }
          if (mouth) return [80, 30, 30, 255];
          if (beard) return [36, 30, 26, 255];
          if (band > 2 && Math.abs((x - 38) - (y - 34) * 0.4) < 1 && y > 32 && y < 44) return [120, 40, 40, 255];
          return [skin[0], skin[1], skin[2], 255];
        });
      }
    }
  }

  function ensureAudio() {
    if (audio) return audio;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    const ac = new AC();
    const master = ac.createGain();
    master.gain.value = 0.22;
    master.connect(ac.destination);
    audio = { ac, master, stepT: 0 };
    return audio;
  }
  function beep(freq, dur, type, vol, slide) {
    if (muted) return;
    const a = ensureAudio();
    if (!a || a.ac.state === "suspended") return;
    const t0 = a.ac.currentTime;
    const o = a.ac.createOscillator();
    const g = a.ac.createGain();
    o.type = type || "square";
    o.frequency.setValueAtTime(freq, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, slide), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.2, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(a.master);
    o.start(t0); o.stop(t0 + dur + 0.02);
  }
  function noiseBurst(dur, vol, lpf) {
    if (muted) return;
    const a = ensureAudio();
    if (!a || a.ac.state === "suspended") return;
    const n = a.ac.createBuffer(1, Math.floor(a.ac.sampleRate * dur), a.ac.sampleRate);
    const d = n.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const src = a.ac.createBufferSource();
    src.buffer = n;
    const f = a.ac.createBiquadFilter();
    f.type = "lowpass"; f.frequency.value = lpf || 1800;
    const g = a.ac.createGain();
    const t0 = a.ac.currentTime;
    g.gain.setValueAtTime(vol || 0.3, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(a.master);
    src.start();
  }
  const SFX = {
    pistol: () => { noiseBurst(0.12, 0.4, 2200); beep(140, 0.08, "square", 0.08, 70); },
    mg: () => { noiseBurst(0.07, 0.32, 2600); beep(180, 0.05, "square", 0.06, 80); },
    knife: () => beep(220, 0.1, "sawtooth", 0.12, 90),
    hit: () => beep(90, 0.08, "square", 0.15, 50),
    hurt: () => { beep(160, 0.18, "sawtooth", 0.2, 70); noiseBurst(0.1, 0.15, 800); },
    die: () => { beep(200, 0.4, "sawtooth", 0.2, 40); },
    door: () => beep(140, 0.25, "triangle", 0.15, 80),
    secret: () => { beep(330, 0.15, "square", 0.12); setTimeout(() => beep(440, 0.2, "square", 0.12), 120); },
    pickup: () => { beep(520, 0.08, "square", 0.1); setTimeout(() => beep(720, 0.1, "square", 0.1), 70); },
    key: () => { beep(660, 0.1, "triangle", 0.12); setTimeout(() => beep(880, 0.16, "triangle", 0.12), 90); },
    step: () => beep(70 + Math.random() * 20, 0.04, "triangle", 0.04),
    click: () => beep(400, 0.04, "square", 0.06),
    empty: () => beep(90, 0.06, "square", 0.08),
    win: () => { [330, 440, 554, 660].forEach((f, i) => setTimeout(() => beep(f, 0.18, "triangle", 0.12), i * 140)); }
  };

  function tileAt(x, y) {
    if (x < 0 || y < 0 || x >= mapW || y >= mapH) return T.STONE;
    return grid[y][x];
  }
  function findDoor(x, y) {
    for (let i = 0; i < doors.length; i++) if (doors[i].x === x && doors[i].y === y) return doors[i];
    return null;
  }
  function findSecret(x, y) {
    for (let i = 0; i < secrets.length; i++) if (secrets[i].x === x && secrets[i].y === y) return secrets[i];
    return null;
  }
  function walkable(px, py) {
    const x = Math.floor(px), y = Math.floor(py);
    const id = tileAt(x, y);
    if (id === T.EMPTY || id === T.EXIT) return true;
    if (id === T.DOOR || id === T.DOOR_B || id === T.DOOR_S || id === T.DOOR_G) {
      const d = findDoor(x, y);
      return d && d.open > 0.75;
    }
    if (id === T.SECRET) {
      const s = findSecret(x, y);
      return s && s.open > 0.8;
    }
    return false;
  }
  function blocksSight(x, y) {
    const id = tileAt(x, y);
    if (id === T.EMPTY || id === T.EXIT) return false;
    if (id === T.DOOR || id === T.DOOR_B || id === T.DOOR_S || id === T.DOOR_G) {
      const d = findDoor(x, y);
      return !(d && d.open > 0.7);
    }
    if (id === T.SECRET) {
      const s = findSecret(x, y);
      return !(s && s.open > 0.8);
    }
    return id > 0;
  }
  function isWallish(x, y) {
    const id = tileAt(x, y);
    return (id > 0 && id < 10) || id === T.SECRET;
  }
  function doorOrient(x, y) {
    const n = isWallish(x, y - 1), s = isWallish(x, y + 1), e = isWallish(x + 1, y), w = isWallish(x - 1, y);
    if (n && s && !e && !w) return "v";
    if (e && w && !n && !s) return "h";
    if (n && s) return "v";
    return "h";
  }

  function parseLevel(idx) {
    const raw = LEVELS[idx].map.map((row) => row);
    const w = Math.max(...raw.map((r) => r.length));
    const rows = raw.map((r) => r.length < w ? r + "#".repeat(w - r.length) : r);
    mapW = w; mapH = rows.length;
    grid = [];
    doors = []; secrets = []; enemies = []; items = []; decors = [];
    let px = 1.5, py = 1.5, pdx = 1, pdy = 0;
    for (let y = 0; y < mapH; y++) {
      grid[y] = [];
      for (let x = 0; x < mapW; x++) {
        const ch = rows[y][x] || "#";
        if (CHAR_TILE[ch] != null) {
          grid[y][x] = CHAR_TILE[ch];
          if (ch === "D" || ch === "B" || ch === "S" || ch === "G") {
            const kind = ch === "D" ? "open" : ch === "B" ? "b" : ch === "S" ? "s" : "g";
            doors.push({ x, y, kind, open: 0, state: 0, timer: 0, ori: null, tex: ch === "D" ? 8 : 9 });
          } else if (ch === "*") {
            secrets.push({ x, y, open: 0, state: 0, found: false, tex: T.STONE });
          }
        } else {
          grid[y][x] = T.EMPTY;
          if (ch === "P") { px = x + 0.5; py = y + 0.5; }
          else if (ch === "1" || ch === "2" || ch === "3") {
            enemies.push(makeEnemy(x + 0.5, y + 0.5, ch | 0));
          } else if (ch === "h") items.push({ x: x + 0.5, y: y + 0.5, type: "health", amount: 25, spr: "health" });
          else if (ch === "H") items.push({ x: x + 0.5, y: y + 0.5, type: "health", amount: 50, spr: "healthBig" });
          else if (ch === "a") items.push({ x: x + 0.5, y: y + 0.5, type: "ammo", amount: 10, spr: "ammo" });
          else if (ch === "m") items.push({ x: x + 0.5, y: y + 0.5, type: "mg", amount: 30, spr: "mg" });
          else if (ch === "b") items.push({ x: x + 0.5, y: y + 0.5, type: "key", key: "b", spr: "keyB" });
          else if (ch === "s") items.push({ x: x + 0.5, y: y + 0.5, type: "key", key: "s", spr: "keyS" });
          else if (ch === "g") items.push({ x: x + 0.5, y: y + 0.5, type: "key", key: "g", spr: "keyG" });
          else if (ch === "c") decors.push({ x: x + 0.5, y: y + 0.5, spr: "crate", solid: true, r: 0.28 });
          else if (ch === "k") decors.push({ x: x + 0.5, y: y + 0.5, spr: "candle", solid: false, r: 0.1 });
        }
      }
    }
    doors.forEach((d) => { d.ori = doorOrient(d.x, d.y); });
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (const [dx, dy] of dirs) {
      if (walkable(px + dx, py + dy)) { pdx = dx; pdy = dy; break; }
    }
    const planeX = -pdy * 0.66, planeY = pdx * 0.66;
    if (!player) {
      player = newPlayer(px, py, pdx, pdy, planeX, planeY);
    } else {
      player.x = px; player.y = py; player.dirX = pdx; player.dirY = pdy;
      player.planeX = planeX; player.planeY = planeY;
      player.attackCd = 0; player.fireAnim = 0; player.bob = 0;
    }
  }

  function newPlayer(x, y, dx, dy, px, py) {
    return {
      x, y, dirX: dx, dirY: dy, planeX: px, planeY: py,
      health: 100, ammo: 20, mgAmmo: 0, hasMg: false,
      weapon: 1, keys: { b: false, s: false, g: false },
      attackCd: 0, fireAnim: 0, bob: 0, alive: true, faceExpr: 0, faceT: 0
    };
  }
  function makeEnemy(x, y, kind) {
    const stats = {
      1: { hp: 30, speed: 1.15, range: 9, dmg: 8, cd: 1.05, score: 100, sight: 12 },
      2: { hp: 55, speed: 0.85, range: 10, dmg: 14, cd: 1.25, score: 200, sight: 13 },
      3: { hp: 80, speed: 1.45, range: 11, dmg: 16, cd: 0.9, score: 350, sight: 15 }
    }[kind];
    return {
      x, y, kind, hp: stats.hp, maxHp: stats.hp, speed: stats.speed, range: stats.range,
      dmg: stats.dmg, cd: stats.cd, score: stats.score, sight: stats.sight,
      state: "patrol", dirX: 1, dirY: 0, wait: 0.5 + Math.random(),
      frame: 0, anim: 0, dead: false, pain: 0, shootT: 0
    };
  }

  function hasLineOfSight(ax, ay, bx, by) {
    let x0 = ax, y0 = ay;
    const dx = bx - ax, dy = by - ay;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.01) return true;
    const steps = Math.ceil(dist * 8);
    const sx = dx / steps, sy = dy / steps;
    for (let i = 1; i <= steps; i++) {
      x0 += sx; y0 += sy;
      if (blocksSight(Math.floor(x0), Math.floor(y0))) return false;
    }
    return true;
  }

  function tryMove(ent, nx, ny, radius) {
    const r = radius || PLAYER_R;
    function blocked(px, py) {
      if (!walkable(px, py)) return true;
      for (let i = 0; i < decors.length; i++) {
        const d = decors[i];
        if (!d.solid) continue;
        if (Math.hypot(px - d.x, py - d.y) < r + d.r) return true;
      }
      return false;
    }
    if (!blocked(nx, ent.y) && !blocked(nx + r, ent.y) && !blocked(nx - r, ent.y)) ent.x = nx;
    if (!blocked(ent.x, ny) && !blocked(ent.x, ny + r) && !blocked(ent.x, ny - r)) ent.y = ny;
  }

  function rotatePlayer(ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const odx = player.dirX, opx = player.planeX;
    player.dirX = odx * c - player.dirY * s;
    player.dirY = odx * s + player.dirY * c;
    player.planeX = opx * c - player.planeY * s;
    player.planeY = opx * s + player.planeY * c;
  }

  function msg(text, time) {
    message = text; messageT = time || 2;
  }

  function useAction() {
    const fx = Math.floor(player.x + player.dirX * 0.85);
    const fy = Math.floor(player.y + player.dirY * 0.85);
    const id = tileAt(fx, fy);
    if (id === T.DOOR || id === T.DOOR_B || id === T.DOOR_S || id === T.DOOR_G) {
      const d = findDoor(fx, fy);
      if (!d) return;
      if (d.kind !== "open") {
        if (!player.keys[d.kind]) { msg(t("needKey"), 2); SFX.empty(); return; }
      }
      if (d.open >= 1) d.state = -1; else { d.state = 1; d.timer = 4; }
      SFX.door();
      return;
    }
    if (id === T.SECRET) {
      const s = findSecret(fx, fy);
      if (s && s.open < 1) {
        s.state = 1;
        if (!s.found) {
          s.found = true; score += 500; msg(t("foundSecret"), 2.2); SFX.secret();
        } else SFX.door();
      }
    }
    if (id === T.EXIT) completeLevel();
  }

  function completeLevel() {
    if (mode !== "play") return;
    score += 1000 + player.health * 2;
    if (levelIndex >= LEVELS.length - 1) {
      mode = "win";
      SFX.win();
      document.getElementById("win-body").textContent = fmt(t("winBody"), { score });
      showOverlay("win");
      releasePointer();
    } else {
      mode = "levelup";
      const nextName = t("levelNames")[levelIndex + 1];
      document.getElementById("levelup-title").textContent = t("elevator");
      document.getElementById("levelup-body").textContent = fmt(t("elevatorBody"), { score, next: nextName });
      showOverlay("levelup");
      releasePointer();
    }
  }

  function nextLevel() {
    levelIndex++;
    parseLevel(levelIndex);
    mode = "play";
    hideOverlays();
    updateTouchVis();
  }

  function startGame() {
    score = 0;
    levelIndex = 0;
    player = null;
    parseLevel(0);
    mode = "play";
    hideOverlays();
    ensureAudio();
    if (audio && audio.ac.state === "suspended") audio.ac.resume();
    updateTouchVis();
    lastT = performance.now();
  }

  function retryLevel() {
    const savedScore = score;
    const hasMg = player.hasMg;
    const mgAmmo = player.mgAmmo;
    const ammo = Math.max(15, player.ammo);
    player = null;
    parseLevel(levelIndex);
    player.hasMg = hasMg;
    if (hasMg) player.mgAmmo = Math.max(mgAmmo, 10);
    player.ammo = ammo;
    player.weapon = hasMg && player.weapon === 2 ? 2 : 1;
    score = savedScore;
    mode = "play";
    hideOverlays();
    updateTouchVis();
  }

  function goTitle() {
    mode = "title";
    releasePointer();
    showOverlay("title");
    updateTouchVis();
  }

  const WEP = [
    { name: "seax", cd: 0.42, dmg: 18, range: 1.2, auto: false, sfx: "knife" },
    { name: "pistol", cd: 0.36, dmg: 16, range: 14, auto: false, sfx: "pistol" },
    { name: "mg", cd: 0.09, dmg: 10, range: 14, auto: true, sfx: "mg" }
  ];

  function currentAmmo() {
    if (player.weapon === 0) return "∞";
    if (player.weapon === 2) return player.mgAmmo;
    return player.ammo;
  }
  function spendAmmo() {
    if (player.weapon === 1) { if (player.ammo <= 0) return false; player.ammo--; return true; }
    if (player.weapon === 2) { if (player.mgAmmo <= 0) return false; player.mgAmmo--; return true; }
    return true;
  }

  function hitscan(range, dmg) {
    let best = null, bestD = range;
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (e.dead || e.hp <= 0) continue;
      const ex = e.x - player.x, ey = e.y - player.y;
      const dist = Math.hypot(ex, ey);
      if (dist > range || dist < 0.05) continue;
      const fwd = (ex * player.dirX + ey * player.dirY);
      if (fwd <= 0.1) continue;
      const lat = Math.abs(ex * player.dirY - ey * player.dirX);
      const thresh = 0.35 + dist * 0.02;
      if (lat > thresh) continue;
      if (!hasLineOfSight(player.x, player.y, e.x, e.y)) continue;
      if (dist < bestD) { bestD = dist; best = e; }
    }
    if (best) {
      best.hp -= dmg;
      best.pain = 0.2;
      best.state = best.hp <= 0 ? "die" : "chase";
      best.wait = 0;
      SFX.hit();
      if (best.hp <= 0) killEnemy(best);
      return true;
    }
    return false;
  }

  function killEnemy(e) {
    e.dead = true; e.hp = 0; e.state = "die"; e.frame = 4; e.wait = 0.4;
    score += e.score;
    if (Math.random() < 0.35) {
      items.push({ x: e.x, y: e.y, type: "ammo", amount: 4, spr: "ammo" });
    }
  }

  function tryShoot() {
    if (!player.alive || player.attackCd > 0) return;
    const w = WEP[player.weapon];
    if (player.weapon === 2 && !player.hasMg) return;
    if (!spendAmmo()) { SFX.empty(); player.attackCd = 0.2; return; }
    player.attackCd = w.cd;
    player.fireAnim = w.auto ? 0.08 : 0.16;
    player.faceExpr = 2; player.faceT = 0.25;
    SFX[w.sfx]();
    hitscan(w.range, w.dmg);
  }

  function damagePlayer(n) {
    if (!player.alive) return;
    player.health -= n;
    hurtFlash = 0.35;
    player.faceExpr = 1; player.faceT = 0.4;
    SFX.hurt();
    if (player.health <= 0) {
      player.health = 0; player.alive = false;
      mode = "dead";
      SFX.die();
      document.getElementById("dead-body").textContent = fmt(t("deadBody"), { score });
      showOverlay("dead");
      releasePointer();
    }
  }

  function pickupItems() {
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      if (Math.hypot(it.x - player.x, it.y - player.y) < 0.55) {
        if (it.type === "health") {
          if (player.health >= 100) continue;
          player.health = Math.min(100, player.health + it.amount);
          msg(fmt(t("foundHealth"), { n: it.amount }), 1.6);
        } else if (it.type === "ammo") {
          player.ammo = Math.min(99, player.ammo + it.amount);
          if (player.hasMg) player.mgAmmo = Math.min(99, player.mgAmmo + Math.floor(it.amount / 2));
          msg(fmt(t("foundAmmo"), { n: it.amount }), 1.6);
        } else if (it.type === "mg") {
          player.hasMg = true;
          player.mgAmmo = Math.min(99, player.mgAmmo + it.amount);
          player.weapon = 2;
          msg(t("foundMg"), 2);
        } else if (it.type === "key") {
          player.keys[it.key] = true;
          msg(t("foundKey"), 2);
          SFX.key();
          score += 50;
          items.splice(i, 1);
          continue;
        }
        SFX.pickup();
        score += 10;
        items.splice(i, 1);
      }
    }
  }

  function updateEnemies(dt) {
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (e.dead) { e.anim += dt; continue; }
      if (e.pain > 0) { e.pain -= dt; e.frame = 3; continue; }
      e.anim += dt;
      const dx = player.x - e.x, dy = player.y - e.y;
      const dist = Math.hypot(dx, dy);
      const sees = dist < e.sight && hasLineOfSight(e.x, e.y, player.x, player.y);
      if (sees && e.state === "patrol") { e.state = "chase"; e.wait = 0; }
      if (!sees && e.state === "chase" && dist > e.sight + 2) e.state = "patrol";

      if (e.state === "chase" || e.state === "attack") {
        e.dirX = dx / (dist || 1); e.dirY = dy / (dist || 1);
        if (dist <= Math.min(e.range, 8) && sees && dist > 1.4) {
          e.state = "attack";
          e.shootT -= dt;
          e.frame = e.shootT < 0.15 ? 2 : 0;
          if (e.shootT <= 0) {
            e.shootT = e.cd;
            noiseBurst(0.08, 0.12, 1600);
            const acc = clamp(1 - dist / 14, 0.15, 0.85);
            if (Math.random() < acc) damagePlayer(e.dmg);
          }
        } else if (dist > 1.3) {
          e.state = "chase";
          const sp = e.speed * dt;
          tryMove(e, e.x + e.dirX * sp, e.y + e.dirY * sp, 0.2);
          e.frame = (e.anim % 0.5 < 0.25) ? 0 : 1;
          e.shootT = Math.max(e.shootT, 0.2);
        } else {
          tryMove(e, e.x - e.dirX * e.speed * dt * 0.5, e.y - e.dirY * e.speed * dt * 0.5, 0.2);
          e.frame = 0;
        }
      } else {
        e.wait -= dt;
        e.frame = (e.anim % 0.8 < 0.4) ? 0 : 1;
        if (e.wait <= 0) {
          const ang = Math.random() * Math.PI * 2;
          e.dirX = Math.cos(ang); e.dirY = Math.sin(ang);
          e.wait = 1 + Math.random() * 2;
        }
        const nx = e.x + e.dirX * e.speed * 0.5 * dt;
        const ny = e.y + e.dirY * e.speed * 0.5 * dt;
        const ox = e.x, oy = e.y;
        tryMove(e, nx, ny, 0.2);
        if (Math.hypot(e.x - ox, e.y - oy) < 0.002) e.wait = 0;
      }
    }
  }

  function updateDoors(dt) {
    for (let i = 0; i < doors.length; i++) {
      const d = doors[i];
      if (d.state === 1) {
        d.open = Math.min(1, d.open + dt * 1.2);
        if (d.open >= 1) { d.state = 0; d.timer = 3.5; }
      } else if (d.state === -1) {
        const busy = (Math.floor(player.x) === d.x && Math.floor(player.y) === d.y) ||
          enemies.some((e) => !e.dead && Math.floor(e.x) === d.x && Math.floor(e.y) === d.y);
        if (!busy) {
          d.open = Math.max(0, d.open - dt * 1.2);
          if (d.open <= 0) d.state = 0;
        }
      } else if (d.open >= 1) {
        d.timer -= dt;
        if (d.timer <= 0) d.state = -1;
      }
    }
    for (let i = 0; i < secrets.length; i++) {
      const s = secrets[i];
      if (s.state === 1) {
        s.open = Math.min(1, s.open + dt * 0.8);
        if (s.open >= 1) { grid[s.y][s.x] = T.EMPTY; s.state = 0; }
      }
    }
  }

  function wallTexId(id, x, y) {
    if (id === T.SECRET) {
      const s = findSecret(x, y);
      if (s && s.open > 0 && s.open < 1) return s.tex;
      return T.STONE;
    }
    if (id === T.DOOR) return 8;
    if (id === T.DOOR_B || id === T.DOOR_S || id === T.DOOR_G) return 9;
    if (id === T.EXIT) return 14;
    return id;
  }

  function castColumn(col) {
    const camX = 2 * col / W - 1;
    const rayDirX = player.dirX + player.planeX * camX;
    const rayDirY = player.dirY + player.planeY * camX;
    let mapX = Math.floor(player.x);
    let mapY = Math.floor(player.y);
    const deltaX = rayDirX === 0 ? 1e30 : Math.abs(1 / rayDirX);
    const deltaY = rayDirY === 0 ? 1e30 : Math.abs(1 / rayDirY);
    let stepX, stepY, sideX, sideY;
    if (rayDirX < 0) { stepX = -1; sideX = (player.x - mapX) * deltaX; }
    else { stepX = 1; sideX = (mapX + 1 - player.x) * deltaX; }
    if (rayDirY < 0) { stepY = -1; sideY = (player.y - mapY) * deltaY; }
    else { stepY = 1; sideY = (mapY + 1 - player.y) * deltaY; }

    let hit = 0, side = 0, doorU = 0, texId = T.STONE, dist = 0;
    for (let hops = 0; hops < 64 && !hit; hops++) {
      if (sideX < sideY) { sideX += deltaX; mapX += stepX; side = 0; }
      else { sideY += deltaY; mapY += stepY; side = 1; }
      const id = tileAt(mapX, mapY);
      if (id === T.EMPTY) continue;
      if (id === T.EXIT) {
        hit = id; texId = 14;
        dist = side === 0 ? (mapX - player.x + (1 - stepX) / 2) / rayDirX : (mapY - player.y + (1 - stepY) / 2) / rayDirY;
        break;
      }
      if (id === T.DOOR || id === T.DOOR_B || id === T.DOOR_S || id === T.DOOR_G) {
        const d = findDoor(mapX, mapY);
        const open = d ? d.open : 0;
        const ori = d ? d.ori : "v";
        let pass = true, planeDist = 0, u = 0;
        if (ori === "v") {
          planeDist = (mapX + 0.5 - player.x) / rayDirX;
          const yHit = player.y + planeDist * rayDirY;
          u = yHit - mapY;
          if (planeDist > 0 && yHit >= mapY && yHit < mapY + 1 && u < 1 - open) {
            pass = false; dist = planeDist; doorU = u / Math.max(0.001, 1 - open);
          }
        } else {
          planeDist = (mapY + 0.5 - player.y) / rayDirY;
          const xHit = player.x + planeDist * rayDirX;
          u = xHit - mapX;
          if (planeDist > 0 && xHit >= mapX && xHit < mapX + 1 && u < 1 - open) {
            pass = false; dist = planeDist; doorU = u / Math.max(0.001, 1 - open);
          }
        }
        if (!pass) { hit = id; texId = d.tex; side = ori === "v" ? 0 : 1; break; }
        continue;
      }
      if (id === T.SECRET) {
        const s = findSecret(mapX, mapY);
        if (s && s.open >= 1) continue;
        if (s && s.open > 0) {
          const planeDist = (mapX + 0.5 - player.x) / (rayDirX || 1e-8);
          const yHit = player.y + planeDist * rayDirY;
          const u = yHit - mapY;
          if (planeDist > 0 && yHit >= mapY && yHit < mapY + 1 && u < 1 - s.open) {
            hit = id; texId = s.tex; dist = planeDist; doorU = u; side = 0; break;
          }
          continue;
        }
      }
      if (id > 0) {
        hit = id; texId = wallTexId(id, mapX, mapY);
        dist = side === 0 ? (mapX - player.x + (1 - stepX) / 2) / rayDirX : (mapY - player.y + (1 - stepY) / 2) / rayDirY;
        break;
      }
    }
    if (!hit || dist <= 0.0001) {
      zbuf[col] = 1000;
      return;
    }
    const perp = dist;
    zbuf[col] = perp;
    const lineH = Math.floor(VIEW_H / perp);
    let drawStart = (-lineH / 2 + VIEW_H / 2) | 0;
    let drawEnd = (lineH / 2 + VIEW_H / 2) | 0;
    if (drawStart < 0) drawStart = 0;
    if (drawEnd >= VIEW_H) drawEnd = VIEW_H - 1;

    let wallX;
    if (hit === T.DOOR || hit === T.DOOR_B || hit === T.DOOR_S || hit === T.DOOR_G || (hit === T.SECRET && doorU)) {
      wallX = doorU;
    } else if (side === 0) wallX = player.y + perp * rayDirY;
    else wallX = player.x + perp * rayDirX;
    wallX -= Math.floor(wallX);
    let tx = (wallX * TEX) | 0;
    if (side === 0 && rayDirX > 0) tx = TEX - tx - 1;
    if (side === 1 && rayDirY < 0) tx = TEX - tx - 1;
    if (tx < 0) tx = 0;
    if (tx >= TEX) tx = TEX - 1;

    const tex = textures[texId] || textures[T.STONE];
    const shade = (side === 1 ? 0.65 : 1) * clamp(1 - perp / FOG, 0.08, 1);
    const step = TEX / lineH;
    let texPos = (drawStart - VIEW_H / 2 + lineH / 2) * step;
    for (let y = drawStart; y <= drawEnd; y++) {
      const ty = (texPos | 0) & (TEX - 1);
      texPos += step;
      const pxl = tex[ty * TEX + tx];
      let r = pxl & 255, g = (pxl >> 8) & 255, b = (pxl >> 16) & 255;
      r = (r * shade) | 0; g = (g * shade) | 0; b = (b * shade) | 0;
      buf32[y * W + col] = pack(r, g, b);
    }
  }

  function drawBackground() {
    const cTop = [10, 12, 16], cBot = [18, 20, 24];
    const fTop = [42, 36, 30], fBot = [22, 18, 16];
    for (let y = 0; y < VIEW_H; y++) {
      const ceil = y < VIEW_H / 2;
      const u = ceil ? y / (VIEW_H / 2) : (y - VIEW_H / 2) / (VIEW_H / 2);
      const a = ceil ? cTop : fTop, b = ceil ? cBot : fBot;
      const r = (lerp(a[0], b[0], u)) | 0, g = (lerp(a[1], b[1], u)) | 0, bl = (lerp(a[2], b[2], u)) | 0;
      const pxl = pack(r, g, bl);
      const off = y * W;
      for (let x = 0; x < W; x++) buf32[off + x] = pxl;
    }
    for (let y = VIEW_H; y < H; y++) {
      const pxl = pack(28, 24, 22);
      const off = y * W;
      for (let x = 0; x < W; x++) buf32[off + x] = pxl;
    }
  }

  function drawSprite(spr, sx, sy, scaleMul) {
    if (!spr) return;
    const size = spr.size;
    const spriteX = sx - player.x;
    const spriteY = sy - player.y;
    const invDet = 1.0 / (player.planeX * player.dirY - player.dirX * player.planeY);
    const transformX = invDet * (player.dirY * spriteX - player.dirX * spriteY);
    const transformY = invDet * (-player.planeY * spriteX + player.planeX * spriteY);
    if (transformY <= 0.08) return;
    const spriteScreenX = ((W / 2) * (1 + transformX / transformY)) | 0;
    const spriteH = Math.abs((VIEW_H / transformY) * (scaleMul || 1)) | 0;
    const spriteW = spriteH;
    let dStartY = (-spriteH / 2 + VIEW_H / 2) | 0;
    let dEndY = (spriteH / 2 + VIEW_H / 2) | 0;
    let dStartX = (-spriteW / 2 + spriteScreenX) | 0;
    let dEndX = (spriteW / 2 + spriteScreenX) | 0;
    if (dStartY < 0) dStartY = 0;
    if (dEndY >= VIEW_H) dEndY = VIEW_H - 1;
    if (dStartX < 0) dStartX = 0;
    if (dEndX >= W) dEndX = W - 1;
    const shade = clamp(1 - transformY / FOG, 0.08, 1);
    for (let stripe = dStartX; stripe <= dEndX; stripe++) {
      if (transformY >= zbuf[stripe]) continue;
      const tx = (((stripe - (-spriteW / 2 + spriteScreenX)) * size) / spriteW) | 0;
      if (tx < 0 || tx >= size) continue;
      for (let y = dStartY; y <= dEndY; y++) {
        const d = y * 2 - VIEW_H + spriteH;
        const ty = ((d * size) / spriteH / 2) | 0;
        if (ty < 0 || ty >= size) continue;
        const pxl = spr.data[ty * size + tx];
        const a = (pxl >>> 24) & 255;
        if (a < 16) continue;
        let r = pxl & 255, g = (pxl >> 8) & 255, b = (pxl >> 16) & 255;
        r = (r * shade) | 0; g = (g * shade) | 0; b = (b * shade) | 0;
        buf32[y * W + stripe] = pack(r, g, b, 255);
      }
    }
  }

  function drawWorldSprites() {
    const list = [];
    enemies.forEach((e) => {
      const frames = sprites.enemy[e.kind];
      const fr = e.dead ? 4 : e.frame;
      list.push({ x: e.x, y: e.y, spr: frames[fr] || frames[0], sc: e.kind === 2 ? 1.05 : 1, dist: Math.hypot(e.x - player.x, e.y - player.y) });
    });
    items.forEach((it) => list.push({ x: it.x, y: it.y, spr: sprites[it.spr], sc: 0.6, dist: Math.hypot(it.x - player.x, it.y - player.y) }));
    decors.forEach((d) => list.push({ x: d.x, y: d.y, spr: sprites[d.spr], sc: d.spr === "crate" ? 0.85 : 0.8, dist: Math.hypot(d.x - player.x, d.y - player.y) }));
    list.sort((a, b) => b.dist - a.dist);
    for (let i = 0; i < list.length; i++) drawSprite(list[i].spr, list[i].x, list[i].y, list[i].sc);
  }

  function blitSprite(targetX, targetY, spr, scale, shade) {
    if (!spr) return;
    const s = scale || 1;
    const size = spr.size;
    const w = (size * s) | 0, h = (size * s) | 0;
    const sh = shade == null ? 1 : shade;
    for (let y = 0; y < h; y++) {
      const ty = ((y / s) | 0);
      const dy = targetY + y;
      if (dy < 0 || dy >= H) continue;
      for (let x = 0; x < w; x++) {
        const tx = ((x / s) | 0);
        const dx = targetX + x;
        if (dx < 0 || dx >= W) continue;
        const pxl = spr.data[ty * size + tx];
        if (((pxl >>> 24) & 255) < 16) continue;
        let r = ((pxl & 255) * sh) | 0, g = (((pxl >> 8) & 255) * sh) | 0, b = (((pxl >> 16) & 255) * sh) | 0;
        buf32[dy * W + dx] = pack(r, g, b);
      }
    }
  }

  const FONT = {
    "0": "01110100011001110101110011000101110",
    "1": "00100011000010000100001000010001110",
    "2": "01110100010000100110010001000011111",
    "3": "01110100010000100110000011000101110",
    "4": "00010001100101010010111110001000010",
    "5": "11111100001111000001000011000101110",
    "6": "01110100011000011110100011000101110",
    "7": "11111000010001000100010000100001000",
    "8": "01110100011000101110100011000101110",
    "9": "01110100011000101111000011000101110",
    A: "01110100011000111111100011000110001",
    B: "11110100011000111110100011000111110",
    C: "01110100011000010000100001000101110",
    D: "11110100011000110001100011000111110",
    E: "11111100001000011110100001000011111",
    F: "11111100001000011110100001000010000",
    G: "01110100011000010111100011000101110",
    H: "10001100011000111111100011000110001",
    I: "01110001000010000100001000010001110",
    J: "00111000100001000010000101001001100",
    K: "10001100101010011000101001001010001",
    L: "10000100001000010000100001000011111",
    M: "10001110111010110101100011000110001",
    N: "10001100011100110101100111000110001",
    O: "01110100011000110001100011000101110",
    P: "11110100011000111110100001000010000",
    Q: "01110100011000110001101011001001101",
    R: "11110100011000111110101001001010001",
    S: "01110100011000001110000011000101110",
    T: "11111001000010000100001000010000100",
    U: "10001100011000110001100011000101110",
    V: "10001100011000110001100010101000100",
    W: "10001100011000110001101011010101010",
    X: "10001100010101000100010101000110001",
    Y: "10001100010101000100001000010000100",
    Z: "11111000010001000100010001000011111",
    " ": "00000000000000000000000000000000000",
    ":": "00000001000010000000001000010000000",
    "+": "00000001000010011111001000010000000",
    "-": "00000000000000011111000000000000000",
    "∞": "00000000000101010101010100000000000",
    ".": "00000000000000000000000000010000100",
    "/": "00001000100001000100010000100010000",
    "!": "00100001000010000100001000000000100"
  };
  function drawText(x, y, str, color, scale) {
    const sc = scale || 1;
    const pxl = pack(color[0], color[1], color[2]);
    str = String(str).toUpperCase();
    let cx = x;
    for (let i = 0; i < str.length; i++) {
      const g = FONT[str[i]] || FONT[" "];
      for (let row = 0; row < 7; row++) {
        for (let col = 0; col < 5; col++) {
          if (g[row * 5 + col] === "1") {
            for (let oy = 0; oy < sc; oy++) for (let ox = 0; ox < sc; ox++) {
              const dx = cx + col * sc + ox, dy = y + row * sc + oy;
              if (dx >= 0 && dx < W && dy >= 0 && dy < H) buf32[dy * W + dx] = pxl;
            }
          }
        }
      }
      cx += 6 * sc;
    }
  }

  function drawHUD() {
    for (let y = VIEW_H; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const edge = y === VIEW_H || y === H - 1 || x === 0 || x === W - 1;
        const div = x === 110 || x === 210 || x === 320 || x === 410;
        if (edge || div) buf32[y * W + x] = pack(90, 70, 36);
        else if (y === VIEW_H + 1) buf32[y * W + x] = pack(40, 32, 22);
      }
    }
    const band = player.health > 80 ? 0 : player.health > 55 ? 1 : player.health > 35 ? 2 : player.health > 15 ? 3 : 4;
    const expr = player.faceT > 0 ? player.faceExpr : 0;
    blitSprite(130, VIEW_H + 2, sprites.faces[band][expr], 0.9);

    const amber = [232, 180, 76];
    const cream = [230, 220, 200];
    const red = [200, 60, 50];
    drawText(8, VIEW_H + 10, t("floor"), amber, 1);
    drawText(8, VIEW_H + 24, String(levelIndex + 1), cream, 2);
    drawText(8, VIEW_H + 46, t("levelNames")[levelIndex].substring(0, 12), [160, 150, 130], 1);

    drawText(218, VIEW_H + 10, t("health"), amber, 1);
    drawText(218, VIEW_H + 26, String(Math.max(0, player.health | 0)), player.health < 25 ? red : cream, 2);

    drawText(330, VIEW_H + 10, t("ammo"), amber, 1);
    drawText(330, VIEW_H + 26, String(currentAmmo()), cream, 2);

    drawText(420, VIEW_H + 10, t("score"), amber, 1);
    drawText(420, VIEW_H + 26, String(score | 0), cream, 2);

    let kx = 218;
    if (player.keys.b) { blitSprite(kx, VIEW_H + 40, sprites.keyB, 0.35); kx += 22; }
    if (player.keys.s) { blitSprite(kx, VIEW_H + 40, sprites.keyS, 0.35); kx += 22; }
    if (player.keys.g) blitSprite(kx, VIEW_H + 40, sprites.keyG, 0.35);

    blitSprite(54, VIEW_H + 4, sprites.wep[player.weapon], 0.42);

    if (messageT > 0 && message) {
      const tw = message.length * 6;
      drawText(((W - tw) / 2) | 0, 12, message, amber, 1);
    }
  }

  function drawWeapon() {
    const recoil = player.fireAnim > 0 ? 10 : 0;
    const bobX = Math.sin(walkPhase) * 6;
    const bobY = Math.abs(Math.cos(walkPhase)) * 6 + recoil;
    const spr = sprites.wep[player.weapon];
    const scale = 1.35;
    const x = (W / 2 - (spr.size * scale) / 2 + bobX + 40) | 0;
    const y = (VIEW_H - spr.size * scale + 28 + bobY) | 0;
    blitSprite(x, y, spr, scale);
  }

  function drawHurt() {
    if (hurtFlash <= 0) return;
    const a = clamp(hurtFlash / 0.35, 0, 1) * 0.35;
    for (let y = 0; y < VIEW_H; y++) {
      const edge = Math.min(y, VIEW_H - 1 - y) / 40;
      const f = a * (edge < 1 ? 1.2 - edge : 0.35);
      if (f <= 0) continue;
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        const pxl = buf32[i];
        const r = Math.min(255, ((pxl & 255) + 180 * f) | 0);
        const g = ((((pxl >> 8) & 255) * (1 - f * 0.5)) | 0);
        const b = ((((pxl >> 16) & 255) * (1 - f * 0.5)) | 0);
        buf32[i] = pack(r, g, b);
      }
    }
  }

  function render() {
    drawBackground();
    if (player) {
      for (let x = 0; x < W; x++) castColumn(x);
      drawWorldSprites();
      if (mode === "play") drawWeapon();
      drawHurt();
      if (mode !== "title" && mode !== "help") drawHUD();
    }
    ctx.putImageData(imgData, 0, 0);
  }

  function isTouchDevice() {
    return matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0;
  }
  function updateTouchVis() {
    const el = document.getElementById("touch");
    if (!el) return;
    const show = isTouchDevice() && mode === "play";
    el.classList.toggle("hidden", !show);
    const wep2 = document.getElementById("wep2");
    if (wep2) wep2.style.display = player && player.hasMg ? "" : "none";
    [0, 1, 2].forEach((i) => {
      const b = document.getElementById("wep" + i);
      if (b) b.classList.toggle("active", player && player.weapon === i);
    });
  }

  function update(dt) {
    if (mode !== "play" || !player || !player.alive) {
      render();
      return;
    }
    if (dt > 0.05) dt = 0.05;
    player.attackCd = Math.max(0, player.attackCd - dt);
    player.fireAnim = Math.max(0, player.fireAnim - dt);
    player.faceT = Math.max(0, player.faceT - dt);
    hurtFlash = Math.max(0, hurtFlash - dt);
    messageT = Math.max(0, messageT - dt);

    let rot = 0;
    if (keysHeld.ArrowLeft) rot -= TURN_SPEED * dt;
    if (keysHeld.ArrowRight) rot += TURN_SPEED * dt;
    if (mouseDx) { rot += mouseDx * MOUSE_SENS; mouseDx = 0; }
    if (rot) rotatePlayer(rot);

    let mx = 0, my = 0;
    const fwd = (keysHeld.KeyW || keysHeld.ArrowUp) ? 1 : (keysHeld.KeyS || keysHeld.ArrowDown) ? -1 : 0;
    const strafe = (keysHeld.KeyD ? 1 : 0) - (keysHeld.KeyA ? 1 : 0);
    mx += player.dirX * fwd + player.planeX * strafe * 1.4;
    my += player.dirY * fwd + player.planeY * strafe * 1.4;
    if (touchMoveX || touchMoveY) {
      mx += player.dirX * (-touchMoveY) + player.planeX * touchMoveX * 1.4;
      my += player.dirY * (-touchMoveY) + player.planeY * touchMoveX * 1.4;
    }
    const mag = Math.hypot(mx, my);
    if (mag > 1) { mx /= mag; my /= mag; }
    if (mag > 0.05) {
      tryMove(player, player.x + mx * MOVE_SPEED * dt, player.y + my * MOVE_SPEED * dt, PLAYER_R);
      walkPhase += dt * 8;
      if (audio && !muted) {
        audio.stepT = (audio.stepT || 0) - dt;
        if (audio.stepT <= 0) { SFX.step(); audio.stepT = 0.42; }
      }
    } else {
      walkPhase *= Math.pow(0.2, dt);
    }

    if (keysHeld.Digit1) player.weapon = 0;
    if (keysHeld.Digit2) player.weapon = 1;
    if (keysHeld.Digit3 && player.hasMg) player.weapon = 2;

    const wantFire = shooting || fireHeld || keysHeld.Space;
    if (wantFire) {
      if (WEP[player.weapon].auto || !player._fireLatch) tryShoot();
      player._fireLatch = true;
    } else player._fireLatch = false;

    if ((keysHeld.KeyE || useHeld) && !useLatched) { useAction(); useLatched = true; }
    if (!keysHeld.KeyE && !useHeld) useLatched = false;

    if (tileAt(Math.floor(player.x), Math.floor(player.y)) === T.EXIT) {
      player._exitT = (player._exitT || 0) + dt;
      if (player._exitT > 0.35) completeLevel();
    } else player._exitT = 0;

    updateDoors(dt);
    updateEnemies(dt);
    pickupItems();
    updateTouchVis();
    render();
  }

  function loop(ts) {
    const dt = lastT ? (ts - lastT) / 1000 : 0.016;
    lastT = ts;
    update(dt);
    requestAnimationFrame(loop);
  }

  function releasePointer() {
    if (document.pointerLockElement) {
      try { document.exitPointerLock(); } catch (e) {}
    }
  }
  function requestPointer() {
    if (isTouchDevice()) return;
    try { canvas.requestPointerLock(); } catch (e) {}
  }

  window.addEventListener("keydown", (e) => {
    if (e.code === "F11") return;
    if (mode === "play") {
      keysHeld[e.code] = true;
      if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) e.preventDefault();
      if (e.code === "Space") tryShoot();
      if (e.code === "Escape" || e.code === "KeyP") { togglePause(); e.preventDefault(); }
      if (e.code === "KeyF") toggleFullscreen();
    } else if (mode === "pause" && (e.code === "Escape" || e.code === "KeyP")) {
      togglePause();
    } else if (mode === "title" && (e.code === "Enter" || e.code === "Space")) {
      startGame();
    }
  });
  window.addEventListener("keyup", (e) => { keysHeld[e.code] = false; });

  canvas.addEventListener("mousedown", (e) => {
    if (mode !== "play") return;
    if (e.button === 0) {
      shooting = true;
      tryShoot();
      if (!isTouchDevice() && document.pointerLockElement !== canvas) requestPointer();
    }
  });
  window.addEventListener("mouseup", (e) => { if (e.button === 0) shooting = false; });
  window.addEventListener("mousemove", (e) => {
    if (mode !== "play") return;
    if (document.pointerLockElement === canvas) mouseDx += e.movementX;
  });
  canvas.addEventListener("contextmenu", (e) => e.preventDefault());
  canvas.addEventListener("wheel", (e) => {
    if (mode !== "play" || !player) return;
    e.preventDefault();
    const dir = e.deltaY > 0 ? 1 : -1;
    let w = player.weapon + dir;
    if (w > 2) w = 0;
    if (w < 0) w = player.hasMg ? 2 : 1;
    if (w === 2 && !player.hasMg) w = dir > 0 ? 0 : 1;
    player.weapon = w;
  }, { passive: false });

  const joy = document.getElementById("joy");
  const knob = document.getElementById("joy-knob");
  function setKnob(dx, dy) {
    const max = 36;
    knob.style.left = 36 + dx * max + "px";
    knob.style.top = 36 + dy * max + "px";
  }
  function joyAt(x, y, reset) {
    const r = joy.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let dx = (x - cx) / (r.width / 2), dy = (y - cy) / (r.height / 2);
    const m = Math.hypot(dx, dy);
    if (m > 1) { dx /= m; dy /= m; }
    if (reset) { dx = 0; dy = 0; }
    touchMoveX = dx; touchMoveY = dy;
    setKnob(dx, dy);
  }
  joy.addEventListener("pointerdown", (e) => {
    joy.setPointerCapture(e.pointerId);
    pointer.joyId = e.pointerId;
    joyAt(e.clientX, e.clientY);
    e.preventDefault();
  });
  joy.addEventListener("pointermove", (e) => {
    if (pointer.joyId === e.pointerId) joyAt(e.clientX, e.clientY);
  });
  function joyEnd(e) {
    if (pointer.joyId === e.pointerId) {
      pointer.joyId = null; joyAt(0, 0, true);
    }
  }
  joy.addEventListener("pointerup", joyEnd);
  joy.addEventListener("pointercancel", joyEnd);

  const wrap = document.getElementById("wrap");
  wrap.addEventListener("pointerdown", (e) => {
    if (mode !== "play") return;
    if (e.target.closest("#joy, .pad-btns, .wep-btns, #btn-fs, #btn-pause, .overlay, button")) return;
    if (!isTouchDevice()) return;
    pointer.lookId = e.pointerId; pointer.lastX = e.clientX;
    try { wrap.setPointerCapture(e.pointerId); } catch (err) {}
  });
  wrap.addEventListener("pointermove", (e) => {
    if (pointer.lookId === e.pointerId) {
      mouseDx += (e.clientX - pointer.lastX) * (TOUCH_TURN / MOUSE_SENS);
      pointer.lastX = e.clientX;
    }
  });
  function lookEnd(e) {
    if (pointer.lookId === e.pointerId) pointer.lookId = null;
  }
  wrap.addEventListener("pointerup", lookEnd);
  wrap.addEventListener("pointercancel", lookEnd);

  document.getElementById("btn-fire").addEventListener("pointerdown", (e) => { fireHeld = true; e.preventDefault(); });
  document.getElementById("btn-fire").addEventListener("pointerup", () => { fireHeld = false; });
  document.getElementById("btn-fire").addEventListener("pointercancel", () => { fireHeld = false; });
  document.getElementById("btn-use").addEventListener("pointerdown", (e) => { useHeld = true; e.preventDefault(); });
  document.getElementById("btn-use").addEventListener("pointerup", () => { useHeld = false; });
  document.getElementById("btn-use").addEventListener("pointercancel", () => { useHeld = false; });
  document.querySelectorAll(".wep-btns button").forEach((b) => {
    b.addEventListener("click", () => {
      const w = +b.getAttribute("data-wep");
      if (w === 2 && (!player || !player.hasMg)) return;
      if (player) player.weapon = w;
      updateTouchVis();
    });
  });

  function togglePause() {
    if (mode === "play") {
      mode = "pause";
      releasePointer();
      applyLang();
      showOverlay("pause");
    } else if (mode === "pause") {
      mode = "play";
      hideOverlays();
      lastT = performance.now();
      updateTouchVis();
    }
  }
  function toggleFullscreen() {
    const el = document.documentElement;
    if (!document.fullscreenElement) el.requestFullscreen && el.requestFullscreen().catch(() => {});
    else document.exitFullscreen && document.exitFullscreen();
  }
  function toggleMute() {
    muted = !muted;
    applyLang();
    if (!muted) { ensureAudio(); if (audio && audio.ac.state === "suspended") audio.ac.resume(); }
  }

  document.getElementById("btn-start").addEventListener("click", startGame);
  document.getElementById("btn-help").addEventListener("click", () => { applyLang(); showOverlay("help"); });
  document.getElementById("btn-help-back").addEventListener("click", () => showOverlay("title"));
  document.getElementById("btn-lang").addEventListener("click", toggleLang);
  document.getElementById("btn-lang-2").addEventListener("click", toggleLang);
  document.getElementById("btn-resume").addEventListener("click", togglePause);
  document.getElementById("btn-mute").addEventListener("click", toggleMute);
  document.getElementById("btn-quit").addEventListener("click", goTitle);
  document.getElementById("btn-next").addEventListener("click", nextLevel);
  document.getElementById("btn-win-again").addEventListener("click", startGame);
  document.getElementById("btn-retry").addEventListener("click", retryLevel);
  document.getElementById("btn-dead-quit").addEventListener("click", goTitle);
  document.getElementById("btn-pause").addEventListener("click", togglePause);
  document.getElementById("btn-fs").addEventListener("click", toggleFullscreen);

  window.addEventListener("blur", () => {
    if (mode === "play" && !/(\?|&)test=1\b/.test(location.search)) togglePause();
  });

  function validateMaps() {
    LEVELS.forEach((lv, i) => {
      const w = Math.max(...lv.map.map((r) => r.length));
      const joined = lv.map.map((r) => r.length < w ? r + "#".repeat(w - r.length) : r);
      const body = joined.join("");
      if (!body.includes("P")) console.warn("Level", i, "missing P");
      if (!body.includes("X")) console.warn("Level", i, "missing X");
    });
  }

  buildTextures();
  buildSprites();
  applyLang();
  validateMaps();
  levelIndex = 0;
  parseLevel(0);
  player.x += player.dirX * 0.2;
  render();
  showOverlay("title");
  requestAnimationFrame(loop);

  window.Ravnborg = {
    start: startGame,
    pause: togglePause,
    setLang: (l) => { lang = l === "en" ? "en" : "no"; applyLang(); },
    get state() { return { mode, levelIndex, score, player, lang, muted, mapW, mapH, enemies: enemies.length, items: items.length }; },
    get player() { return player; },
    goLevel: (i) => { levelIndex = i; player = null; parseLevel(i); mode = "play"; hideOverlays(); },
    completeLevel,
    SFX
  };
})();
