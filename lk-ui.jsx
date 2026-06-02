/* ============================================================
   Личный кабинет — UI-ядро: Icon, QRCode, Auth, AppShell
   ============================================================ */
const { useState, useEffect, useRef, useMemo } = React;

/* ---------- Icon (Lucide) ---------- */
const LkIcon = React.memo(function LkIcon({ name, size = 20, stroke = 2, fill = 'none', className = '', style = {} }) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current && window.lucide) {
      ref.current.innerHTML = '';
      const el = document.createElement('i');
      el.setAttribute('data-lucide', name);
      ref.current.appendChild(el);
      window.lucide.createIcons({ attrs: { width: size, height: size, 'stroke-width': stroke, fill } });
    }
  }, [name, size, stroke, fill]);
  return <span ref={ref} className={'ic ' + className} style={style} />;
});

/* ---------- Faux-QR (детерминированный из строки; НЕ сканируется — плейсхолдер) ---------- */
function QRCode({ seed = 'OBP', size = 180, className = '' }) {
  const N = 25;
  const cells = useMemo(() => {
    // простой детерминированный хэш-генератор модулей
    let h = 2166136261;
    for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
    const rnd = () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1000) / 1000; };
    const grid = Array.from({ length: N }, () => Array(N).fill(0));
    const isFinder = (r, c) => {
      const inBox = (br, bc) => r >= br && r < br + 7 && c >= bc && c < bc + 7;
      return inBox(0, 0) || inBox(0, N - 7) || inBox(N - 7, 0);
    };
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      if (isFinder(r, c)) continue;
      grid[r][c] = rnd() > 0.52 ? 1 : 0;
    }
    return grid;
  }, [seed]);

  const m = size / N;
  const finder = (x, y) => (
    <g key={x + '-' + y}>
      <rect x={x * m} y={y * m} width={7 * m} height={7 * m} rx={m} fill="#16263a" />
      <rect x={(x + 1) * m} y={(y + 1) * m} width={5 * m} height={5 * m} rx={m * 0.7} fill="#fff" />
      <rect x={(x + 2) * m} y={(y + 2) * m} width={3 * m} height={3 * m} rx={m * 0.5} fill="#16263a" />
    </g>
  );

  return (
    <svg className={'qr ' + className} width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="QR-код пропуска">
      <rect width={size} height={size} fill="#fff" />
      {cells.map((row, r) => row.map((v, c) => v ?
        <rect key={r + '-' + c} x={c * m + m * 0.08} y={r * m + m * 0.08} width={m * 0.84} height={m * 0.84} rx={m * 0.3} fill="#16263a" /> : null
      ))}
      {finder(0, 0)}{finder(N - 7, 0)}{finder(0, N - 7)}
    </svg>
  );
}

/* ---------- Status pill ---------- */
function StatusPill({ status }) {
  const map = {
    'Готово': 'ok', 'Активен': 'ok',
    'В работе': 'wait', 'Запланировано': 'plan',
    'Истёк': 'off',
  };
  return <span className={'pill pill--' + (map[status] || 'plan')}>{status}</span>;
}

/* ---------- Field ---------- */
function LkField({ label, children, opt }) {
  return (
    <label className="lkfield">
      <span className="lkfield__label">{label}{opt && <span className="lkfield__opt"> · необязательно</span>}</span>
      {children}
    </label>
  );
}

