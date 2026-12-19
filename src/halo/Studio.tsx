import { useEffect, useRef, useState } from "react";
import {
  LuChartColumn,
  LuBookOpen,
  LuChevronsUpDown,
  LuCheck,
  LuPlus,
  LuBot,
  LuMessagesSquare,
  LuSettings,
  LuPanelLeft,
  LuCircleHelp,
  LuCircleCheck,
  LuCodeXml,
  LuX,
  LuMenu,
  LuChevronRight,
  LuSparkles,
  LuStore,
  LuListChecks,
  LuCloudOff,
} from "react-icons/lu";
import {
  makeSpace,
  readWorkspace,
  initialData,
  publicConfig,
  storageKey,
  uid,
  type StudioData,
  type Entry,
  type Exchange,
  type Project,
  type Profile,
  type Workspace,
  type Language,
} from "./model";
import { Builder } from "./Builder";
import {
  Dialog,
  EditAnswer,
  Knowledge,
  NewSpace,
  AvatarDialog,
  Embed,
  Help,
  Settings,
  Analytics,
  Threads,
} from "./Panels";

const navigation = [
  { label: "Assistant builder", Icon: LuBot },
  { label: "Knowledge base", Icon: LuBookOpen },
  { label: "Conversations", Icon: LuMessagesSquare },
  { label: "Analytics", Icon: LuChartColumn },
  { label: "Settings", Icon: LuSettings },
];
type Modal =
  "new" | "help" | "embed" | "avatar" | "starter" | "answer" | "guide" | null;
