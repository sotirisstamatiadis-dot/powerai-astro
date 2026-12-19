import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  LuPlus,
  LuTrash2,
  LuPencil,
  LuSearch,
  LuX,
  LuCopy,
  LuDownload,
  LuCheck,
  LuMessageSquareText,
  LuBookOpen,
  LuGlobe,
  LuUpload,
  LuSparkles,
  LuChartColumn,
} from "react-icons/lu";
import {
  languages,
  templates,
  iconNames,
  uid,
  type Entry,
  type Language,
  type Kind,
  type Project,
  type Thread,
  type PublicConfig,
} from "./model";
import { LanguageSelect, Toggle } from "./Builder";
import { makeEmbed, downloadWidget } from "./export";
import source from "./widget.js?raw";
import styles from "./widget.css?raw";

export function Dialog({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="dialog-content">
        <div className="dialog-heading">
          <h2>{title}</h2>
          <button className="icon" aria-label="Close dialog" onClick={close}>
            <LuX />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

export function Knowledge({
  project,
  edit,
  create,
  language,
}: {
  project: Project;
  edit: (entry: Entry) => void;
  create: () => void;
  language: (l: Language) => void;
}) {
  const [query, search] = useState("");
  const profile = project.profiles[project.language];
  const results = profile.entries.filter((x) =>
    [x.answer, x.question, x.aliases]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  return (
    <section className="section-page">
      <div className="intro">
        <p>
          Write the answers {project.name || "your assistant"} can use. Add
          alternate phrasings to help match customer questions.
        </p>
        <button className="primary" onClick={create}>
          <LuPlus />
          Add answer
        </button>
      </div>
      <div className="search-bar">
        <div className="box-input">
          <LuSearch />
          <input
            placeholder="Search answers…"
            aria-label="Search answers"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </div>
        <LanguageSelect
          value={project.language}
          change={(l) => {
            language(l);
            search("");
          }}
        />
      </div>
      <div className="list">
        {results.map((entry) => (
          <button key={entry.id} className="entry" onClick={() => edit(entry)}>
            <div>
              <strong>{entry.question}</strong>
              {profile.starters.includes(entry.id) && <small>Starter</small>}
              <p>{entry.answer}</p>
            </div>
            <LuPencil />
          </button>
        ))}
        {!results.length && (
          <div className="empty">
            <LuBookOpen />
            <strong>
              {query ? "No matching answers" : "No answers in this language"}
            </strong>
            <p>
              {query
                ? "Try a different search."
                : "Add your first question and answer to get started."}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

export function EditAnswer({
  initial,
  defaultQuestion,
  entries,
  starter,
  canAdd,
  save,
  remove,
  close,
}: {
  initial?: Entry;
  defaultQuestion: string;
  entries: Entry[];
  starter: boolean;
  canAdd: boolean;
  save: (e: Entry, star: boolean) => void;
  remove: (id: string) => void;
  close: () => void;
}) {
  const [item, setItem] = useState<Entry>(
    () =>
      initial || {
        id: uid(),
        question: defaultQuestion.slice(0, 100),
        answer: "",
        aliases: "",
        icon: "message",
      },
  );
  const [show, setShow] = useState(starter),
    [del, setDel] = useState(false);
  const duplicate = entries.some(
    (e) =>
      e.id !== item.id &&
      e.question.toLowerCase().trim() === item.question.trim().toLowerCase(),
  );
  const valid = item.question.trim() && item.answer.trim() && !duplicate;
  return (
    <Dialog title={initial ? "Edit answer" : "New answer"} close={close}>
      <form
        className="modal-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (valid)
            save(
              {
                ...item,
                question: item.question.trim(),
                answer: item.answer.trim(),
              },
              show,
            );
        }}
      >
        <label className="field">
          Question
          <input
            autoFocus
            required
            maxLength={100}
            value={item.question}
            placeholder="What are your business hours?"
            onChange={(e) => setItem({ ...item, question: e.target.value })}
          />
        </label>
        {duplicate && (
          <span className="error">This question already exists.</span>
        )}
        <label className="field">
          Answer
          <textarea
            rows={4}
            required
            maxLength={1500}
            placeholder="Write the reply that customers should see."
            value={item.answer}
            onChange={(e) => setItem({ ...item, answer: e.target.value })}
          />
        </label>
        <label className="field">
          Alternative phrases
          <input
            maxLength={600}
            placeholder="Hours, when are you open, opening times"
            value={item.aliases}
            onChange={(e) => setItem({ ...item, aliases: e.target.value })}
          />
          <span className="hint">
            Separate phrases with commas. Only include public information.
          </span>
        </label>
        {canAdd || starter ? (
          <label className="check">
            <input
              type="checkbox"
              checked={show}
              onChange={(e) => setShow(e.target.checked)}
            />
            Show as a conversation starter
          </label>
        ) : (
          <p className="hint">
            You already have five starters. Remove one to feature this question.
          </p>
        )}
        {show && (
          <label className="field">
            Starter icon
            <select
              value={item.icon}
              onChange={(e) => setItem({ ...item, icon: e.target.value })}
            >
              {iconNames.map((v) => (
                <option key={v} value={v}>
                  {v[0].toUpperCase() + v.slice(1)}
                </option>
              ))}
            </select>
          </label>
        )}
        <div className="actions">
          {initial && (
            <button
              type="button"
              className="danger"
              onClick={() => (del ? remove(item.id) : setDel(true))}
            >
              <LuTrash2 />
              {del ? "Confirm deletion" : "Delete"}
            </button>
          )}
          <button type="submit" className="primary" disabled={!valid}>
            Save answer
          </button>
        </div>
      </form>
    </Dialog>
  );
}

export function NewSpace({
  close,
  create,
}: {
  close: () => void;
  create: (name: string, kind: Kind) => void;
}) {
  const [name, setName] = useState(""),
    [type, setType] = useState<Kind>("blank");
  return (
    <Dialog title="New workspace" close={close}>
      <form
        className="modal-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim()) create(name.trim(), type);
        }}
      >
        <label className="field">
          Business name
          <input
            required
            autoFocus
            maxLength={50}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your business"
          />
        </label>
        <label className="field">
          Starting point
          <select
            value={type}
            onChange={(e) => setType(e.target.value as Kind)}
          >
            {Object.entries(templates).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <p className="hint">
          Templates include example answers. Replace them with your own policies
          before sharing your widget.
        </p>
        <button className="primary" type="submit" disabled={!name.trim()}>
          Create workspace
        </button>
      </form>
    </Dialog>
  );
}

export function AvatarDialog({
  close,
  set,
  original,
}: {
  close: () => void;
  set: (s: string) => void;
  original: string;
}) {
  const [error, setError] = useState("");
  async function upload(file?: File) {
    if (!file) return;
    if (
      !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
      file.size > 2 * 1024 * 1024
    ) {
      setError("Choose a PNG, JPEG or WebP under 2 MB.");
      return;
    }
    try {
      const img = await createImageBitmap(file);
      const c = document.createElement("canvas");
      c.width = 192;
      c.height = 192;
      const min = Math.min(img.width, img.height);
      c.getContext("2d")!.drawImage(
        img,
        (img.width - min) / 2,
        (img.height - min) / 2,
        min,
        min,
        0,
        0,
        192,
        192,
      );
      img.close();
      set(c.toDataURL("image/webp", 0.89));
    } catch {
      setError("This image could not be opened. Try a different file.");
    }
  }
  return (
    <Dialog title="Assistant avatar" close={close}>
      <div className="modal-form">
        <label className="upload">
          <LuUpload />
          <strong>Choose an image</strong>
          <span>PNG, JPEG or WebP · 2 MB maximum</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => upload(e.target.files?.[0])}
          />
        </label>
        {error && <p className="error">{error}</p>}
        <button className="secondary default-bot" onClick={() => set("")}>
          <img alt="" src={original} />
          Use the default avatar
        </button>
      </div>
    </Dialog>
  );
}

export function Embed({
  close,
  config,
  used,
}: {
  close: () => void;
  config: PublicConfig;
  used: () => void;
}) {
  const [copied, mark] = useState(false),
    [manual, setManual] = useState(false);
  const snippet = makeEmbed(config, source, styles);
  const code = useRef<HTMLTextAreaElement>(null);
  async function copy() {
    try {
      await navigator.clipboard.writeText(snippet);
      mark(true);
      used();
    } catch {
      code.current?.focus();
      code.current?.select();
      setManual(true);
    }
  }
  return (
    <Dialog title="Embed your assistant" close={close}>
      <div className="modal-form">
        <div className="summary">
          <img src={config.avatar} alt="" />
          <div>
            <strong>{config.name}</strong>
            <p>
              {languages[config.language]} · {config.entries.length} answers
            </p>
          </div>
        </div>
        <p>
          Paste this snippet before the closing <code>&lt;/body&gt;</code> tag
          on your site. Replace it after editing your assistant.
        </p>
        <p className="notice">
          The snippet includes the selected language’s public answers and
          avatar. It runs in the visitor’s browser and sends no chat data to
          this workspace.
        </p>
        <textarea
          ref={code}
          aria-label="Widget code"
          className="code"
          value={snippet}
          readOnly
          rows={4}
          onFocus={(e) => e.target.select()}
        />
        {manual && (
          <p role="status">Code selected. Use your device’s Copy command.</p>
        )}
        <div className="actions">
          <button
            className="secondary"
            onClick={() => {
              downloadWidget(snippet);
              used();
            }}
          >
            <LuDownload />
            Download demo
          </button>
          <button className="primary" onClick={copy}>
            {copied ? (
              <>
                <LuCheck />
                Copied
              </>
            ) : (
              <>
                <LuCopy />
                Copy code
              </>
            )}
          </button>
        </div>
      </div>
    </Dialog>
  );
}

export function Threads({
  threads,
  clear,
  train,
  go,
}: {
  threads: Thread[];
  clear: () => void;
  train: (q: string, l: Language) => void;
  go: () => void;
}) {
  const [id, choose] = useState(""),
    [confirm, setConfirm] = useState(false);
  const [query, search] = useState("");
  const filtered = threads.filter((t) =>
    t.turns.some((x) => x.q.toLowerCase().includes(query.trim().toLowerCase())),
  );
  const selected = filtered.find((t) => t.id === id) || filtered[0];
  return (
    <section className="section-page">
      <div className="intro">
        <p>
          Preview chats saved on this browser. You can turn off saving under
          Behavior.
        </p>
        {threads.length > 0 && (
          <button
            className="secondary danger"
            onClick={() => {
              if (confirm) {
                clear();
                setConfirm(false);
              } else setConfirm(true);
            }}
          >
            <LuTrash2 />
            {confirm ? "Confirm clear" : "Clear history"}
          </button>
        )}
      </div>
      {!threads.length ? (
        <div className="empty">
          <LuMessageSquareText />
          <strong>No conversations yet</strong>
          <p>Try asking a question in the live preview.</p>
          <button className="primary" onClick={go}>
            Open builder
          </button>
        </div>
      ) : (
        <div className="inbox">
          <div>
            <div className="box-input">
              <LuSearch />
              <input
                placeholder="Search questions…"
                value={query}
                onChange={(e) => search(e.target.value)}
                aria-label="Search questions"
              />
            </div>
            {filtered.map((t) => (
              <button
                key={t.id}
                className={"thread " + (t === selected ? "active" : "")}
                onClick={() => choose(t.id)}
              >
                <strong>{t.turns[0].q}</strong>
                <p>
                  {new Date(t.turns.at(-1)!.time).toLocaleString()} ·{" "}
                  {t.language.toUpperCase()}
                </p>
              </button>
            ))}
          </div>
          <div className="transcript">
            {selected ? (
              selected.turns.map((t, i) => (
                <div key={i}>
                  <strong>{t.q}</strong>
                  <p>{t.a}</p>
                  {!t.matched && (
                    <button
                      className="text-button"
                      onClick={() => train(t.q, selected.language)}
                    >
                      <LuPlus />
                      Add an answer
                    </button>
                  )}
                </div>
              ))
            ) : (
              <p>No matching conversations.</p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export function Analytics({
  threads,
  train,
}: {
  threads: Thread[];
  train: (q: string, l: Language) => void;
}) {
  const turns = threads.flatMap((t) =>
    t.turns.map((x) => ({ ...x, lang: t.language })),
  );
  const matched = turns.filter((t) => t.matched).length;
  const counts = new Map<string, number>();
  turns
    .filter((t) => t.matched)
    .forEach((t) => counts.set(t.topic, 1 + (counts.get(t.topic) || 0)));
  const groups = [...counts].sort((a, b) => b[1] - a[1]).slice(0, 8);
  const misses = turns
    .filter((t) => !t.matched)
    .sort((a, b) => b.time - a.time)
    .slice(0, 10);
  return (
    <section className="section-page">
      <p>Based on saved preview conversations in this workspace.</p>
      <div className="stats">
        {[
          ["Conversations", threads.length],
          ["Questions", turns.length],
          [
            "Answer match rate",
            turns.length
              ? Math.round((matched * 100) / turns.length) + "%"
              : "—",
          ],
        ].map(([k, v]) => (
          <div key={k}>
            <p>{k}</p>
            <strong>{v}</strong>
          </div>
        ))}
      </div>
      <div className="report">
        <h2>Most matched questions</h2>
        {groups.length ? (
          groups.map(([label, count]) => (
            <div className="bar" key={label}>
              <span>{label}</span>
              <b>{count}</b>
              <div style={{ width: (count / groups[0][1]) * 100 + "%" }} />
            </div>
          ))
        ) : (
          <p>Matched questions will appear after you try the preview.</p>
        )}
      </div>
      <div className="report">
        <h2>Recent unanswered questions</h2>
        {misses.length ? (
          misses.map((t, i) => (
            <button
              className="entry"
              key={i}
              onClick={() => train(t.q, t.lang)}
            >
              {t.q}
              <LuPlus />
            </button>
          ))
        ) : (
          <p>No unanswered questions recorded.</p>
        )}
      </div>
    </section>
  );
}

export function Settings({
  p,
  patch,
  remove,
  only,
}: {
  p: Project;
  patch: (p: Partial<Project>) => void;
  remove: () => void;
  only: boolean;
}) {
  const [name, update] = useState(p.business),
    [del, setDel] = useState(false);
  return (
    <section className="section-page settings">
      <h2>Workspace details</h2>
      <label className="field">
        Business name
        <input
          value={name}
          onChange={(e) => update(e.target.value)}
          maxLength={50}
        />
      </label>
      <button
        className="primary"
        disabled={!name.trim() || name.trim() === p.business}
        onClick={() => patch({ business: name.trim() })}
      >
        Rename workspace
      </button>
      <Toggle
        label="Save preview conversations"
        description="Only this browser stores the chats. Turning this off leaves existing history intact."
        on={p.saveHistory}
        toggle={() => patch({ saveHistory: !p.saveHistory })}
      />
      <div className="report">
        <h2>Workspace data</h2>
        <p>
          {only
            ? "Reset this workspace to the sample settings and answers. All local edits and saved conversations will be lost."
            : "Permanently remove this workspace and its saved conversations from this browser."}
        </p>
        <div className="actions">
          {del && (
            <button className="secondary" onClick={() => setDel(false)}>
              Cancel
            </button>
          )}
          <button
            className="danger secondary"
            onClick={() => {
              if (del) {
                setDel(false);
                remove();
              } else setDel(true);
            }}
          >
            {del ? "Confirm " : ""}
            {only ? "Reset workspace" : "Delete workspace"}
          </button>
        </div>
      </div>
    </section>
  );
}

export function Help({ close }: { close: () => void }) {
  return (
    <Dialog title="How to use Halo" close={close}>
      <div className="help">
        <h3>
          <LuSparkles />
          Customize the chat
        </h3>
        <p>
          Switch workspaces in the sidebar or create a blank one. Edit the
          greeting and appearance in the builder. Select any starter to change
          its answer.
        </p>
        <h3>
          <LuBookOpen />
          Teach it your answers
        </h3>
        <p>
          The local matcher compares each question against your examples and
          alternative phrases. It replies with saved text. If nothing fits, it
          uses your fallback. Use Behavior to choose a language. Each language
          needs its own answers.
        </p>
        <h3>
          <LuChartColumn />
          Test with sample questions
        </h3>
        <p>
          Use the preview to chat. The reset icon starts a new conversation.
          Review unmatched questions in Analytics and add answers. Avoid
          entering sensitive information.
        </p>
        <h3>
          <LuGlobe />
          Add it to a website
        </h3>
        <p>
          Replace sample policies, then copy your embed code. It includes a
          snapshot of your active language. Changes and test chats are local to
          this browser. Clearing site data removes them.
        </p>
      </div>
    </Dialog>
  );
}
