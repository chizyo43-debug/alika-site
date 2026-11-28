/* Hata düzeltmeleri ve güncellemeler sayfası: onaylı yorumlar, oy sayıları, Google ile yorum ve oy.
   Okuma girişsizdir (Firestore REST, herkese açık web anahtarı). Firebase girişi yalnız kullanıcı
   oy ya da yorum düğmesine dokununca yüklenir. Yazmalar Firestore REST'e kullanıcının kimlik
   belirteciyle gider; kurallar alika-topluluk projesinde (yorumlar "bekliyor" başlar, yalnız
   onaylılar okunur, her hesap her sorunda tek oy). */
import type { Auth, User } from 'firebase/auth';

type Ui = Record<string, string> & { comment_kinds: Record<string, string> };
type Config = {
  lang: string;
  ui: Ui;
  firebase: { apiKey: string; authDomain: string; projectId: string; appId: string; anonymous?: boolean };
  privacyHref: string;
};
type Comment = { id: string; sorun: string; metin: string; dil: string; tur: string; ad: string; zaman: string };
type FirestoreValue = { stringValue?: string; timestampValue?: string; integerValue?: string };
type FirestoreDoc = { name: string; fields?: Record<string, FirestoreValue> };

const configNode = document.getElementById('gelisim-config');
const config: Config | null = configNode ? (JSON.parse(configNode.textContent || 'null') as Config) : null;

if (config) start(config);