export default function Studio({ avatar }: { avatar: string }) {
  const [db, setData] = useState<StudioData>(initialData),
    [ready, setReady] = useState(false),
    [saved, setSaved] = useState(true);
  const [section, go] = useState(0),
    [drawer, openDrawer] = useState(false),
    [collapsed, collapse] = useState(false);
  const [menu, showMenu] = useState(false),
    [modal, open] = useState<Modal>(null);
  const [editing, selectEntry] = useState<Entry>(),
    [star, setStar] = useState(false);
  const [customQ, setQuestion] = useState("");
  const menuEl = useRef<HTMLDivElement>(null);
  const ws = db.spaces.find((s) => s.project.id === db.active)!;
  const p = ws.project,
    profile = p.profiles[p.language];
  useEffect(() => {
    setData(readWorkspace());
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem(storageKey, JSON.stringify(db));
        setSaved(true);
      } catch {
        setSaved(false);
      }
  }, [ready, db]);
  useEffect(() => {
    const outside = (e: PointerEvent) => {
      if (!menuEl.current?.contains(e.target as Node)) showMenu(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        showMenu(false);
        openDrawer(false);
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", key);
    };
  }, []);
  useEffect(() => {
    document.title = "Halo — " + navigation[section].label;
  }, [section]);
  const update = (fn: (s: Workspace) => Workspace) =>
    setData((old) => ({
      ...old,
      spaces: old.spaces.map((s) => (s.project.id === old.active ? fn(s) : s)),
    }));
  const patch = (data: Partial<Project>) =>
    update((s) => ({
      ...s,
      project: { ...s.project, ...data },
      exported: "saveHistory" in data ? s.exported : false,
    }));
  const change = (x: Partial<Profile>) =>
    patch({ profiles: { ...p.profiles, [p.language]: { ...profile, ...x } } });
  const close = () => open(null);
  const navigate = (i: number) => {
    go(i);
    showMenu(false);
    openDrawer(false);
    close();
    window.scrollTo(0, 0);
  };
  const switchSpace = (id: string) => {
    setData((old) => ({ ...old, active: id }));
    navigate(0);
  };
  const addReply = (id: string, turn: Exchange) => {
    update((s) => {
      if (!s.project.saveHistory) return s;
      const existing = s.threads.find((t) => t.id === id);
      const current = {
        id,
        language: s.project.language,
        turns: [...(existing?.turns || []), turn].slice(-60),
      };
      return {
        ...s,
        threads: [current, ...s.threads.filter((t) => t.id !== id)].slice(
          0,
          100,
        ),
      };
    });
  };
  function edit(entry?: Entry, start = false, q = "") {
    selectEntry(entry);
    setStar(start);
    setQuestion(q);
    open("answer");
  }
  function train(q: string, l: Language) {
    const existing = p.profiles[l].entries.find(
      (e) => e.question.trim().toLowerCase() === q.trim().toLowerCase(),
    );
    if (p.language !== l) patch({ language: l });
    edit(existing, false, q);
  }
  function saveAnswer(entry: Entry, isStarter: boolean) {
    const entries = editing
      ? profile.entries.map((e) => (e.id === entry.id ? entry : e))
      : [...profile.entries, entry];
    const starters = profile.starters.includes(entry.id)
      ? profile.starters
      : [...profile.starters, entry.id];
    change({
      entries,
      starters: isStarter
        ? starters
        : profile.starters.filter((id) => id !== entry.id),
    });
    close();
  }
  const progress = [!!profile.entries.length, !!ws.threads.length, ws.exported];
  const done = progress.filter(Boolean).length;
  return (
    <div
      className={
        "studio " + (collapsed ? "collapsed " : "") + (drawer ? "drawer " : "")
      }
    >
      {drawer && (
        <button
          className="veil"
          aria-label="Close navigation"
          onClick={() => openDrawer(false)}
        />
      )}
      <aside className="sidebar">
        <div className="brand">
          <button
            className="logo"
            onClick={() => navigate(0)}
            aria-label="Halo home"
          >
            <img alt="" src="/halo/mark.svg" />
            Halo
          </button>
          <button
            className="icon collapse"
            aria-label="Collapse sidebar"
            onClick={() => collapse(true)}
          >
            <LuPanelLeft />
          </button>
          <button
            className="icon close-drawer"
            aria-label="Close menu"
            onClick={() => openDrawer(false)}
          >
            <LuX />
          </button>
        </div>
        <div className="workspace" ref={menuEl}>
          <button
            className="space-toggle"
            aria-expanded={menu}
            onClick={() => showMenu(!menu)}
          >
            <span className="monogram">{p.business[0].toUpperCase()}</span>
            <strong>{p.business}</strong>
            <LuChevronsUpDown />
          </button>
          {menu && (
            <div className="menu">
              {db.spaces.map((s) => (
                <button
                  key={s.project.id}
                  onClick={() => switchSpace(s.project.id)}
                >
                  <LuStore />
                  <span>{s.project.business}</span>
                  {s === ws && <LuCheck />}
                </button>
              ))}
              <button
                onClick={() => {
                  showMenu(false);
                  openDrawer(false);
                  open("new");
                }}
              >
                <LuPlus />
                New workspace
              </button>
            </div>
          )}
        </div>
        <nav aria-label="Workspace">
          <div className="nav-heading">Workspace</div>
          {navigation.slice(0, 4).map(({ Icon, label }, i) => (
            <button
              key={label}
              aria-current={section === i ? "page" : undefined}
              onClick={() => navigate(i)}
            >
              <Icon />
              {label}
            </button>
          ))}
        </nav>
        <div className="sidebar-foot">
          <button
            className="guide"
            onClick={() => {
              open("guide");
              openDrawer(false);
            }}
          >
            <div>
              <LuListChecks />
              Setup guide <span>{done}/3</span>
            </div>
            <div className="progress">
              {progress.map((v, i) => (
                <i key={i} className={v ? "filled" : ""} />
              ))}
            </div>
          </button>
          <nav>
            <button
              onClick={() => {
                open("help");
                openDrawer(false);
              }}
            >
              <LuCircleHelp />
              Help center
            </button>
            <button
              aria-current={section === 4 ? "page" : undefined}
              onClick={() => navigate(4)}
            >
              <LuSettings />
              Settings
            </button>
          </nav>
        </div>
      </aside>
      <div className="work">
        <header className="top">
          <div className="heading">
            <button
              aria-label="Open menu"
              className="icon hamburger"
              onClick={() => {
                openDrawer(true);
                collapse(false);
              }}
            >
              <LuMenu />
            </button>
            {collapsed && (
              <button
                className="icon expand"
                aria-label="Expand sidebar"
                onClick={() => collapse(false)}
              >
                <LuPanelLeft />
              </button>
            )}
            <h1>{navigation[section].label}</h1>
          </div>
          <div className="toolbar">
            <span className={"saved " + (saved ? "" : "error")} role="status">
              {saved ? (
                <>
                  <LuCircleCheck />
                  Saved locally
                </>
              ) : (
                <>
                  <LuCloudOff />
                  Unsaved · storage unavailable
                </>
              )}
            </span>
            <button className="primary" onClick={() => open("embed")}>
              <LuCodeXml />
              <span className="desktop-text">Get embed code</span>
              <span className="mobile-text">Embed</span>
            </button>
          </div>
        </header>
        {!saved && (
          <p className="storage-warning">
            Browser storage is full or unavailable. Changes are temporary.
          </p>
        )}
        <main key={p.id}>
          {section === 0 && (
            <Builder
              project={p}
              avatar={avatar}
              patch={patch}
              change={change}
              edit={edit}
              selectStarter={() => open("starter")}
              chooseAvatar={() => open("avatar")}
              remove={(id) =>
                change({ starters: profile.starters.filter((x) => x !== id) })
              }
              onReply={addReply}
            />
          )}
          {section === 1 && (
            <Knowledge
              project={p}
              edit={(entry) => edit(entry)}
              create={() => edit()}
              language={(l) => patch({ language: l })}
            />
          )}
          {section === 2 && (
            <Threads
              threads={ws.threads}
              clear={() => update((s) => ({ ...s, threads: [] }))}
              train={train}
              go={() => navigate(0)}
            />
          )}
          {section === 3 && <Analytics threads={ws.threads} train={train} />}
          {section === 4 && (
            <Settings
              p={p}
              patch={patch}
              only={db.spaces.length === 1}
              remove={() => {
                const spaces = db.spaces.filter((s) => s.project.id !== p.id);
                setData(
                  spaces.length
                    ? { spaces, active: spaces[0].project.id }
                    : initialData(),
                );
                navigate(0);
              }}
            />
          )}
        </main>
      </div>
      {modal === "new" && (
        <NewSpace
          close={close}
          create={(business, kind) => {
            const created = makeSpace(business, kind, uid());
            setData({
              spaces: [...db.spaces, created],
              active: created.project.id,
            });
            navigate(0);
          }}
        />
      )}
      {modal === "answer" && (
        <EditAnswer
          close={close}
          defaultQuestion={customQ}
          initial={editing}
          entries={profile.entries}
          canAdd={profile.starters.length < 5}
          starter={!!editing ? profile.starters.includes(editing.id) : star}
          save={saveAnswer}
          remove={(id) => {
            change({
              entries: profile.entries.filter((x) => x.id !== id),
              starters: profile.starters.filter((x) => x !== id),
            });
            close();
          }}
        />
      )}
      {modal === "avatar" && (
        <AvatarDialog
          close={close}
          original={avatar}
          set={(value) => {
            patch({ avatar: value });
            close();
          }}
        />
      )}
      {modal === "starter" && (
        <Dialog close={close} title="Add a starter">
          <div className="modal-form">
            <p>Choose an answer from the knowledge base or write a new one.</p>
            {profile.entries
              .filter((e) => !profile.starters.includes(e.id))
              .map((e) => (
                <button
                  className="entry"
                  key={e.id}
                  onClick={() => {
                    change({ starters: [...profile.starters, e.id] });
                    close();
                  }}
                >
                  {e.question}
                  <LuPlus />
                </button>
              ))}
            <button className="primary" onClick={() => edit(undefined, true)}>
              <LuPlus />
              Create new starter
            </button>
          </div>
        </Dialog>
      )}
      {modal === "embed" && (
        <Embed
          close={close}
          used={() => update((s) => ({ ...s, exported: true }))}
          config={publicConfig(p, avatar)}
        />
      )}
      {modal === "help" && <Help close={close} />}
      {modal === "guide" && (
        <Dialog title="Setup guide" close={close}>
          <div className="modal-form">
            <p>
              Create a workspace for your business and replace all sample
              answers before sharing your widget.
            </p>
            {[
              "Review your knowledge base",
              "Try the chat and save a conversation",
              "Export your widget",
            ].map((task, i) => (
              <button
                key={task}
                className="entry task"
                onClick={() =>
                  i === 2 ? open("embed") : navigate(i === 0 ? 1 : 0)
                }
              >
                {progress[i] ? (
                  <LuCircleCheck color="#168263" />
                ) : (
                  <LuSparkles />
                )}
                <span>{task}</span>
                <LuChevronRight />
              </button>
            ))}
            <button className="secondary" onClick={() => open("new")}>
              <LuPlus />
              New workspace
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
