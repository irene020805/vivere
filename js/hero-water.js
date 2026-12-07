/* VIVERE — living sea in the hero photo.
   A WebGL shader ripples only the water below the horizon, with rolling
   swells and light glinting along the sun's path. Falls back to the still
   photo if WebGL isn't available or the visitor prefers reduced motion. */
(function () {
  const canvas = document.querySelector('.hero__water');
  const photo = document.querySelector('.hero__bg');
  if (!canvas || !photo || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Where things sit in this particular photo (fractions of the image)
  const HORIZON = 0.528;   // sea starts here
  const SUN_X = 0.512;     // sun's reflection column
  const POS_Y = 0.55;      // matches CSS object-position: 50% 55%

  const gl = canvas.getContext('webgl', { premultipliedAlpha: false, antialias: false });
  if (!gl) return;

  const vs = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;
  const fs = `
    precision mediump float;
    uniform sampler2D img;
    uniform vec2 res, scale, offset;
    uniform float t, hz, sunx;
    void main() {
      vec2 s = vec2(gl_FragCoord.x / res.x, 1.0 - gl_FragCoord.y / res.y);
      vec2 uv = s * scale + offset;
      float d = (uv.y - hz) / (1.0 - hz);
      if (d <= 0.0) { gl_FragColor = vec4(texture2D(img, uv).rgb, 1.0); return; }

      float dd = clamp(d, 0.0, 1.0);
      float z = 1.0 / (dd + 0.06);            // distance into the scene
      float x = (uv.x - 0.5) * z;             // perspective-corrected x
      float w = sin(z * 5.0 + t * 1.1 + sin(x * 0.9 + t * 0.3) * 1.4) * 0.55
              + sin(z * 9.0 + t * 1.8 + x * 1.7) * 0.28
              + sin(z * 15.0 + t * 2.6 - x * 2.3) * 0.17;

      float amp = 0.007 * smoothstep(0.0, 0.22, dd) * (0.45 + dd)
                * (1.0 - 0.6 * smoothstep(0.82, 1.0, dd));
      vec2 suv = uv + vec2(w * amp * 0.35, w * amp);
      suv.y = max(suv.y, hz + 0.003);          // never pull sky into the sea
      vec3 col = texture2D(img, suv).rgb;

      // sparkle on wave crests along the sun's reflection
      float path = exp(-pow((uv.x - sunx) * (3.0 + (1.0 - dd) * 7.0), 2.0));
      col += vec3(1.0, 0.74, 0.45) * smoothstep(0.55, 1.0, w) * path * 0.2 * (1.0 - dd * 0.5);
      col *= 1.0 + w * 0.04 * dd;              // gentle crest/trough shading
      gl_FragColor = vec4(col, 1.0);
    }`;

  function shader(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  let prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  } catch (err) { console.warn('Hero water disabled:', err); return; }
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const U = n => gl.getUniformLocation(prog, n);
  const uRes = U('res'), uScale = U('scale'), uOffset = U('offset'), uT = U('t');
  gl.uniform1f(U('hz'), HORIZON);
  gl.uniform1f(U('sunx'), SUN_X);

  let imgW = 1, imgH = 1;
  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uRes, canvas.width, canvas.height);
    // replicate object-fit: cover + object-position: 50% 55%
    const sc = Math.max(w / imgW, h / imgH);
    const sx = w / (imgW * sc), sy = h / (imgH * sc);
    gl.uniform2f(uScale, sx, sy);
    gl.uniform2f(uOffset, (1 - sx) * 0.5, (1 - sy) * POS_Y);
  }

  let running = false, visible = true, start = performance.now();
  function frame(now) {
    if (!running) return;
    gl.uniform1f(uT, (now - start) / 1000);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    requestAnimationFrame(frame);
  }
  function play() {
    if (running || !visible || document.hidden) return;
    running = true; requestAnimationFrame(frame);
  }
  const pause = () => { running = false; };

  const tex = new Image();
  tex.crossOrigin = 'anonymous';
  tex.onload = () => {
    imgW = tex.naturalWidth; imgH = tex.naturalHeight;
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, tex); }
    catch (err) { console.warn('Hero water disabled:', err); return; }
    resize();
    play();
    requestAnimationFrame(() => canvas.classList.add('is-live'));
  };
  tex.src = photo.currentSrc || photo.src;

  addEventListener('resize', resize);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? play() : pause(); })
    .observe(canvas);
  document.addEventListener('visibilitychange', () => (document.hidden ? pause() : play()));
})();
