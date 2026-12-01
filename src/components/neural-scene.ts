import { Color, Euler, Matrix4 } from 'three';
import { createAnimationLoop } from '@/lib/animation-loop';

type Selection = { current: number | null };
type Attribute = { data: Float32Array; size: number };

const transform = `
  layout(location = 0) in vec3 intelligence;
  layout(location = 1) in vec3 engineering;
  layout(location = 2) in vec3 creation;
  uniform vec2 shape;
  uniform float assembly;
  uniform mat4 modelView, projection;

  vec3 fieldPosition() {
    return assembly * (intelligence * (1.0 - shape.x - shape.y) + engineering * shape.x + creation * shape.y);
  }
`;

const pointVertex = `#version 300 es
  ${transform}
  layout(location = 3) in float weight;
  layout(location = 4) in vec3 color;
  uniform float size, lightX, time;
  out vec3 pigment;
  out float glow;

  void main() {
    vec3 point = fieldPosition();
    vec4 view = modelView * vec4(point, 1.0);
    gl_Position = projection * view;
    gl_PointSize = weight * size * (6.0 / -view.z);
    float pulse = .90 + .10 * sin(6.0 * point.y - 2.5 * time);
    glow = clamp((view.z + 6.45) * .62, .12, .76) * pulse;
    vec3 tint = vec3(1.0 - shape.x * .23 + shape.y * .24, 1.0 + shape.x * .26, 1.0);
    pigment = color * tint * (.93 + .16 * lightX * point.x);
  }`;

const pointFragment = `#version 300 es
  precision highp float;
  in vec3 pigment;
  in float glow;
  out vec4 outputColor;

  void main() {
    float alpha = (1.0 - smoothstep(.05, .5, distance(gl_PointCoord, vec2(.5)))) * glow;
    outputColor = vec4(pigment, alpha);
  }`;

const lineVertex = `#version 300 es
  ${transform}

  void main() {
    gl_Position = projection * modelView * vec4(fieldPosition(), 1.0);
  }`;

const lineFragment = `#version 300 es
  precision highp float;
  uniform vec2 shape;
  out vec4 outputColor;

  void main() {
    vec3 tint = vec3(.62, .38, .93) + shape.x * vec3(-.21, .24, .05) + shape.y * vec3(.22, .09, .03);
    outputColor = vec4(tint, .2);
  }`;

function createBatch(gl: WebGL2RenderingContext, vertex: string, fragment: string, attributes: Attribute[]) {
  const program = gl.createProgram();
  const vao = gl.createVertexArray();
  const buffers: WebGLBuffer[] = [];
  const shaders: WebGLShader[] = [];
  if (!program || !vao) {
    gl.deleteProgram(program);
    gl.deleteVertexArray(vao);
    throw new Error('Unable to allocate the neural field.');
  }

  try {
    for (const [type, code] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type);
      if (!shader) throw new Error('Unable to allocate a neural field shader.');
      shaders.push(shader);
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'Unable to link shaders.');

    gl.bindVertexArray(vao);
    attributes.forEach(({ data, size }, index) => {
      const buffer = gl.createBuffer();
      if (!buffer) throw new Error('Unable to allocate neural field geometry.');
      buffers.push(buffer);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(index);
      gl.vertexAttribPointer(index, size, gl.FLOAT, false, 0, 0);
    });
    gl.bindVertexArray(null);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
  } catch (error) {
    gl.deleteProgram(program);
    gl.deleteVertexArray(vao);
    buffers.forEach(buffer => gl.deleteBuffer(buffer));
    throw error;
  } finally {
    shaders.forEach(shader => gl.deleteShader(shader));
  }

  const uniforms = {
    projection: gl.getUniformLocation(program, 'projection'),
    modelView: gl.getUniformLocation(program, 'modelView'),
    assembly: gl.getUniformLocation(program, 'assembly'),
    shape: gl.getUniformLocation(program, 'shape'),
    size: gl.getUniformLocation(program, 'size'),
    lightX: gl.getUniformLocation(program, 'lightX'),
    time: gl.getUniformLocation(program, 'time'),
  };

  return {
    uniforms,
    bind() { gl.useProgram(program); gl.bindVertexArray(vao); },
    dispose() {
      buffers.forEach(buffer => gl.deleteBuffer(buffer));
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
    },
  };
}

