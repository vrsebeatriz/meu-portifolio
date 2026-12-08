// Renderização em ASCII com WebGL: um atlas com os caracteres numa textura,
// e o shader escolhe qual caractere desenhar em cada célula da grade.

export type RGB = [number, number, number];

// A rampa do donut.c (Andy Sloane, 2006), do mais vazio ao mais denso.
export const RAMP = " .,-~:;=!*#$@";

// Atlas = rampa + o que for preciso para escrever código e nomes de tecnologias.
const EXTRA = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789{}()[]<>/_'\"+%&|?·";
const CHARSET = Array.from(new Set((RAMP + EXTRA).split(""))).join("");

/** Converte um texto em índices do atlas (caracteres desconhecidos viram espaço). */
function toIndices(text: string) {
  return Array.from(text.normalize("NFD").replace(/[̀-ͯ]/g, "")).map((ch) => {
    const i = CHARSET.indexOf(ch);
    return i < 0 ? 0 : i;
  });
}

const VS = `
attribute vec2 aPosition;
varying vec2 vUv;
void main () {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const COMMON = `
precision highp float;
varying vec2 vUv;
uniform vec2 uRes;       // área da grade em px
uniform vec2 uCell;      // tamanho da célula em px
uniform float uTime;
uniform sampler2D uAtlas;
uniform float uAtlasN;   // caracteres no atlas
uniform float uRamp;     // caracteres da rampa (início do atlas)
uniform sampler2D uHeat; // "calor" do cursor por célula (0..1)
uniform sampler2D uText; // texto escondido: índice do atlas por célula

