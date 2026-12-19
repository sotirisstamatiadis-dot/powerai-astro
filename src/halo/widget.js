// This self-contained module powers both the live preview and the exported script.
// Rank questions and example phrases by inverse-frequency weighted token similarity.
export function findAnswer(config, input) {
  const clean = (s) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .replace(/ς/g, "σ")
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .trim();
  const normalized = clean(input);
  const ignored = new Set(
    "a about an are can could do does did have how i in is it me my of on please the to what when where which who with would you your and for there much tell want need help hi hello hey some more s will we this any be like from all our as get am im τι πωσ να για μου ειναι το η και μπορω ενα στη μια που que de del un una en por como para el la los mi puedo hay".split(
      " ",
    ),
  );
  const tokenize = (str) =>
    new Set(
      clean(str)
        .split(" ")
        .filter((x) => x && !ignored.has(x))
        .map((x) => (/^[a-z]{4,}s$/.test(x) ? x.slice(0, -1) : x)),
    );
  const words = tokenize(input);
  const examples = [],
    frequency = new Map(),
    exact = [];
  for (const entry of config.entries) {
    if (!entry.question.trim() || !entry.answer.trim()) continue;
    const phrases = [entry.question, ...entry.aliases.split(/[,;\n]/)].filter(
      (x) => x.trim(),
    );
    if (normalized && clean(entry.question) === normalized) return entry;
    if (normalized && phrases.some((x) => clean(x) === normalized))
      exact.push(entry);
    const seen = new Set();
    for (const text of phrases) {
      const features = tokenize(text);
      if (!features.size) continue;
      for (const token of features) seen.add(token);
      examples.push({ entry, features });
    }
    for (const term of seen)
      frequency.set(term, (frequency.get(term) || 0) + 1);
  }
  if (exact.length) return exact.length === 1 ? exact[0] : null;
  if (!words.size) return null;
  // A generic noun alone does not establish intent in a longer request.
  const generic = new Set([
    "order",
    "package",
    "parcel",
    "pedido",
    "παραγγελια",
    "δεμα",
    "account",
    "subscription",
  ]);
  if (
    words.size > 1 &&
    ![...words].some((t) => frequency.has(t) && !generic.has(t))
  )
    return null;
  const weight = (x) =>
    Math.log((1 + config.entries.length) / (1 + (frequency.get(x) || 0))) + 1;
  const size = (terms) =>
    Array.from(terms).reduce((sum, t) => sum + weight(t), 0);
  const querySize = size(words);
  const scores = new Map();
  for (const { entry, features } of examples) {
    const hits = [...words].filter((t) => features.has(t));
    if (!hits.length || (words.size > 1 && hits.every((t) => generic.has(t))))
      continue;
    const score = size(hits) / Math.sqrt(querySize * size(features));
    scores.set(entry, Math.max(score, scores.get(entry) || 0));
  }
  const [first, second] = [...scores].sort((a, b) => b[1] - a[1]);
  if (!first || first[1] < 0.53 || (second && first[1] - second[1] < 0.055))
    return null;
  return first[0];
}