/* ============================================================ AUTH */
function Auth({ onLogin }) {
  const [mode, setMode] = useState('login'); // login | forgot | sent
  const [login, setLogin] = useState('');
  const [pass, setPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [err, setErr] = useState('');

  const submit = () => {
    if (!login.trim() || (mode === 'login' && !pass.trim())) { setErr('Заполните все поля'); return; }
    setErr('');
    if (mode === 'login') onLogin();
    else setMode('sent');
  };
  const onKey = (e) => { if (e.key === 'Enter') submit(); };

  return (
    <div className="auth">
      <div className="auth__bg" aria-hidden="true" />
      <div className="auth__card">
        <a className="auth__brand" href="ОБП — Главная.html">
          <img className="keep-color" src="assets/emblem.png" alt="ОБП" />
          <span><b>Личный кабинет</b><small>Объединённая больница с поликлиникой</small></span>
        </a>

        {mode === 'sent' ? (
          <div className="auth__sent">
            <span className="auth__sent-ic"><LkIcon name="mail-check" size={32} stroke={2} /></span>
            <h2 className="display">Письмо отправлено</h2>
            <p>Мы отправили инструкцию по восстановлению пароля на <b>{login || 'указанный контакт'}</b>. Проверьте почту или SMS.</p>
            <button className="btn btn--primary btn--lg" style={{ width: '100%' }} onClick={() => setMode('login')}>Вернуться ко входу</button>
          </div>
        ) : (
          <React.Fragment>
            <h1 className="display auth__title">{mode === 'login' ? 'Вход в кабинет' : 'Восстановление пароля'}</h1>
            <p className="auth__sub">{mode === 'login'
              ? 'Войдите, чтобы видеть анализы, записи и пропуска.'
              : 'Укажите телефон или e-mail — пришлём ссылку для сброса.'}</p>

            <LkField label="Телефон или e-mail">
              <input className="input" placeholder="+7 (___) ___-__-__" value={login} onChange={(e) => setLogin(e.target.value)} onKeyDown={onKey} autoFocus />
            </LkField>

            {mode === 'login' && (
              <LkField label="Пароль">
                <div className="auth__passwrap">
                  <input className="input" type={showPass ? 'text' : 'password'} placeholder="Введите пароль" value={pass} onChange={(e) => setPass(e.target.value)} onKeyDown={onKey} />
                  <button className="auth__eye" type="button" onClick={() => setShowPass((v) => !v)} aria-label="Показать пароль">
                    <LkIcon name={showPass ? 'eye-off' : 'eye'} size={18} stroke={2} />
                  </button>
                </div>
              </LkField>
            )}

            {err && <p className="auth__err"><LkIcon name="alert-circle" size={15} stroke={2} /> {err}</p>}

            <button className="btn btn--primary btn--lg" style={{ width: '100%', marginTop: 6 }} onClick={submit}>
              {mode === 'login' ? 'Войти' : 'Восстановить пароль'}
            </button>

            {mode === 'login' ? (
              <React.Fragment>
                <button className="auth__link" onClick={() => { setMode('forgot'); setErr(''); }}>Забыли пароль?</button>
                <div className="auth__gosuslugi">
                  <span className="auth__or">или</span>
                  <button className="btn btn--ghost btn--md" style={{ width: '100%' }} onClick={onLogin}>
                    <LkIcon name="shield-check" size={18} stroke={2} /> Войти через Госуслуги
                  </button>
                </div>
                <p className="auth__demo">Демо-режим: введите любые данные и нажмите «Войти».</p>
              </React.Fragment>
            ) : (
              <button className="auth__link" onClick={() => { setMode('login'); setErr(''); }}>← Вернуться ко входу</button>
            )}
          </React.Fragment>
        )}
      </div>
      <a className="auth__back" href="ОБП — Главная.html"><LkIcon name="arrow-left" size={16} stroke={2} /> На сайт больницы</a>
    </div>
  );
}

/* ============================================================ APP SHELL */
const NAV_ITEMS = [
  { id: 'home', label: 'Главная', icon: 'layout-dashboard' },
  { id: 'tests', label: 'Анализы и исследования', short: 'Анализы', icon: 'flask-conical' },
  { id: 'booking', label: 'Запись на приём', short: 'Запись', icon: 'calendar-plus' },
  { id: 'passes', label: 'Пропуска', icon: 'qr-code' },
  { id: 'profile', label: 'Профиль', icon: 'user-round' },
];

function AppShell({ screen, setScreen, onLogout, children }) {
  const [drawer, setDrawer] = useState(false);
  const cur = NAV_ITEMS.find((n) => n.id === screen) || NAV_ITEMS[0];

  const go = (id) => { setScreen(id); setDrawer(false); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  return (
    <div className="lk">
      {/* Sidebar (desktop) */}
      <aside className="lk__side">
        <a className="lk__logo" href="ОБП — Главная.html">
          <img className="keep-color" src="assets/emblem.png" alt="ОБП" />
          <span><b>Личный кабинет</b><small>ОБП · Управделами</small></span>
        </a>
        <nav className="lk__nav">
          {NAV_ITEMS.map((n) => (
            <button key={n.id} className={'lk__navitem' + (n.id === screen ? ' is-active' : '')} onClick={() => go(n.id)}>
              <LkIcon name={n.icon} size={21} stroke={1.9} />
              <span>{n.label}</span>
            </button>
          ))}
        </nav>
        <div className="lk__side-foot">
          <div className="lk__user">
            <span className="lk__avatar">{PATIENT.initials}</span>
            <span className="lk__user-txt"><b>{PATIENT.lastName} {PATIENT.firstName}</b><small>{PATIENT.program.split('«')[0].trim()}</small></span>
          </div>
          <button className="lk__logout" onClick={onLogout}><LkIcon name="log-out" size={18} stroke={2} /> Выйти</button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="lk__topbar">
        <button className="lk__burger" aria-label="Меню" onClick={() => setDrawer(true)}><LkIcon name="menu" size={24} stroke={2} /></button>
        <span className="lk__topbar-title">{cur.label}</span>
        <span className="lk__avatar lk__avatar--sm">{PATIENT.initials}</span>
      </header>

      {/* Mobile drawer */}
      <div className={'lk__scrim' + (drawer ? ' is-open' : '')} onClick={() => setDrawer(false)} />
      <aside className={'lk__drawer' + (drawer ? ' is-open' : '')}>
        <div className="lk__drawer-head">
          <div className="lk__user">
            <span className="lk__avatar">{PATIENT.initials}</span>
            <span className="lk__user-txt"><b>{PATIENT.lastName} {PATIENT.firstName}</b><small>{PATIENT.phone}</small></span>
          </div>
          <button className="lk__drawer-close" aria-label="Закрыть" onClick={() => setDrawer(false)}><LkIcon name="x" size={22} stroke={2} /></button>
        </div>
        <nav className="lk__drawer-nav">
          {NAV_ITEMS.map((n) => (
            <button key={n.id} className={'lk__navitem' + (n.id === screen ? ' is-active' : '')} onClick={() => go(n.id)}>
              <LkIcon name={n.icon} size={21} stroke={1.9} /><span>{n.label}</span>
            </button>
          ))}
        </nav>
        <button className="lk__logout" onClick={onLogout}><LkIcon name="log-out" size={18} stroke={2} /> Выйти</button>
        <a className="lk__drawer-site" href="ОБП — Главная.html"><LkIcon name="arrow-left" size={16} stroke={2} /> На сайт больницы</a>
      </aside>

      {/* Content */}
      <main className="lk__main">{children}</main>

      {/* Mobile bottom nav */}
      <nav className="lk__bottomnav">
        {NAV_ITEMS.map((n) => (
          <button key={n.id} className={'lk__tab' + (n.id === screen ? ' is-active' : '')} onClick={() => go(n.id)}>
            <LkIcon name={n.icon} size={22} stroke={1.9} />
            <span>{n.short || n.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

Object.assign(window, { LkIcon, QRCode, StatusPill, LkField, Auth, AppShell, NAV_ITEMS });
