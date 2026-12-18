/**
 * Generates eight visually distinct reference fixtures for the local image
 * analyser. They are real PNG files drawn here, not screenshots of third
 * party websites, so tests do not depend on external assets or licences.
 */
import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const OUT = "e2e/fixtures/references";
await mkdir(OUT, { recursive: true });

const fixtures = {
  "dashboard.png": {
    width: 1280,
    height: 800,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="800">
      <rect width="1280" height="800" fill="#0f1012"/>
      <rect x="0" y="0" width="220" height="800" fill="#15171a"/>
      <rect x="24" y="30" width="110" height="16" rx="4" fill="#3b82f6"/>
      <rect x="24" y="82" width="150" height="10" rx="3" fill="#3a3f47"/>
      <rect x="24" y="112" width="120" height="10" rx="3" fill="#3a3f47"/>
      <rect x="24" y="142" width="140" height="10" rx="3" fill="#3a3f47"/>
      <rect x="24" y="172" width="96" height="10" rx="3" fill="#3a3f47"/>
      <rect x="250" y="30" width="420" height="28" rx="6" fill="#d9dde3"/>
      <rect x="1110" y="26" width="130" height="34" rx="8" fill="#22c55e"/>
      <g>
        <rect x="250" y="92" width="310" height="168" rx="12" fill="#17191d" stroke="#2c3037"/>
        <rect x="272" y="114" width="90" height="12" rx="3" fill="#c7ccd3"/>
        <rect x="272" y="150" width="120" height="38" rx="4" fill="#3b82f6"/>
        <rect x="272" y="208" width="250" height="8" rx="2" fill="#30343b"/>
        <rect x="272" y="226" width="190" height="8" rx="2" fill="#30343b"/>
      </g>
      <g>
        <rect x="586" y="92" width="310" height="168" rx="12" fill="#17191d" stroke="#2c3037"/>
        <rect x="608" y="114" width="120" height="12" rx="3" fill="#c7ccd3"/>
        <rect x="608" y="150" width="240" height="18" rx="4" fill="#22c55e"/>
        <rect x="608" y="180" width="180" height="18" rx="4" fill="#a855f7"/>
        <rect x="608" y="218" width="230" height="8" rx="2" fill="#30343b"/>
      </g>
      <g>
        <rect x="922" y="92" width="318" height="168" rx="12" fill="#17191d" stroke="#2c3037"/>
        <rect x="944" y="114" width="100" height="12" rx="3" fill="#c7ccd3"/>
        <circle cx="1010" cy="190" r="44" fill="#3b82f6"/>
        <circle cx="1036" cy="190" r="44" fill="#22c55e" opacity="0.8"/>
        <circle cx="1068" cy="190" r="44" fill="#a855f7" opacity="0.7"/>
      </g>
      <g>
        <rect x="250" y="288" width="646" height="214" rx="12" fill="#17191d" stroke="#2c3037"/>
        <rect x="274" y="312" width="140" height="14" rx="3" fill="#c7ccd3"/>
        ${Array.from({ length: 9 }, (_, i) => `<rect x="${280 + i * 64}" y="${390 + (i % 4) * 18}" width="38" height="${120 - (i % 4) * 22}" rx="4" fill="${i % 3 === 0 ? "#3b82f6" : i % 3 === 1 ? "#22c55e" : "#a855f7"}"/>`).join("")}
        <rect x="276" y="462" width="590" height="8" rx="2" fill="#30343b"/>
      </g>
      <g>
        <rect x="922" y="288" width="318" height="214" rx="12" fill="#17191d" stroke="#2c3037"/>
        <rect x="946" y="312" width="110" height="12" rx="3" fill="#c7ccd3"/>
        ${Array.from({ length: 5 }, (_, i) => `<rect x="946" y="${346 + i * 28}" width="${230 - i * 26}" height="12" rx="3" fill="${i === 0 ? "#22c55e" : "#3b82f6"}"/>`).join("")}
      </g>
      <g>
        <rect x="250" y="530" width="990" height="220" rx="12" fill="#17191d" stroke="#2c3037"/>
        <rect x="274" y="554" width="160" height="14" rx="3" fill="#c7ccd3"/>
        ${Array.from({ length: 6 }, (_, i) => `<rect x="274" y="${592 + i * 24}" width="${920 - (i % 2) * 110}" height="10" rx="3" fill="#30343b"/><rect x="${1010 + (i % 2) * 30}" y="${592 + i * 24}" width="90" height="10" rx="3" fill="${i % 2 === 0 ? "#3b82f6" : "#22c55e"}"/>`).join("")}
      </g>
    </svg>`,
  },
  "minimal.png": {
    width: 1280,
    height: 800,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="800">
      <rect width="1280" height="800" fill="#f7f7f5"/>
      <rect x="84" y="64" width="92" height="16" fill="#161616"/>
      <rect x="1054" y="64" width="60" height="12" fill="#7a7a78"/>
      <rect x="1132" y="64" width="60" height="12" fill="#7a7a78"/>
      <rect x="84" y="188" width="640" height="72" fill="#161616"/>
      <rect x="84" y="278" width="510" height="72" fill="#161616"/>
      <rect x="84" y="386" width="420" height="14" fill="#8b8b88"/>
      <rect x="84" y="412" width="360" height="14" fill="#8b8b88"/>
      <rect x="84" y="486" width="170" height="46" rx="4" fill="#161616"/>
      <rect x="806" y="188" width="390" height="346" fill="#e8e8e4"/>
      <rect x="806" y="560" width="390" height="12" fill="#c4c4c0"/>
      <rect x="806" y="586" width="280" height="12" fill="#c4c4c0"/>
      <rect x="84" y="690" width="1112" height="2" fill="#d8d8d4"/>
      <rect x="84" y="722" width="140" height="10" fill="#a9a9a5"/>
      <rect x="1056" y="722" width="140" height="10" fill="#a9a9a5"/>
    </svg>`,
  },
  "cyberpunk.png": {
    width: 1280,
    height: 800,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="800">
      <rect width="1280" height="800" fill="#0b0618"/>
      <circle cx="1030" cy="200" r="250" fill="#ff2bd6" opacity="0.55"/>
      <circle cx="230" cy="640" r="260" fill="#21f3ff" opacity="0.5"/>
      <polygon points="0,500 1280,260 1280,360 0,600" fill="#7c3aed" opacity="0.65"/>
      <polygon points="0,680 1280,520 1280,560 0,720" fill="#ff2bd6" opacity="0.8"/>
      <rect x="80" y="70" width="170" height="22" fill="#21f3ff"/>
      <rect x="80" y="160" width="580" height="64" fill="#ff2bd6"/>
      <rect x="80" y="242" width="420" height="64" fill="#21f3ff"/>
      <rect x="80" y="340" width="340" height="16" fill="#f5d0fe"/>
      <rect x="80" y="370" width="280" height="16" fill="#f5d0fe"/>
      <rect x="800" y="470" width="380" height="220" rx="10" fill="#180b33" stroke="#21f3ff" stroke-width="4"/>
      <rect x="830" y="502" width="150" height="18" fill="#ff2bd6"/>
      ${Array.from({ length: 5 }, (_, i) => `<rect x="830" y="${540 + i * 26}" width="${310 - i * 30}" height="10" fill="#21f3ff"/>`).join("")}
      <rect x="80" y="520" width="190" height="56" fill="#7c3aed"/>
      <rect x="300" y="520" width="190" height="56" fill="#ff2bd6"/>
      ${Array.from({ length: 12 }, (_, i) => `<rect x="${i * 108}" y="780" width="70" height="20" fill="${i % 2 ? "#21f3ff" : "#ff2bd6"}"/>`).join("")}
    </svg>`,
  },
  "liquid-glass.png": {
    width: 1280,
    height: 800,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="800">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#67e8f9"/>
          <stop offset="0.35" stop-color="#a78bfa"/>
          <stop offset="0.68" stop-color="#f9a8d4"/>
          <stop offset="1" stop-color="#6ee7b7"/>
        </linearGradient>
        <radialGradient id="blobA"><stop offset="0" stop-color="#f472b6"/><stop offset="1" stop-color="#f472b6" stop-opacity="0"/></radialGradient>
        <radialGradient id="blobB"><stop offset="0" stop-color="#22d3ee"/><stop offset="1" stop-color="#22d3ee" stop-opacity="0"/></radialGradient>
        <radialGradient id="blobC"><stop offset="0" stop-color="#a78bfa"/><stop offset="1" stop-color="#a78bfa" stop-opacity="0"/></radialGradient>
      </defs>
      <rect width="1280" height="800" fill="url(#bg)"/>
      <circle cx="280" cy="220" r="340" fill="url(#blobA)"/>
      <circle cx="1010" cy="600" r="380" fill="url(#blobB)"/>
      <circle cx="700" cy="140" r="300" fill="url(#blobC)"/>
      <rect x="90" y="74" width="1100" height="88" rx="44" fill="#ffffff" fill-opacity="0.32" stroke="#ffffff" stroke-opacity="0.7" stroke-width="2"/>
      <rect x="120" y="108" width="150" height="18" rx="9" fill="#ffffff" fill-opacity="0.85"/>
      <rect x="880" y="98" width="130" height="40" rx="20" fill="#ffffff" fill-opacity="0.45" stroke="#ffffff" stroke-opacity="0.7"/>
      <rect x="1034" y="98" width="130" height="40" rx="20" fill="#ffffff" fill-opacity="0.45" stroke="#ffffff" stroke-opacity="0.7"/>
      <rect x="90" y="210" width="650" height="430" rx="36" fill="#ffffff" fill-opacity="0.28" stroke="#ffffff" stroke-opacity="0.65" stroke-width="2"/>
      <rect x="130" y="252" width="420" height="44" rx="12" fill="#ffffff" fill-opacity="0.82"/>
      <rect x="130" y="316" width="520" height="18" rx="9" fill="#ffffff" fill-opacity="0.55"/>
      <rect x="130" y="352" width="450" height="18" rx="9" fill="#ffffff" fill-opacity="0.55"/>
      <rect x="130" y="532" width="190" height="56" rx="28" fill="#ffffff" fill-opacity="0.68"/>
      <rect x="770" y="210" width="420" height="200" rx="32" fill="#ffffff" fill-opacity="0.26" stroke="#ffffff" stroke-opacity="0.65" stroke-width="2"/>
      <rect x="812" y="250" width="170" height="22" rx="11" fill="#ffffff" fill-opacity="0.75"/>
      <rect x="812" y="302" width="300" height="14" rx="7" fill="#ffffff" fill-opacity="0.5"/>
      <rect x="812" y="328" width="230" height="14" rx="7" fill="#ffffff" fill-opacity="0.5"/>
      <rect x="770" y="440" width="420" height="200" rx="32" fill="#ffffff" fill-opacity="0.26" stroke="#ffffff" stroke-opacity="0.65" stroke-width="2"/>
      <circle cx="840" cy="530" r="34" fill="#ffffff" fill-opacity="0.6"/>
      <rect x="900" y="512" width="190" height="18" rx="9" fill="#ffffff" fill-opacity="0.75"/>
      <rect x="900" y="546" width="240" height="12" rx="6" fill="#ffffff" fill-opacity="0.5"/>
    </svg>`,
  },
  "brutalism.png": {
    width: 1280,
    height: 800,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="800">
      <rect width="1280" height="800" fill="#f4f1e8"/>
      <rect x="0" y="0" width="1280" height="74" fill="#111111"/>
      <rect x="36" y="22" width="160" height="30" fill="#ffd400"/>
      <text x="252" y="50" font-family="Arial Black, Arial, sans-serif" font-size="30" font-weight="900" fill="#f4f1e8">RAW / TYPE / SYSTEM</text>
      <rect x="36" y="116" width="760" height="206" fill="#111111"/>
      <text x="64" y="214" font-family="Arial Black, Arial, sans-serif" font-size="94" font-weight="900" fill="#ffd400">BRUTAL</text>
      <text x="64" y="302" font-family="Arial Black, Arial, sans-serif" font-size="94" font-weight="900" fill="#f4f1e8">LAYOUT</text>
      <rect x="836" y="116" width="408" height="206" fill="#1d4ed8" stroke="#111111" stroke-width="10"/>
      <text x="872" y="210" font-family="Arial Black, Arial, sans-serif" font-size="64" font-weight="900" fill="#f4f1e8">NO</text>
      <text x="872" y="282" font-family="Arial Black, Arial, sans-serif" font-size="64" font-weight="900" fill="#f4f1e8">GRID</text>
      <rect x="36" y="360" width="392" height="300" fill="#ef4444" stroke="#111111" stroke-width="10"/>
      <rect x="468" y="360" width="360" height="300" fill="#ffd400" stroke="#111111" stroke-width="10"/>
      <text x="500" y="470" font-family="Arial Black, Arial, sans-serif" font-size="48" font-weight="900" fill="#111111">LOUD</text>
      <text x="500" y="540" font-family="Arial Black, Arial, sans-serif" font-size="48" font-weight="900" fill="#111111">&amp; HONEST</text>
      <rect x="868" y="360" width="376" height="300" fill="#111111"/>
      ${Array.from({ length: 7 }, (_, i) => `<rect x="900" y="${400 + i * 34}" width="${300 - (i % 3) * 50}" height="16" fill="#f4f1e8"/>`).join("")}
      <rect x="36" y="704" width="1208" height="66" fill="#111111"/>
      <text x="64" y="748" font-family="Arial Black, Arial, sans-serif" font-size="32" font-weight="900" fill="#ffd400">OPEN 09:00 — 23:00</text>
    </svg>`,
  },
  "mobile.png": {
    width: 390,
    height: 844,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="390" height="844">
      <rect width="390" height="844" fill="#f4f6fb"/>
      <rect x="24" y="46" width="96" height="14" rx="7" fill="#8a93a6"/>
      <rect x="24" y="78" width="210" height="30" rx="8" fill="#111827"/>
      <circle cx="344" cy="86" r="22" fill="#2563eb"/>
      <rect x="24" y="140" width="342" height="150" rx="22" fill="#ffffff" stroke="#e2e8f0"/>
      <rect x="46" y="166" width="120" height="14" rx="7" fill="#94a3b8"/>
      <rect x="46" y="196" width="190" height="30" rx="8" fill="#111827"/>
      <rect x="46" y="244" width="108" height="26" rx="13" fill="#2563eb"/>
      <rect x="168" y="244" width="88" height="26" rx="13" fill="#e2e8f0"/>
      <rect x="24" y="314" width="164" height="150" rx="20" fill="#ffffff" stroke="#e2e8f0"/>
      <rect x="202" y="314" width="164" height="150" rx="20" fill="#dbeafe"/>
      <circle cx="68" cy="354" r="18" fill="#60a5fa"/>
      <rect x="48" y="392" width="100" height="14" rx="7" fill="#111827"/>
      <rect x="48" y="418" width="76" height="10" rx="5" fill="#94a3b8"/>
      <rect x="226" y="354" width="100" height="14" rx="7" fill="#1d4ed8"/>
      <rect x="226" y="380" width="76" height="10" rx="5" fill="#60a5fa"/>
      <rect x="24" y="488" width="342" height="82" rx="18" fill="#ffffff" stroke="#e2e8f0"/>
      <circle cx="66" cy="529" r="20" fill="#e0e7ff"/>
      <rect x="100" y="512" width="170" height="14" rx="7" fill="#111827"/>
      <rect x="100" y="536" width="120" height="10" rx="5" fill="#94a3b8"/>
      <rect x="24" y="594" width="342" height="82" rx="18" fill="#ffffff" stroke="#e2e8f0"/>
      <circle cx="66" cy="635" r="20" fill="#dcfce7"/>
      <rect x="100" y="618" width="150" height="14" rx="7" fill="#111827"/>
      <rect x="100" y="642" width="190" height="10" rx="5" fill="#94a3b8"/>
      <rect x="24" y="728" width="342" height="78" rx="26" fill="#111827"/>
      <circle cx="78" cy="767" r="16" fill="#2563eb"/>
      <circle cx="152" cy="767" r="12" fill="#475569"/>
      <circle cx="216" cy="767" r="12" fill="#475569"/>
      <circle cx="280" cy="767" r="12" fill="#475569"/>
    </svg>`,
  },
  "portfolio.png": {
    width: 1280,
    height: 800,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="800">
      <rect width="1280" height="800" fill="#f3ede2"/>
      <rect x="72" y="56" width="130" height="16" fill="#2a2118"/>
      <rect x="1020" y="56" width="80" height="12" fill="#8b7a66"/>
      <rect x="1124" y="56" width="80" height="12" fill="#8b7a66"/>
      <rect x="72" y="148" width="700" height="62" fill="#241a12"/>
      <rect x="72" y="228" width="600" height="62" fill="#241a12"/>
      <rect x="72" y="308" width="520" height="62" fill="#b45309"/>
      <rect x="72" y="410" width="420" height="16" fill="#6b5a48"/>
      <rect x="72" y="440" width="360" height="16" fill="#6b5a48"/>
      <rect x="846" y="132" width="362" height="392" fill="#c2410c"/>
      <circle cx="980" cy="286" r="92" fill="#f59e0b"/>
      <rect x="846" y="524" width="180" height="14" fill="#3a2c20"/>
      <rect x="846" y="550" width="260" height="12" fill="#8b7a66"/>
      <rect x="72" y="560" width="702" height="2" fill="#c9b9a3"/>
      <rect x="72" y="596" width="220" height="150" fill="#b45309"/>
      <rect x="316" y="596" width="220" height="150" fill="#1c1917"/>
      <rect x="560" y="596" width="214" height="150" fill="#d6c7b2"/>
      <rect x="72" y="770" width="300" height="10" fill="#8b7a66"/>
      <rect x="908" y="770" width="300" height="10" fill="#8b7a66"/>
    </svg>`,
  },
  "spatial-3d.png": {
    width: 1280,
    height: 800,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="800">
      <defs>
        <radialGradient id="space" cx="50%" cy="42%" r="70%">
          <stop offset="0" stop-color="#1d2433"/>
          <stop offset="0.55" stop-color="#0c0e14"/>
          <stop offset="1" stop-color="#06070a"/>
        </radialGradient>
        <radialGradient id="orb" cx="36%" cy="30%" r="72%">
          <stop offset="0" stop-color="#ffffff"/>
          <stop offset="0.18" stop-color="#67e8f9"/>
          <stop offset="0.55" stop-color="#8b5cf6"/>
          <stop offset="0.85" stop-color="#2e1065"/>
          <stop offset="1" stop-color="#09090f"/>
        </radialGradient>
      </defs>
      <rect width="1280" height="800" fill="url(#space)"/>
      <ellipse cx="640" cy="640" rx="430" ry="96" fill="#0a0e18"/>
      ${Array.from({ length: 11 }, (_, i) => `<line x1="${-100 + i * 150}" y1="800" x2="${420 + i * 40}" y2="520" stroke="#2c3a52" stroke-width="2"/>`).join("")}
      ${Array.from({ length: 5 }, (_, i) => `<ellipse cx="640" cy="${530 + i * 26}" rx="${160 + i * 80}" ry="${22 + i * 10}" fill="none" stroke="#2c3a52" stroke-width="2"/>`).join("")}
      <circle cx="640" cy="360" r="154" fill="url(#orb)"/>
      <ellipse cx="640" cy="380" rx="250" ry="56" fill="none" stroke="#67e8f9" stroke-width="6" opacity="0.55" transform="rotate(-18 640 380)"/>
      <circle cx="360" cy="230" r="34" fill="#8b5cf6"/>
      <circle cx="950" cy="286" r="22" fill="#67e8f9"/>
      <rect x="84" y="72" width="160" height="16" rx="4" fill="#e2e8f0"/>
      <rect x="84" y="104" width="260" height="10" rx="3" fill="#7c8799"/>
      <rect x="948" y="660" width="250" height="72" rx="16" fill="#111827" opacity="0.8" stroke="#334155"/>
      <rect x="974" y="684" width="130" height="12" rx="4" fill="#cbd5e1"/>
      <rect x="974" y="706" width="190" height="8" rx="3" fill="#64748b"/>
    </svg>`,
  },
};

for (const [name, spec] of Object.entries(fixtures)) {
  await sharp(Buffer.from(spec.svg)).png({ compressionLevel: 9 }).toFile(`${OUT}/${name}`);
  console.log(`${OUT}/${name}`);
}
