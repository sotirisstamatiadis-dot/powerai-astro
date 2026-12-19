import { useEffect, useRef, useState, type ComponentType } from "react";
import {
  LuMonitor,
  LuSmartphone,
  LuSmile,
  LuGripVertical,
  LuX,
  LuPlus,
  LuUpload,
  LuPalette,
  LuSettings2,
  LuSlidersHorizontal,
  LuPencil,
  LuCheck,
  LuInfo,
  LuChevronDown,
  LuGlobe,
} from "react-icons/lu";
import {
  languages,
  colors,
  publicConfig,
  type Exchange,
  type Language,
  type Entry,
  type Profile,
  type Project,
} from "./model";
import { mountHalo } from "./widget.js";
import css from "./widget.css?raw";

export type EditorProps = {
  project: Project;
  avatar: string;
  patch: (p: Partial<Project>) => void;
  change: (p: Partial<Profile>) => void;
  edit: (entry: Entry) => void;
  selectStarter: () => void;
  remove: (id: string) => void;
  chooseAvatar: () => void;
  onReply: (id: string, turn: Exchange) => void;
};
export function LanguageSelect({
  value,
  change,
}: {
  value: Language;
  change: (l: Language) => void;
}) {
  return (
    <label className="select-language">
      <LuGlobe />
      <select
        aria-label="Assistant language"
        value={value}
        onChange={(e) => change(e.target.value as Language)}
      >
        {Object.entries(languages).map(([id, name]) => (
          <option value={id} key={id}>
            {name}
          </option>
        ))}
      </select>
      <LuChevronDown />
    </label>
  );
}
export function Toggle({
  label,
  description,
  on,
  toggle,
}: {
  label: string;
  description: string;
  on: boolean;
  toggle: () => void;
}) {
  return (
    <div className="toggle-row">
      <div>
        <strong>{label}</strong>
        <p>{description}</p>
      </div>
      <button
        role="switch"
        aria-label={label}
        aria-checked={on}
        className="switch"
        onClick={toggle}
      >
        <span />
      </button>
    </div>
  );
}
const tabs: [string, ComponentType][] = [
  ["General", LuSettings2],
  ["Appearance", LuPalette],
  ["Behavior", LuSlidersHorizontal],
];
export function Builder({
  project: p,
  avatar,
  patch,
  change,
  edit,
  remove,
  selectStarter,
  chooseAvatar,
  onReply,
}: EditorProps) {
  const profile = p.profiles[p.language];
  const [tab, setTab] = useState(0),
    [isMobile, setMobile] = useState(false),
    [emoji, setEmoji] = useState(false),
    [view, setView] = useState(false);
  const host = useRef<HTMLDivElement>(null),
    message = useRef<HTMLTextAreaElement>(null);
  const widget = useRef<ReturnType<typeof mountHalo> | null>(null);
  const onTurn = useRef(onReply);
  onTurn.current = onReply;
  const dragging = useRef("");
  useEffect(() => {
    widget.current = mountHalo(
      host.current,
      publicConfig(p, avatar),
      css,
      true,
      (id: string, turn: Exchange) => onTurn.current(id, turn),
    );
    return () => widget.current?.destroy();
  }, []);
  useEffect(() => {
    widget.current?.update(publicConfig(p, avatar));
  }, [p, avatar]);
  function move(from: string, to: string) {
    const order = [...profile.starters],
      i = order.indexOf(from),
      j = order.indexOf(to);
    if (i < 0 || j < 0 || i === j) return;
    order.splice(i, 1);
    order.splice(j, 0, from);
    change({ starters: order });
  }
  function insertEmoji(symbol: string) {
    const node = message.current;
    if (!node) return;
    const val =
      profile.greeting.slice(0, node.selectionStart) +
      symbol +
      profile.greeting.slice(node.selectionEnd);
    const pos = node.selectionStart + symbol.length;
    if (val.length <= 300) change({ greeting: val });
    setEmoji(false);
    requestAnimationFrame(() => {
      node.focus();
      node.setSelectionRange(pos, pos);
    });
  }
  function pickTab(i: number) {
    setTab(i);
    setEmoji(false);
  }
  const starters = profile.starters
    .map((id) => profile.entries.find((e) => e.id === id))
    .filter((e): e is Entry => !!e);
  return (
    <>
      <div className="mobile-tabs">
        <button
          className={!view ? "selected" : ""}
          onClick={() => setView(false)}
        >
          Customize
        </button>
        <button
          className={view ? "selected" : ""}
          onClick={() => setView(true)}
        >
          Live preview
        </button>
      </div>
      <div className={"builder " + (view ? "show-preview" : "")}>
        <section className="controls">
          <div className="tabs" aria-label="Builder sections">
            {tabs.map(([title, Icon], i) => (
              <button
                key={title}
                aria-pressed={tab === i}
                onClick={() => pickTab(i)}
              >
                <Icon />
                {title}
              </button>
            ))}
          </div>
          {tab === 0 && (
            <div className="stack general">
              <div className="avatar-edit">
                <img src={p.avatar || avatar} alt="Current assistant avatar" />
                <div>
                  <strong>Assistant avatar</strong>
                  <button className="secondary small" onClick={chooseAvatar}>
                    <LuUpload />
                    Change avatar
                  </button>
                </div>
              </div>
              <label className="field">
                Assistant name
                <div className="box-input">
                  <input
                    maxLength={32}
                    placeholder="Assistant"
                    value={p.name}
                    onChange={(e) => patch({ name: e.target.value })}
                  />
                  <span className="count">{p.name.length}/32</span>
                </div>
              </label>
              <div className="field">
                <label htmlFor="greeting">Welcome message</label>
                <div className="box-text">
                  <textarea
                    ref={message}
                    id="greeting"
                    maxLength={300}
                    rows={3}
                    value={profile.greeting}
                    placeholder="Write a greeting…"
                    onChange={(e) => change({ greeting: e.target.value })}
                  />
                  <button
                    className="icon emoji"
                    aria-label="Insert emoji"
                    aria-expanded={emoji}
                    onClick={() => setEmoji(!emoji)}
                  >
                    <LuSmile />
                  </button>
                  {emoji && (
                    <div className="emoji-panel">
                      {["👋", "😊", "✨", "💬", "🙌", "💜", "🌍"].map((s) => (
                        <button key={s} onClick={() => insertEmoji(s)}>
                          {s}
                        </button>
                      ))}
                      <button
                        aria-label="Close emoji picker"
                        onClick={() => setEmoji(false)}
                      >
                        <LuX />
                      </button>
                    </div>
                  )}
                </div>
              </div>
              <div className="field starters">
                <div className="starter-label">
                  Conversation starters{" "}
                  <span
                    className="tip"
                    tabIndex={0}
                    aria-label="Help for conversation starters"
                  >
                    <LuInfo />
                    <span role="tooltip">
                      Shortcuts to your saved answers. Select a question to edit
                      its reply. Drag the handles or use their up and down keys
                      to reorder.
                    </span>
                  </span>
                </div>
                {starters.map((item, i) => (
                  <div
                    className="starter"
                    key={item.id}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      move(dragging.current, item.id);
                      dragging.current = "";
                    }}
                  >
                    <button
                      className="icon grab"
                      draggable
                      onDragStart={(e) => {
                        dragging.current = item.id;
                        e.dataTransfer.setData("text/plain", item.id);
                      }}
                      onDragEnd={() => (dragging.current = "")}
                      aria-label={"Reorder " + item.question}
                      title="Drag or use up and down keys"
                      onKeyDown={(e) => {
                        if (["ArrowUp", "ArrowDown"].includes(e.key)) {
                          e.preventDefault();
                          move(
                            item.id,
                            starters[i + (e.key === "ArrowUp" ? -1 : 1)]?.id,
                          );
                        }
                      }}
                      onClick={() => {
                        if (starters.length > 1)
                          move(item.id, starters[(i + 1) % starters.length].id);
                      }}
                    >
                      <LuGripVertical />
                    </button>
                    <button
                      className="starter-text"
                      onClick={() => edit(item)}
                      title="Edit question and answer"
                    >
                      <span>{item.question}</span>
                      <LuPencil />
                    </button>
                    <button
                      className="icon"
                      aria-label={"Remove " + item.question + " from starters"}
                      onClick={() => remove(item.id)}
                    >
                      <LuX />
                    </button>
                  </div>
                ))}
                {starters.length < 5 && (
                  <button className="text-button" onClick={selectStarter}>
                    <LuPlus />
                    Add starter
                  </button>
                )}
              </div>
            </div>
          )}
          {tab === 1 && (
            <div className="stack">
              <div className="field">
                Brand color
                <div className="swatches">
                  {colors.map((color) => (
                    <button
                      key={color}
                      style={{ background: color }}
                      aria-label={"Use " + color}
                      aria-pressed={p.color === color}
                      onClick={() => patch({ color })}
                    >
                      {p.color === color && <LuCheck />}
                    </button>
                  ))}
                </div>
                <div className="custom-color">
                  <input
                    aria-label="Custom brand color"
                    type="color"
                    value={p.color}
                    onChange={(e) => patch({ color: e.target.value })}
                  />
                  <span>{p.color.toUpperCase()}</span>
                </div>
              </div>
              <div className="field">
                Corner style
                <div className="segments">
                  <button
                    className={p.rounded ? "selected" : ""}
                    onClick={() => patch({ rounded: true })}
                  >
                    Rounded
                  </button>
                  <button
                    className={!p.rounded ? "selected" : ""}
                    onClick={() => patch({ rounded: false })}
                  >
                    Compact
                  </button>
                </div>
              </div>
              <div className="field">
                Launcher position
                <div className="segments">
                  {(["left", "right"] as const).map((pos) => (
                    <button
                      key={pos}
                      className={p.position === pos ? "selected" : ""}
                      onClick={() => patch({ position: pos })}
                    >
                      Bottom {pos}
                    </button>
                  ))}
                </div>
                <p className="hint">Minimize the chat to see the launcher.</p>
              </div>
              <Toggle
                label="Show Halo branding"
                description="Display a credit below the message field."
                on={p.branding}
                toggle={() => patch({ branding: !p.branding })}
              />
            </div>
          )}
          {tab === 2 && (
            <div className="stack">
              <div className="field">
                Assistant language
                <LanguageSelect
                  value={p.language}
                  change={(l) => patch({ language: l })}
                />
                <p className="hint">
                  Each language keeps its own greeting, starters and answers.
                  Switching starts a new preview chat.
                </p>
              </div>
              <label className="field">
                Fallback message
                <textarea
                  rows={4}
                  maxLength={600}
                  value={profile.fallback}
                  onChange={(e) => change({ fallback: e.target.value })}
                />
                <span className="hint">
                  Sent when a question has no clear match in your knowledge
                  base.
                </span>
              </label>
              <Toggle
                label="Save preview conversations"
                description="Keep up to 100 recent chats in this browser. Exported widgets never send conversations back to Halo."
                on={p.saveHistory}
                toggle={() => patch({ saveHistory: !p.saveHistory })}
              />
            </div>
          )}
        </section>
        <section className="landscape" aria-label="Live preview">
          <div className="preview-toolbar">
            <span className="preview-label">
              <i />
              Live preview
            </span>
            <div className="preview-mode">
              <button
                aria-label="Desktop preview"
                aria-pressed={!isMobile}
                onClick={() => setMobile(false)}
              >
                <LuMonitor />
              </button>
              <button
                aria-label="Mobile preview"
                aria-pressed={isMobile}
                onClick={() => setMobile(true)}
              >
                <LuSmartphone />
              </button>
            </div>
          </div>
          <div className="preview-area">
            <div
              ref={host}
              className={"widget-host " + (isMobile ? "phone" : "")}
            />
          </div>
        </section>
      </div>
    </>
  );
}