export function mountHalo(
  host,
  config,
  css,
  preview = false,
  onReply = (_thread, _turn) => {},
) {
  const root = host.shadowRoot || host.attachShadow({ mode: "open" });
  root.replaceChildren();
  const make = (tag, cls, parent, content) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (content !== undefined) node.textContent = content;
    if (parent) parent.append(node);
    return node;
  };
  const icons = {
    package: "M3 7l9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5v4",
    truck:
      "M3 17H2V5h12v12H9m5-9h4l4 5v4h-1m-7 0h1M9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0Zm12 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM15 13h7",
    return: "M4 10a8 8 0 1 1 1.8 7.5M4 4v6h6",
    message:
      "M21 11.5a9.5 9.5 0 0 1-13.2 8.7L3 21l.8-4.8A9.5 9.5 0 1 1 21 11.5Z",
    calendar: "M4 5h16v16H4zM4 10h16M8 3v4M16 3v4",
    clock: "M22 12a10 10 0 1 0-20 0 10 10 0 0 0 20 0Zm-10-6v6l4 2",
    card: "M2 5h20v14H2zM2 10h20M6 15h3",
    send: "m21 3-7.3 18-3.1-7.6L3 10.3 21 3ZM10.6 13.4 21 3",
    close: "M5 12h14",
    reset: "M3 10a9 9 0 1 1 2.2 8M3 4v6h6",
    bubble: "M4 18a9 9 0 1 1 3 2L3 21ZM8 10h8m-8 4h5",
  };
  const icon = (name, parent) => {
    const ns = "http://www.w3.org/2000/svg",
      svg = document.createElementNS(ns, "svg"),
      path = document.createElementNS(ns, "path");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    path.setAttribute("d", icons[name] || icons.message);
    svg.append(path);
    parent.append(svg);
  };
  const button = (parent, cls, symbol, action) => {
    const node = make("button", cls, parent);
    node.type = "button";
    node.onclick = action;
    icon(symbol, node);
    return node;
  };
  const label = (node, text) => {
    node.title = text;
    node.setAttribute("aria-label", text);
  };
  make("style", "", root, css);
  const frame = make(
    "div",
    preview ? "frame preview" : "frame installed",
    root,
  );
  const wrap = make("section", "box", frame);
  if (preview) wrap.setAttribute("part", "box");
  const head = make("div", "head", wrap);
  const avatar = make("img", "avatar", head);
  avatar.alt = "";
  const identity = make("div", "identity", head);
  const name = make("strong", "", identity);
  const status = make("span", "status", identity);
  const reset = button(head, "plain", "reset", () => restart());
  const minimize = button(head, "plain", "close", () => toggle(false));
  const feed = make("div", "feed", wrap);
  feed.setAttribute("role", "log");
  feed.setAttribute("aria-live", "polite");
  const foot = make("div", "foot", wrap);
  const form = make("form", "composer", foot);
  const input = make("input", "", form);
  input.required = true;
  input.maxLength = 500;
  input.autocomplete = "off";
  const send = button(form, "send", "send", null);
  send.type = "submit";
  const signature = make("div", "signature", foot);
  const launcher = button(frame, "launcher", "bubble", () => {
    toggle(true);
    input.focus();
  });
  let history = [],
    thread = "",
    expanded = preview;
  const copy = {
    en: [
      "Online",
      "Type a message…",
      "Start a new chat",
      "Minimize chat",
      "Open chat",
      "Send message",
      "Powered by",
    ],
    el: [
      "Σε σύνδεση",
      "Γράψε μήνυμα…",
      "Νέα συνομιλία",
      "Ελαχιστοποίηση",
      "Άνοιγμα συνομιλίας",
      "Αποστολή",
      "Με την υποστήριξη του",
    ],
    es: [
      "En línea",
      "Escribe un mensaje…",
      "Nuevo chat",
      "Minimizar chat",
      "Abrir chat",
      "Enviar mensaje",
      "Desarrollado por",
    ],
  };
  function toggle(open) {
    expanded = open;
    wrap.hidden = !open;
    launcher.hidden = open;
    if (open) feed.scrollTop = feed.scrollHeight;
    else launcher.focus();
  }
  function bubble(text, mine) {
    const row = make("div", mine ? "row mine" : "row", feed);
    if (!mine) {
      const img = make("img", "small", row);
      img.src = config.avatar;
      img.alt = "";
    }
    make("div", "bubble", row, text);
  }
  function render() {
    feed.replaceChildren();
    bubble(config.greeting, false);
    if (!history.length) {
      const prompts = make("div", "prompts", feed);
      for (const id of config.starters) {
        const entry = config.entries.find((e) => e.id === id);
        if (!entry?.question.trim()) continue;
        const btn = button(prompts, "prompt", entry.icon, () =>
          ask(entry.question),
        );
        make("span", "", btn, entry.question);
      }
    }
    for (const turn of history) {
      bubble(turn.q, true);
      bubble(turn.a, false);
    }
    if (history.length) feed.scrollTop = feed.scrollHeight;
  }
  function ask(query) {
    const q = query.trim();
    if (!q) return;
    const match = findAnswer(config, q);
    const turn = {
      q,
      a: match?.answer || config.fallback,
      topic: match?.question || "",
      matched: !!match,
      time: Date.now(),
    };
    if (!thread)
      thread = Date.now().toString(36) + Math.random().toString(36).slice(2);
    history = [...history, turn].slice(-60);
    render();
    onReply(thread, turn);
  }
  form.onsubmit = (event) => {
    event.preventDefault();
    ask(input.value);
    input.value = "";
    input.focus();
  };
  function restart() {
    history = [];
    thread = "";
    input.value = "";
    render();
    toggle(true);
  }
  function update(next) {
    const isNew = config.language !== next.language;
    config = next;
    const strings = copy[config.language];
    frame.lang = config.language;
    frame.style.setProperty("--tone", config.color);
    const channels = config.color
      .slice(1)
      .match(/../g)
      .map((x) => parseInt(x, 16) / 255);
    const [r, g, b] = channels.map((v) =>
      v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4,
    );
    const light = 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179;
    frame.classList.toggle("light-tone", light);
    frame.dataset.position = config.position;
    frame.classList.toggle("square", !config.rounded);
    avatar.src = config.avatar;
    name.textContent = config.name;
    wrap.setAttribute("aria-label", config.name);
    status.textContent = strings[0];
    input.placeholder = strings[1];
    label(input, strings[1]);
    label(reset, strings[2]);
    label(minimize, strings[3]);
    label(launcher, strings[4]);
    label(send, strings[5]);
    signature.hidden = !config.branding;
    signature.textContent = strings[6] + " ";
    make("strong", "", signature, "Halo");
    if (isNew) restart();
    else {
      render();
      toggle(expanded);
    }
  }
  update(config);
  return { update, restart, destroy: () => root.replaceChildren() };
}