function start(cfg: Config): void {
  const ui = cfg.ui;
  const base = `https://firestore.googleapis.com/v1/projects/${cfg.firebase.projectId}/databases/(default)/documents`;
  const items = Array.from(document.querySelectorAll<HTMLElement>('[data-item]'));
  let authPromise: Promise<{ auth: Auth; mod: typeof import('firebase/auth') }> | null = null;

  const loadAuth = () => {
    authPromise ??= (async () => {
      const [{ initializeApp }, mod] = await Promise.all([import('firebase/app'), import('firebase/auth')]);
      const app = initializeApp({
        apiKey: cfg.firebase.apiKey,
        authDomain: cfg.firebase.authDomain,
        projectId: cfg.firebase.projectId,
        appId: cfg.firebase.appId,
      });
      const auth = mod.getAuth(app);
      auth.languageCode = cfg.lang;
      await auth.authStateReady();
      return { auth, mod };
    })();
    return authPromise;
  };

  // Açılır pencerenin engellenmemesi için Firebase, kullanıcı düğmeye yaklaşınca önceden yüklenir.
  const warm = () => void loadAuth().catch(() => undefined);
  document.querySelectorAll('[data-vote], [data-write]').forEach((el) => {
    el.addEventListener('pointerenter', warm, { once: true });
    el.addEventListener('focus', warm, { once: true });
    el.addEventListener('touchstart', warm, { once: true, passive: true });
  });

  async function signedIn(google: boolean): Promise<User> {
    const { auth, mod } = await loadAuth();
    const current = auth.currentUser;
    if (current && (!google || !current.isAnonymous)) return current;
    if (!google && cfg.firebase.anonymous) {
      try {
        return (await mod.signInAnonymously(auth)).user;
      } catch {
        // Anonim giriş kapalıysa Google girişine düşülür.
      }
    }
    const provider = new mod.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    return (await mod.signInWithPopup(auth, provider)).user;
  }

  async function commit(user: User, writes: unknown[]): Promise<void> {
    const token = await user.getIdToken();
    const response = await fetch(`${base}:commit`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ writes }),
    });
    if (!response.ok) throw new Error(`commit ${response.status}`);
  }

  const docName = (path: string) => `projects/${cfg.firebase.projectId}/databases/(default)/documents/${path}`;
  const str = (value: string): FirestoreValue => ({ stringValue: value });

  /* ---------- Yorumlar ---------- */

  async function loadComments(): Promise<Comment[]> {
    const response = await fetch(`${base}:runQuery?key=${cfg.firebase.apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: 'yorumlar' }],
          where: { fieldFilter: { field: { fieldPath: 'durum' }, op: 'EQUAL', value: { stringValue: 'onayli' } } },
          limit: 500,
        },
      }),
    });
    if (!response.ok) throw new Error(`runQuery ${response.status}`);
    const rows = (await response.json()) as { document?: FirestoreDoc }[];
    return rows
      .filter((row): row is { document: FirestoreDoc } => Boolean(row.document))
      .map(({ document: doc }) => {
        const f = doc.fields ?? {};
        return {
          id: doc.name.split('/').pop() ?? '',
          sorun: f.sorun?.stringValue ?? '',
          metin: f.metin?.stringValue ?? '',
          dil: f.dil?.stringValue ?? '',
          tur: f.tur?.stringValue ?? 'yorum',
          ad: f.ad?.stringValue ?? '',
          zaman: f.zaman?.timestampValue ?? '',
        };
      })
      .sort((a, b) => a.zaman.localeCompare(b.zaman));
  }

  const dateFormat = new Intl.DateTimeFormat(cfg.lang, { year: 'numeric', month: 'long', day: 'numeric' });

  function commentNode(comment: Comment, pending = false): HTMLElement {
    const li = document.createElement('li');
    li.className = 'upd-comment';
    if (pending) li.classList.add('is-pending');
    const meta = document.createElement('p');
    meta.className = 'upd-comment-meta';
    const who = document.createElement('strong');
    who.textContent = comment.ad || ui.anonymous;
    meta.append(who);
    const kind = ui.comment_kinds[comment.tur];
    if (kind && comment.tur !== 'yorum') {
      const tag = document.createElement('span');
      tag.className = `upd-comment-kind upd-comment-kind-${comment.tur}`;
      tag.textContent = kind;
      meta.append(tag);
    }
    if (comment.zaman) {
      const time = document.createElement('time');
      time.dateTime = comment.zaman;
      time.textContent = dateFormat.format(new Date(comment.zaman));
      meta.append(time);
    }
    const text = document.createElement('p');
    text.textContent = comment.metin;
    text.lang = comment.dil;
    li.append(meta, text);
    if (pending) {
      const note = document.createElement('p');
      note.className = 'upd-note';
      note.textContent = ui.sent;
      li.append(note);
    }
    return li;
  }

  function renderComments(all: Comment[]): void {
    for (const item of items) {
      const list = item.querySelector<HTMLElement>('[data-comment-list]');
      if (!list) continue;
      const mine = all.filter((c) => c.sorun === item.dataset.item);
      const own = mine.filter((c) => c.dil === cfg.lang);
      const other = mine.filter((c) => c.dil !== cfg.lang);
      list.replaceChildren();
      if (own.length) {
        const ul = document.createElement('ul');
        ul.className = 'upd-comment-items';
        ul.append(...own.map((c) => commentNode(c)));
        list.append(ul);
      } else {
        const empty = document.createElement('p');
        empty.className = 'upd-muted';
        empty.textContent = ui.no_comments;
        list.append(empty);
      }
      if (other.length) {
        const details = document.createElement('details');
        details.className = 'upd-other-lang';
        const summary = document.createElement('summary');
        summary.textContent = `${ui.other_lang} (${other.length})`;
        const ul = document.createElement('ul');
        ul.className = 'upd-comment-items';
        ul.append(...other.map((c) => commentNode(c)));
        details.append(summary, ul);
        list.append(details);
      }
    }
  }

  loadComments()
    .then(renderComments)
    .catch(() => {
      for (const item of items) {
        const list = item.querySelector<HTMLElement>('[data-comment-list]');
        if (list) list.innerHTML = `<p class="upd-muted">${escapeHtml(ui.load_error)}</p>`;
      }
    });

  function shortName(user: User): string {
    const parts = (user.displayName || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '';
    const first = parts[0];
    const last = parts.length > 1 ? `${Array.from(parts[parts.length - 1])[0]}.` : '';
    return `${first} ${last}`.trim().slice(0, 60);
  }

  function autoId(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    const bytes = crypto.getRandomValues(new Uint8Array(20));
    return Array.from(bytes, (b) => chars[b % chars.length]).join('');
  }

  function openForm(item: HTMLElement, user: User): void {
    const slot = item.querySelector<HTMLElement>('[data-form-slot]');
    const write = item.querySelector<HTMLButtonElement>('[data-write]');
    if (!slot || slot.childElementCount) return;
    const sorun = item.dataset.item ?? '';
    const form = document.createElement('form');
    form.className = 'upd-form';
    const kindOptions = Object.entries(ui.comment_kinds)
      .map(([value, label]) => `<option value="${value}">${escapeHtml(label)}</option>`)
      .join('');
    const fieldId = `yorum-${sorun}`;
    form.innerHTML = `
      <p class="upd-signed">${escapeHtml(ui.signed_in_as)} <strong>${escapeHtml(user.displayName || user.email || '')}</strong>
        <button type="button" class="upd-link" data-sign-out>${escapeHtml(ui.sign_out)}</button></p>
      <label>${escapeHtml(ui.comment_kind_label)}<select name="tur">${kindOptions}</select></label>
      <label for="${fieldId}">${escapeHtml(ui.comment_label)}</label>
      <textarea id="${fieldId}" name="metin" rows="4" minlength="2" maxlength="1000" required></textarea>
      <p class="upd-note">${escapeHtml(ui.comment_hint)}</p>
      <label class="upd-check"><input type="checkbox" name="ad" checked> ${escapeHtml(ui.show_name)}</label>
      <p class="upd-note">${escapeHtml(ui.privacy)} <a href="${cfg.privacyHref}">${escapeHtml(ui.privacy_link)}</a></p>
      <button type="submit" class="button button-small">${escapeHtml(ui.send)}</button>
      <p class="upd-status" role="status" aria-live="polite"></p>`;
    slot.append(form);
    if (write) write.hidden = true;
    form.querySelector('textarea')?.focus();

    form.querySelector('[data-sign-out]')?.addEventListener('click', async () => {
      const { auth, mod } = await loadAuth();
      await mod.signOut(auth);
      form.remove();
      if (write) write.hidden = false;
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const metin = String(data.get('metin') || '').trim();
      const tur = String(data.get('tur') || 'yorum');
      const status = form.querySelector<HTMLElement>('.upd-status');
      const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]');
      if (metin.length < 2 || !status || !submit) return;
      submit.disabled = true;
      submit.textContent = ui.sending;
      status.textContent = '';
      const ad = data.get('ad') ? shortName(user) : '';
      const fields: Record<string, FirestoreValue> = {
        sorun: str(sorun),
        metin: str(metin.slice(0, 1000)),
        dil: str(cfg.lang),
        tur: str(tur),
        uid: str(user.uid),
        durum: str('bekliyor'),
      };
      if (ad) fields.ad = str(ad);
      try {
        await commit(user, [
          {
            update: { name: docName(`yorumlar/${autoId()}`), fields },
            updateTransforms: [{ fieldPath: 'zaman', setToServerValue: 'REQUEST_TIME' }],
            currentDocument: { exists: false },
          },
        ]);
        const list = item.querySelector<HTMLElement>('[data-comment-list]');
        const pending = commentNode({ id: '', sorun, metin, dil: cfg.lang, tur, ad, zaman: new Date().toISOString() }, true);
        let ul = list?.querySelector<HTMLElement>(':scope > .upd-comment-items') ?? null;
        if (list && !ul) {
          list.querySelector(':scope > .upd-muted')?.remove();
          ul = document.createElement('ul');
          ul.className = 'upd-comment-items';
          list.prepend(ul);
        }
        ul?.append(pending);
        form.remove();
        if (write) write.hidden = false;
      } catch {
        status.textContent = ui.send_error;
        submit.disabled = false;
        submit.textContent = ui.send;
      }
    });
  }

  for (const item of items) {
    const write = item.querySelector<HTMLButtonElement>('[data-write]');
    write?.addEventListener('click', async () => {
      try {
        openForm(item, await signedIn(true));
      } catch {
        showError(item, ui.sign_in_error);
      }
    });
  }

  /* ---------- Oylar ---------- */

  const voteKey = (id: string) => `alika-oy-${id}`;
  const readVote = (id: string): string | null => {
    try {
      return localStorage.getItem(voteKey(id));
    } catch {
      return null;
    }
  };
  const storeVote = (id: string, value: string | null) => {
    try {
      if (value) localStorage.setItem(voteKey(id), value);
      else localStorage.removeItem(voteKey(id));
    } catch {
      // Tarayıcı depolaması kapalıysa yalnız bu oturumda görünür.
    }
  };

  async function count(sorun: string, tur: string): Promise<number> {
    const response = await fetch(`${base}/sorunlar/${sorun}:runAggregationQuery?key=${cfg.firebase.apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        structuredAggregationQuery: {
          structuredQuery: {
            from: [{ collectionId: 'oylar' }],
            where: { fieldFilter: { field: { fieldPath: 'tur' }, op: 'EQUAL', value: { stringValue: tur } } },
          },
          aggregations: [{ alias: 'n', count: {} }],
        },
      }),
    });
    if (!response.ok) throw new Error(`count ${response.status}`);
    const rows = (await response.json()) as { result?: { aggregateFields?: { n?: FirestoreValue } } }[];
    return Number(rows[0]?.result?.aggregateFields?.n?.integerValue ?? 0);
  }

  const countFormat = new Intl.NumberFormat(cfg.lang);

  async function refreshCounts(item: HTMLElement): Promise<void> {
    const sorun = item.dataset.item ?? '';
    await Promise.all(
      ['var', 'duzeldi'].map(async (tur) => {
        const node = item.querySelector<HTMLElement>(`[data-count="${tur}"]`);
        if (!node) return;
        try {
          node.textContent = countFormat.format(await count(sorun, tur));
        } catch {
          node.textContent = '';
        }
      }),
    );
  }

  function markVote(item: HTMLElement, value: string | null): void {
    item.querySelectorAll<HTMLButtonElement>('[data-vote]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.vote === value));
    });
  }

  for (const item of items) {
    if (!item.querySelector('[data-votes]')) continue;
    const sorun = item.dataset.item ?? '';
    markVote(item, readVote(sorun));
    // Katlanmış (yayınlanmış) kayıtların sayıları ancak açılınca sorulur; kayıt arttıkça istek sayısı büyümesin.
    const fold = item.closest('details');
    if (fold && !fold.open) fold.addEventListener('toggle', () => void refreshCounts(item), { once: true });
    else void refreshCounts(item);
    item.querySelectorAll<HTMLButtonElement>('[data-vote]').forEach((button) => {
      button.addEventListener('click', async () => {
        const tur = button.dataset.vote ?? '';
        const previous = readVote(sorun);
        const next = previous === tur ? null : tur;
        const buttons = item.querySelectorAll<HTMLButtonElement>('[data-vote]');
        buttons.forEach((b) => (b.disabled = true));
        try {
          const user = await signedIn(false);
          const name = docName(`sorunlar/${sorun}/oylar/${user.uid}`);
          await commit(
            user,
            next
              ? [{ update: { name, fields: { tur: str(next) } }, updateTransforms: [{ fieldPath: 'zaman', setToServerValue: 'REQUEST_TIME' }] }]
              : [{ delete: name }],
          );
          storeVote(sorun, next);
          markVote(item, next);
          await refreshCounts(item);
        } catch {
          showError(item, ui.sign_in_error);
        } finally {
          buttons.forEach((b) => (b.disabled = false));
        }
      });
    });
  }

  function showError(item: HTMLElement, message: string): void {
    const section = item.querySelector<HTMLElement>('[data-comments]');
    if (!section) return;
    let node = section.querySelector<HTMLElement>('.upd-error');
    if (!node) {
      node = document.createElement('p');
      node.className = 'upd-error';
      node.setAttribute('role', 'alert');
      section.append(node);
    }
    node.textContent = message;
  }
}

function escapeHtml(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}