export function mountNeuralScene(
  host: HTMLDivElement,
  gl: WebGL2RenderingContext,
  selection: Selection,
  onPhase: (phase: number) => void,
  onReady: (ready: boolean) => void,
  initiallyPaused: boolean,
  assemble: boolean,
) {
  const canvas = gl.canvas as HTMLCanvasElement;
  const hero = host.closest('.hero');
  const compact = matchMedia('(max-width: 750px), (pointer: coarse)').matches || navigator.hardwareConcurrency <= 4;
  const count = compact ? 4200 : 11600;
  const intelligence = new Float32Array(count * 3);
  const engineering = new Float32Array(count * 3);
  const creation = new Float32Array(count * 3);
  const weights = new Float32Array(count);
  const colors = new Float32Array(count * 3);
  const color = new Color();
  const modelView = new Matrix4();
  const projection = new Matrix4();
  const rotation = new Euler(-.13, .36, -.13);

  for (let i = 0; i < count; i++) {
    const side = i % 2 ? 1 : -1;
    const u = i * 2.399963;
    const v = Math.acos(1 - 2 * ((i * .754877666) % 1));
    const sinV = Math.sin(v);
    const ridge = 1 + .073 * Math.sin(19 * u + 4 * Math.sin(3 * v)) + .061 * Math.sin(13 * v - 5 * Math.cos(3 * u)) + .04 * Math.cos(33 * u - 9 * v);
    const offset = i * 3;
    const radius = .93 + .41 * Math.sin(v * 2 + side) ** 2;
    const spiral = v * 2.55 + (i % 5) * Math.PI * .4;
    intelligence.set([side * (.64 + .62 * sinV * Math.cos(u) * ridge + .034 * sinV ** 3), 1.09 * Math.cos(v) * ridge, .72 * sinV * Math.sin(u) * ridge], offset);
    engineering.set([Math.round(Math.cos(u) * 8) / 8 * radius, Math.round(Math.cos(v) * 13) / 11, Math.round(Math.sin(u) * 8) / 8 * radius], offset);
    creation.set([radius * Math.cos(spiral) * sinV, (v - Math.PI / 2) * .82, radius * Math.sin(spiral) * sinV + .22 * Math.sin(u)], offset);
    weights[i] = i % 59 === 0 ? 2.65 : .9 + .8 * (Math.sin(u * 3.1) * .5 + .5);
    color.setHSL(.705 + .08 * (i % 31) / 31, .84, .55 + .34 * (i % 23) / 23);
    color.toArray(colors, offset);
  }

  const linkCount = compact ? 82 : 164;
  const poses = [intelligence, engineering, creation];
  const pointAttributes = [...poses.map(data => ({ data, size: 3 })), { data: weights, size: 1 }, { data: colors, size: 3 }];
  const lineAttributes = poses.map(pose => {
    const data = new Float32Array(linkCount * 6);
    for (let i = 0; i < linkCount; i++) {
      const a = ((i * 181) % (count - 100)) * 3;
      const b = a + 3 * (i % 3 === 0 ? 21 : 34);
      data.set(pose.subarray(a, a + 3), i * 6);
      data.set(pose.subarray(b, b + 3), i * 6 + 3);
    }
    return { data, size: 3 };
  });

  function initialize() {
    gl.clearColor(0, 0, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    const points = createBatch(gl, pointVertex, pointFragment, pointAttributes);
    try {
      const lines = createBatch(gl, lineVertex, lineFragment, lineAttributes);
      return { points, lines };
    } catch (error) {
      points.dispose();
      throw error;
    }
  }

  let batches = initialize();
  let elapsed = 0;
  let assembly = assemble && !initiallyPaused ? .3 : 1;
  let shapeX = 0;
  let shapeY = 0;
  let visible = false;
  let lost = false;
  let paused = initiallyPaused;
  let phase = 0;
  let pointerX = 0;
  let pointerY = 0;
  let pixelRatio = Math.min(devicePixelRatio, compact ? 1.15 : 1.5);
  let pointSize = 1;
  let slowFrames = 0;
  let scroll = 0;
  let baseZoom = 5.8;
  let zoom = 5.8;

  function readScroll() {
    if (hero) scroll = Math.max(0, -hero.getBoundingClientRect().top / hero.clientHeight);
  }

  function draw(delta: number) {
    elapsed += delta;
    assembly = Math.min(1, assembly + delta * 1.5);
    const next = selection.current ?? (paused ? phase : scroll > .47 ? 2 : scroll > .22 ? 1 : 0);
    if (next !== phase) {
      phase = next;
      onPhase(phase);
    }

    const blend = delta ? 1 - Math.exp(-delta * 4.4) : 1;
    shapeX += ((phase === 1 ? 1 : 0) - shapeX) * blend;
    shapeY += ((phase === 2 ? 1 : 0) - shapeY) * blend;
    zoom += (baseZoom + scroll * .38 - shapeY * .38 - zoom) * blend;
    rotation.y += (.36 + pointerX * .44 + Math.sin(elapsed * .3) * .27 - scroll * .58 - rotation.y) * blend;
    rotation.x += (-.13 + pointerY * .27 - rotation.x) * blend;
    modelView.makeRotationFromEuler(rotation);
    modelView.elements[14] = -zoom;

    const { points, lines } = batches;
    gl.clear(gl.COLOR_BUFFER_BIT);
    points.bind();
    gl.uniformMatrix4fv(points.uniforms.projection, false, projection.elements);
    gl.uniformMatrix4fv(points.uniforms.modelView, false, modelView.elements);
    gl.uniform2f(points.uniforms.shape, shapeX, shapeY);
    gl.uniform1f(points.uniforms.assembly, assembly);
    gl.uniform1f(points.uniforms.lightX, pointerX);
    gl.uniform1f(points.uniforms.time, elapsed);
    gl.uniform1f(points.uniforms.size, pointSize);
    gl.drawArrays(gl.POINTS, 0, count);
    lines.bind();
    gl.uniformMatrix4fv(lines.uniforms.projection, false, projection.elements);
    gl.uniformMatrix4fv(lines.uniforms.modelView, false, modelView.elements);
    gl.uniform2f(lines.uniforms.shape, shapeX, shapeY);
    gl.uniform1f(lines.uniforms.assembly, assembly);
    gl.drawArrays(gl.LINES, 0, linkCount * 2);

    slowFrames = delta >= .03 && visible ? slowFrames + 1 : Math.max(0, slowFrames - 1);
    if (slowFrames > 32 && pixelRatio > .75) {
      slowFrames = 0;
      pixelRatio = Math.max(.75, pixelRatio * .85);
      resize();
    }
  }

  function resize() {
    if (lost) return;
    const { clientWidth: width, clientHeight: height } = host;
    if (!width || !height) return;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    gl.viewport(0, 0, canvas.width, canvas.height);
    const top = .1 * Math.tan(18 * Math.PI / 180);
    const right = top * width / height;
    projection.makePerspective(-right, right, top, -top, .1, 20);
    baseZoom = width < height ? 5.8 * height / width : 5.8;
    pointSize = pixelRatio * Math.min(width, height) / (compact ? 245 : 310);
    draw(0);
  }

  const loop = createAnimationLoop(requestAnimationFrame, cancelAnimationFrame, draw);
  function sync() { loop.setActive(visible && !document.hidden && !paused && !lost); }
  function selectionChanged() {
    if (paused && visible && !lost) draw(0);
  }
  function pointer(event: PointerEvent) {
    if (event.pointerType !== 'mouse' || paused) return;
    const rect = host.getBoundingClientRect();
    pointerX = (event.clientX - rect.left) / rect.width * 2 - 1;
    pointerY = (event.clientY - rect.top) / rect.height * 2 - 1;
  }
  function resetPointer() { pointerX = 0; pointerY = 0; }
  function contextLost(event: Event) {
    event.preventDefault();
    lost = true;
    sync();
    onReady(false);
  }
  function contextRestored() {
    try { batches = initialize(); }
    catch { return; }
    lost = false;
    resize();
    sync();
    onReady(true);
  }

  const visibility = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); selectionChanged(); });
  const sizing = new ResizeObserver(resize);
  visibility.observe(host);
  sizing.observe(host);
  host.addEventListener('pointermove', pointer);
  host.addEventListener('pointerleave', resetPointer);
  canvas.addEventListener('webglcontextlost', contextLost);
  canvas.addEventListener('webglcontextrestored', contextRestored);
  window.addEventListener('scroll', readScroll, { passive: true });
  document.addEventListener('visibilitychange', sync);
  readScroll();
  resize();
  onReady(true);

  return {
    pause(value: boolean) {
      paused = value;
      if (value && !lost) { assembly = 1; draw(0); }
      sync();
    },
    skip() { assembly = 1; },
    refresh: selectionChanged,
    dispose() {
      loop.dispose();
      visibility.disconnect();
      sizing.disconnect();
      host.removeEventListener('pointermove', pointer);
      host.removeEventListener('pointerleave', resetPointer);
      canvas.removeEventListener('webglcontextlost', contextLost);
      canvas.removeEventListener('webglcontextrestored', contextRestored);
      window.removeEventListener('scroll', readScroll);
      document.removeEventListener('visibilitychange', sync);
      batches.points.dispose();
      batches.lines.dispose();
    },
  };
}