float hash (vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

float noise (vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm (vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.02; a *= 0.5; }
  return v;
}

// Origem no canto superior esquerdo, em px.
vec2 pixel () { return vec2(vUv.x, 1.0 - vUv.y) * uRes; }

float glyph (float idx, vec2 inCell) {
  return texture2D(uAtlas, vec2((idx + clamp(inCell.x, 0.02, 0.98)) / uAtlasN, 1.0 - inCell.y)).r;
}

float randomGlyph (vec2 cell, float speed) {
  return 1.0 + floor(hash(cell * 1.7 + floor(uTime * speed)) * (uRamp - 1.0));
}

float textAt (vec2 cuv) { return floor(texture2D(uText, cuv).r * 255.0 + 0.5); }
`;

// Hero e rodapé: um formato (toro ou ruído) e, sob o cursor, o código escondido.
const FIELD_FS = `${COMMON}
uniform vec3 uInk;
uniform float uAlpha;
uniform sampler2D uShape;
uniform float uUseShape;
void main () {
  vec2 px = pixel();
  vec2 cell = floor(px / uCell);
  vec2 grid = floor(uRes / uCell);
  vec2 cuv = (cell + 0.5) / grid;
  vec2 inCell = fract(px / uCell);

  float v;
  float idx;
  float a;
  if (uUseShape > 0.5) {
    // Toro calculado na CPU: 0 = vazio, senão luminosidade.
    v = texture2D(uShape, cuv).r;
    idx = v > 0.001 ? 1.0 + floor(v * (uRamp - 1.5)) : 0.0;
    a = uAlpha * (0.45 + 0.55 * v);
    // Some perto do topo (menu) e da base (legendas), como no modo de ruído.
    a *= smoothstep(0.0, 0.16, cuv.y) * smoothstep(0.0, 0.14, 1.0 - cuv.y);
  } else {
    // Ruído com distorção de domínio: formas orgânicas que andam devagar.
    vec2 p = cuv * vec2(uRes.x / uRes.y, 1.0) * 2.4;
    float t = uTime;
    vec2 q = vec2(fbm(p + vec2(0.0, t * 0.05)), fbm(p + vec2(5.2, 1.3) - t * 0.04));
    v = smoothstep(0.4, 0.84, fbm(p + 2.2 * q + t * 0.025));
    v *= smoothstep(0.02, 0.2, cuv.y) * smoothstep(0.02, 0.22, 1.0 - cuv.y);
    idx = floor(v * (uRamp - 1.0) + 0.5);
    a = uAlpha * (0.3 + 0.7 * v);
  }

  // Sob o cursor, o código escondido aparece (com chiado na borda).
  float heat = texture2D(uHeat, cuv).r;
  if (heat > 0.08) {
    float code = textAt(cuv);
    if (hash(cell + floor(uTime * 24.0)) < 0.35 * (1.0 - heat)) code = randomGlyph(cell, 24.0);
    if (code > 0.5) { idx = code; a = max(a, min(0.95, 0.3 + heat)); }
  }

  float g = glyph(idx, inCell);
  a *= g;
  gl_FragColor = vec4(uInk * a, a);
}`;

// ---------------------------------------------------------------------------

type Uniforms = Record<string, WebGLUniformLocation | null>;

class Program {
  program: WebGLProgram;
  u: Uniforms = {};
  constructor(gl: WebGLRenderingContext, vs: string, fs: string) {
    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
      return s;
    };
    const p = gl.createProgram()!;
    gl.attachShader(p, compile(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
    gl.bindAttribLocation(p, 0, "aPosition");
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? "link");
    this.program = p;
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) {
      const name = gl.getActiveUniform(p, i)!.name;
      this.u[name] = gl.getUniformLocation(p, name);
    }
  }
}

function uploadBytes(gl: WebGLRenderingContext, tex: WebGLTexture, w: number, h: number, data: Uint8Array) {
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, w, h, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, data);
}

/** Grade de "calor" deixada pelo cursor: sobe onde ele passa e esfria sozinha. */
export class HeatGrid {
  cols = 1;
  rows = 1;
  data = new Float32Array(1);
  private bytes = new Uint8Array(1);
  private ripples: { x: number; y: number; t0: number }[] = [];

  resize(cols: number, rows: number) {
    if (cols === this.cols && rows === this.rows) return;
    this.cols = Math.max(1, cols);
    this.rows = Math.max(1, rows);
    this.data = new Float32Array(this.cols * this.rows);
    this.bytes = new Uint8Array(this.cols * this.rows);
  }

  /** x, y em células. */
  add(x: number, y: number, radius: number, amount: number) {
    const r = Math.ceil(radius * 2);
    for (let j = Math.max(0, Math.floor(y - r)); j <= Math.min(this.rows - 1, Math.ceil(y + r)); j++) {
      for (let i = Math.max(0, Math.floor(x - r)); i <= Math.min(this.cols - 1, Math.ceil(x + r)); i++) {
        const d2 = (i + 0.5 - x) ** 2 + (j + 0.5 - y) ** 2;
        const k = j * this.cols + i;
        this.data[k] = Math.min(1, this.data[k] + amount * Math.exp(-d2 / (radius * radius)));
      }
    }
  }

  ripple(x: number, y: number) {
    this.ripples.push({ x, y, t0: performance.now() });
  }

  /** Esfria e avança as ondas. Retorna se ainda há algo acontecendo. */
  update(decay: number) {
    const now = performance.now();
    this.ripples = this.ripples.filter((rp) => now - rp.t0 < 1400);
    for (const rp of this.ripples) {
      const age = (now - rp.t0) / 1000;
      const radius = age * 38; // células por segundo
      const strength = 1 - age / 1.4;
      const steps = Math.max(12, Math.floor(radius * 4));
      for (let s = 0; s < steps; s++) {
        const a = (s / steps) * Math.PI * 2;
        this.add(rp.x + Math.cos(a) * radius, rp.y + Math.sin(a) * radius * 0.62, 1.2, 0.5 * strength);
      }
    }
    let active = this.ripples.length > 0;
    for (let k = 0; k < this.data.length; k++) {
      const v = this.data[k] * decay;
      this.data[k] = v < 0.004 ? 0 : v;
      if (v > 0.004) active = true;
      this.bytes[k] = Math.round(this.data[k] * 255);
    }
    return active;
  }

  upload(gl: WebGLRenderingContext, tex: WebGLTexture) {
    uploadBytes(gl, tex, this.cols, this.rows, this.bytes);
  }
}

/**
 * O donut.c em JavaScript: percorre a superfície de um toro, gira, projeta
 * na grade de células com z-buffer e guarda a iluminação de cada célula.
 */
export class Torus {
  private zbuf = new Float32Array(1);
  out = new Uint8Array(1);

  render(
    cols: number,
    rows: number,
    cellAspect: number, // altura / largura da célula
    a: number,
    b: number,
    light: [number, number, number],
    center: [number, number], // fração da grade
    size: number, // raio externo em fração da altura da grade
  ) {
    const n = cols * rows;
    if (this.zbuf.length !== n) {
      this.zbuf = new Float32Array(n);
      this.out = new Uint8Array(n);
    }
    this.zbuf.fill(0);
    this.out.fill(0);

    const R1 = 1;
    const R2 = 2;
    const K2 = 6;
    const K1 = (rows * size * K2) / (R1 + R2);
    const cx = cols * center[0];
    const cy = rows * center[1];
    const ll = Math.hypot(...light) || 1;
    const lx = light[0] / ll, ly = light[1] / ll, lz = light[2] / ll;
    const cA = Math.cos(a), sA = Math.sin(a), cB = Math.cos(b), sB = Math.sin(b);
    // Passo proporcional ao tamanho na tela, para não abrir buracos.
    const px = Math.max(8, rows * size);
    const thetaStep = Math.min(0.07, 1.6 / px);
    const phiStep = Math.min(0.03, 0.6 / px);

    for (let theta = 0; theta < Math.PI * 2; theta += thetaStep) {
      const ct = Math.cos(theta), st = Math.sin(theta);
      const circleX = R2 + R1 * ct;
      const circleY = R1 * st;
      for (let phi = 0; phi < Math.PI * 2; phi += phiStep) {
        const cp = Math.cos(phi), sp = Math.sin(phi);
        const x = circleX * (cB * cp + sA * sB * sp) - circleY * cA * sB;
        const y = circleX * (sB * cp - sA * cB * sp) + circleY * cA * cB;
        const z = K2 + cA * circleX * sp + circleY * sA;
        const ooz = 1 / z;
        // A célula é mais alta que larga: estica o x para o toro não ficar achatado.
        const xp = Math.floor(cx + K1 * ooz * x * cellAspect);
        const yp = Math.floor(cy - K1 * ooz * y);
        if (xp < 0 || yp < 0 || xp >= cols || yp >= rows) continue;
        const k = yp * cols + xp;
        if (ooz <= this.zbuf[k]) continue;
        this.zbuf[k] = ooz;
        const nx = ct * (cB * cp + sA * sB * sp) - st * cA * sB;
        const ny = ct * (sB * cp - sA * cB * sp) + st * cA * cB;
        const nz = cA * ct * sp + st * sA;
        const L = nx * lx + ny * ly - nz * lz;
        // De costas para a luz fica um ponto, para o contorno não sumir.
        this.out[k] = Math.max(5, Math.round(Math.max(0, L) * 255));
      }
    }
    return this.out;
  }
}

function makeTexture(gl: WebGLRenderingContext, filter: number) {
  const t = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
}

/** Desenha todos os caracteres do CHARSET lado a lado (branco no transparente). */
function buildAtlas(cellW: number, cellH: number) {
  const scale = 3;
  const w = Math.round(cellW * scale);
  const h = Math.round(cellH * scale);
  const c = document.createElement("canvas");
  c.width = w * CHARSET.length;
  c.height = h;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `500 ${Math.round(h * 0.74)}px ui-monospace, "Cascadia Mono", Consolas, Menlo, monospace`;
  for (let i = 0; i < CHARSET.length; i++) ctx.fillText(CHARSET[i], i * w + w / 2, h / 2 + h * 0.04);
  return c;
}

/** Base comum: contexto, quad, atlas, grade de calor e texto escondido. */
abstract class AsciiBase {
  protected gl: WebGLRenderingContext;
  protected atlas: WebGLTexture;
  protected heatTex: WebGLTexture;
  protected textTex: WebGLTexture;
  heat = new HeatGrid();
  private textSource: string[] = [" "];
  protected t0 = performance.now();

  protected constructor(protected canvas: HTMLCanvasElement, protected cellCss: [number, number], opaque: boolean) {
    const gl = canvas.getContext("webgl", { alpha: !opaque, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
    if (!gl) throw new Error("sem WebGL");
    this.gl = gl;

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(0);

    this.atlas = makeTexture(gl, gl.LINEAR);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, buildAtlas(cellCss[0], cellCss[1]));
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);

    this.heatTex = makeTexture(gl, gl.LINEAR);
    this.textTex = makeTexture(gl, gl.NEAREST);
    this.resize();
  }

  get dpr() {
    return Math.min(window.devicePixelRatio || 1, 2);
  }

  /** Tamanho da célula em px do canvas. */
  protected get cellPx(): [number, number] {
    return [this.cellCss[0] * this.dpr, this.cellCss[1] * this.dpr];
  }

  get cellAspect() {
    return this.cellCss[1] / this.cellCss[0];
  }

  /** Ajusta o canvas ao tamanho na tela. Retorna se a grade mudou. */
  resize() {
    const w = Math.max(1, Math.floor(this.canvas.clientWidth * this.dpr));
    const h = Math.max(1, Math.floor(this.canvas.clientHeight * this.dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    const [cw, ch] = this.cellPx;
    const cols = Math.max(1, Math.floor(w / cw));
    const rows = Math.max(1, Math.floor(h / ch));
    const changed = cols !== this.heat.cols || rows !== this.heat.rows;
    this.heat.resize(cols, rows);
    if (changed) this.layoutText();
    return changed;
  }

  /**
   * Define o texto escondido. Cada linha da grade usa uma linha do texto,
   * repetida e deslocada, para preencher a largura toda.
   */
  setText(lines: string[]) {
    this.textSource = lines.length ? lines : [" "];
    this.layoutText();
  }

  private layoutText() {
    const { cols, rows } = this.heat;
    const data = new Uint8Array(cols * rows);
    for (let r = 0; r < rows; r++) {
      const idx = toIndices(this.textSource[r % this.textSource.length] || " ");
      const offset = (r * 11) % idx.length;
      for (let c = 0; c < cols; c++) data[r * cols + c] = idx[(c + offset) % idx.length];
    }
    uploadBytes(this.gl, this.textTex, cols, rows, data);
  }

  /** Converte uma posição na tela para coordenadas de célula. */
  toCell(clientX: number, clientY: number) {
    const r = this.canvas.getBoundingClientRect();
    return { x: ((clientX - r.left) / r.width) * this.heat.cols, y: ((clientY - r.top) / r.height) * this.heat.rows };
  }

  get time() {
    return (performance.now() - this.t0) / 1000;
  }

  protected bindCommon(p: Program) {
    const gl = this.gl;
    gl.useProgram(p.program);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    // A grade inteira de células (sem sobra na borda) se alinha com as texturas.
    const [cw, ch] = this.cellPx;
    gl.uniform2f(p.u.uRes, this.heat.cols * cw, this.heat.rows * ch);
    gl.uniform2f(p.u.uCell, cw, ch);
    gl.uniform1f(p.u.uTime, this.time);
    gl.uniform1f(p.u.uAtlasN, CHARSET.length);
    gl.uniform1f(p.u.uRamp, RAMP.length);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.atlas);
    gl.uniform1i(p.u.uAtlas, 0);
    gl.activeTexture(gl.TEXTURE1);
    this.heat.upload(gl, this.heatTex);
    gl.uniform1i(p.u.uHeat, 1);
    gl.activeTexture(gl.TEXTURE4);
    gl.bindTexture(gl.TEXTURE_2D, this.textTex);
    gl.uniform1i(p.u.uText, 4);
  }

  protected draw() {
    this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, 4);
  }
}

/** Campo de caracteres do hero e do rodapé. */
export class AsciiField extends AsciiBase {
  private prog: Program;
  private shapeTex: WebGLTexture;
  private useShape = false;
  ink: RGB = [0, 0, 0];
  alpha = 0.5;

  static create(canvas: HTMLCanvasElement, cell: [number, number]) {
    try {
      return new AsciiField(canvas, cell);
    } catch {
      return null;
    }
  }

  private constructor(canvas: HTMLCanvasElement, cell: [number, number]) {
    super(canvas, cell, false);
    this.prog = new Program(this.gl, VS, FIELD_FS);
    this.shapeTex = makeTexture(this.gl, this.gl.NEAREST);
  }

  /** Luminosidade por célula (0 = vazio), do tamanho da grade. */
  setShape(data: Uint8Array) {
    this.useShape = true;
    uploadBytes(this.gl, this.shapeTex, this.heat.cols, this.heat.rows, data);
  }

  render() {
    const gl = this.gl;
    this.bindCommon(this.prog);
    gl.uniform3f(this.prog.u.uInk, ...this.ink);
    gl.uniform1f(this.prog.u.uAlpha, this.alpha);
    gl.uniform1f(this.prog.u.uUseShape, this.useShape ? 1 : 0);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, this.shapeTex);
    gl.uniform1i(this.prog.u.uShape, 2);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    this.draw();
  }
}

/** Lê uma cor "r g b" das variáveis CSS do tema. */
export function cssColor(name: string): RGB {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim().split(/\s+/).map(Number);
  return [raw[0] / 255, raw[1] / 255, raw[2] / 255];
}
