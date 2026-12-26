/* Optional, locally hosted exhibition soundscape. No sound before consent. */
(() => {
  "use strict";
  const actions = document.querySelector(".top-actions");
  const menu = document.getElementById("menu-toggle");
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!actions || !menu || !AudioContextClass) return;

  const key = "neighbors-soundscape-v1";
  const hero = document.querySelector(".hero-journey");
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  function read() {
    try { return JSON.parse(sessionStorage.getItem(key)) || {}; }
    catch (_) { return {}; }
  }
  const previous = read();
  let wanted = previous.enabled === true;
  let offset = Number.isFinite(previous.offset) ? previous.offset : 0;
  let context, master, tracks, loadPromise, loading = false;
  let frame = 0, error = false;

  const button = document.createElement("button");
  button.id = "soundscape-toggle";
  button.type = "button";
  button.innerHTML = '<span class="soundscape-icon" aria-hidden="true">♪</span><span class="soundscape-label">環境音</span>';
  actions.insertBefore(button, menu);

  function running() {
    return !!(wanted && context && context.state === "running" && tracks);
  }
  function render() {
    const active = running();
    const label = error ? "環境音暫時無法播放，點選重試" :
      loading && wanted ? "正在載入環境音，點選取消" :
      active ? "關閉環境音" : "開啟環境音";
    button.setAttribute("aria-pressed", String(active));
    button.setAttribute("aria-label", label);
    button.title = label;
    button.classList.toggle("is-loading", loading && wanted);
  }
  function save() {
    if (tracks && context) {
      const t = tracks.music;
      offset = (t.offset + Math.max(0, context.currentTime - t.start)) % t.buffer.duration;
    }
    try { sessionStorage.setItem(key, JSON.stringify({ enabled: wanted, offset })); }
    catch (_) {}
  }
  function setGain(node, value, time = 0.45) {
    node.gain.setTargetAtTime(value, context.currentTime, time);
  }
  function levels() {
    let inside = 1;
    if (hero) {
      const rect = hero.getBoundingClientRect();
      const distance = Math.max(0, rect.height - window.innerHeight);
      if (distance > 20) {
        const progress = clamp(-rect.top / distance, 0, 1);
        inside = clamp((progress - 0.40) / 0.60, 0, 1);
      } else {
        inside = clamp(-rect.top / Math.max(rect.height, 1), 0, 1);
      }
      inside = inside * inside * (3 - 2 * inside);
    }
    return inside;
  }
  function mix() { frame = 0;
    if (!running()) return;
    const inside = levels();
    if (tracks.crickets) setGain(tracks.crickets.gain, 0.36 * (1 - inside));
    setGain(tracks.music.gain, 0.33 * inside);
  }
  // Local previews cannot fetch file URLs with Web Audio. Use the same
  // recordings and scroll positions via media elements in that case.
  if (location.protocol === "file:") {
    const music = new Audio("assets/sound/field-ambient.mp3");
    const crickets = hero ? new Audio("assets/sound/field-crickets.mp3") : null;
    const audio = crickets ? [music, crickets] : [music];
    for (const track of audio) track.loop = true;
    function balance() {
      const inside = levels();
      music.volume = 0.33 * inside;
      if (crickets) crickets.volume = 0.36 * (1 - inside);
    }
    function setLocalState(active, label) {
      button.setAttribute("aria-pressed", String(active));
      button.setAttribute("aria-label", label);
      button.title = label;
    }
    function pauseLocal() {
      audio.forEach(track => track.pause());
      setLocalState(false, "開啟環境音");
    }
    button.addEventListener("click", async () => {
      if (!music.paused) return pauseLocal();
      balance();
      try {
        await Promise.all(audio.map(track => track.play()));
        setLocalState(true, "關閉環境音");
      } catch (_) {
        pauseLocal();
        setLocalState(false, "環境音暫時無法播放，點選重試");
      }
    });
    window.addEventListener("pagehide", pauseLocal);
    window.addEventListener("scroll", balance, {passive:true});
    window.addEventListener("resize", balance);
    pauseLocal();
    return;
  }
  function requestMix() {
    if (hero && running() && !frame) frame = requestAnimationFrame(mix);
  }
  async function fetchBuffer(url) {
    const response = await fetch(url, { cache: "force-cache" });
    if (!response.ok) throw new Error("Soundscape asset unavailable");
    const bytes = await response.arrayBuffer();
    return new Promise((resolve, reject) => context.decodeAudioData(bytes, resolve, reject));
  }
  function loop(buffer, resumeAt) {
    const source = context.createBufferSource();
    const gain = context.createGain();
    gain.gain.value = 0;
    source.buffer = buffer;
    source.loop = true;
    source.connect(gain);
    gain.connect(master);
    const start = context.currentTime;
    const pos = ((resumeAt % buffer.duration) + buffer.duration) % buffer.duration;
    source.start(start, pos);
    return { source, buffer, gain, start, offset: pos };
  }
  async function startIfReady() {
    if (!wanted || !context || context.state !== "running") return;
    if (tracks) {
      setGain(master, 1, 0.12);
      mix();
      render();
      return;
    }
    if (loading) return;
    loading = true;
    render();
    try {
      if (!loadPromise) {
        loadPromise = Promise.all([
          fetchBuffer("assets/sound/field-ambient.mp3"),
          hero ? fetchBuffer("assets/sound/field-crickets.mp3") : Promise.resolve(null)
        ]);
      }
      const [music, crickets] = await loadPromise;
      if (!wanted || context.state !== "running") return;
      tracks = { music: loop(music, offset), crickets: crickets ? loop(crickets, 0) : null };
      setGain(master, 1, 0.12);
      mix();
    } catch (_) {
      loadPromise = null;
      wanted = false;
      error = true;
      save();
    } finally {
      loading = false;
      render();
      if (wanted && context.state === "running" && !tracks && !error) startIfReady();
    }
  }
  function engage() {
    if (!wanted) return;
    error = false;
    try {
      if (!context) {
        context = new AudioContextClass();
        master = context.createGain();
        master.gain.value = 0;
        master.connect(context.destination);
        context.addEventListener("statechange", () => {
          render();
          if (wanted && context.state === "running") startIfReady();
        });
      }
      if (context.state === "running") startIfReady();
      else context.resume().then(startIfReady).catch(() => render());
    } catch (_) {
      wanted = false;
      error = true;
      save();
    }
    render();
  }
  function disable() {
    wanted = false;
    error = false;
    save();
    if (master && context) {
      setGain(master, 0, 0.06);
      setTimeout(() => {
        if (!wanted && context.state === "running") context.suspend().catch(() => {});
      }, 260);
    }
    render();
  }
  button.addEventListener("click", () => {
    if (running() || (wanted && loading)) disable();
    else {
      wanted = true;
      save();
      engage();
    }
  });
  if (hero) {
    window.addEventListener("scroll", requestMix, { passive: true });
    window.addEventListener("resize", requestMix, { passive: true });
  }
  // Preserve the loop position across static pages. Autoplay restrictions may
  // require another tap; never override them or play without prior consent.
  window.addEventListener("pagehide", () => {
    save();
    if (context && context.state === "running") context.suspend().catch(() => {});
  });
  window.addEventListener("pageshow", event => {
    if (!event.persisted) return;
    wanted = read().enabled === true;
    if (wanted) engage();
    else disable();
  });
  render();
  if (wanted) engage();
})();
