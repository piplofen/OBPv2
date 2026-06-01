/* ============================================================
   UI: Icon, TopBar, Header + мега-каталог, BookingBar, Hero
   ============================================================ */
const { useState, useEffect, useRef, useCallback } = React;

/* ---- Icon via Lucide (CDN) — memoized so React doesn't fight the swap ---- */
const Icon = React.memo(function Icon({ name, size = 20, stroke = 2, fill = 'none', style = {}, className = '' }) {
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

function Stars({ n = 5, size = 15 }) {
  return (
    <span className="stars">
      {Array.from({ length: n }).map((_, i) =>
      <Icon key={i} name="star" size={size} stroke={0} fill="currentColor" />
      )}
    </span>);

}

/* Photo: real image with graceful fallback to an on-brand placeholder glyph */
function Photo({ icon = 'image', className = '', style = {}, navy = false, label, src, alt = '' }) {
  const [err, setErr] = useState(false);
  const showImg = src && !err;
  return (
    <div className={'photo ' + (navy ? 'photo--navy ' : '') + className} style={style}>
      <Icon name={icon} size={46} stroke={1.4} />
      {label && !showImg && <span className="photo__label">{label}</span>}
      {showImg && <img className="photo__img" src={src} alt={alt} loading="lazy" onError={() => setErr(true)} />}
    </div>);

}

/* ============================================================ TOP UTILITY BAR */
function TopBar({ onA11y, a11y }) {
  return (
    <div className="utilbar">
      <div className="container container--wide utilbar__inner">
        <div className="utilbar__left">
          <span className="utilbar__item"><Icon name="map-pin" size={14} stroke={2} /> {ORG.address}</span>
          <span className="utilbar__item utilbar__dim">{ORG.metro}</span>
        </div>
        <div className="utilbar__right">
          <span className="utilbar__item utilbar__dim"><Icon name="clock" size={14} stroke={2} /> {ORG.hours}</span>
          <a className="utilbar__item" href={ORG.lk} target="_blank" rel="noreferrer"><Icon name="user-round" size={14} stroke={2} /> Личный кабинет</a>
          <button className={'utilbar__a11y' + (a11y ? ' is-on' : '')} onClick={onA11y} aria-pressed={a11y}>
            <Icon name="eye" size={15} stroke={2} /> Версия для слабовидящих
          </button>
          <span className="utilbar__social">
            {['send', 'youtube', 'rss'].map((s, i) =>
            <a key={i} href="#" aria-label="Соцсеть" className="utilbar__soc"><Icon name={s} size={15} stroke={2} /></a>
            )}
          </span>
        </div>
      </div>
    </div>);

}

/* ============================================================ MEGA CATALOG */
function MegaMenu({ open, onPick }) {
  return (
    <div className={'mega' + (open ? ' is-open' : '')}>
      <div className="container container--wide mega__inner">
        <div className="mega__cols">
          {CATALOG.map((g) =>
          <div className="mega__col" key={g.id}>
              <button className="mega__head" onClick={() => onPick(g.label)}>
                <span className="mega__head-ic"><Icon name={g.icon} size={18} stroke={1.8} /></span>
                <span>
                  <b>{g.label}</b>
                  <small>{g.blurb}</small>
                </span>
              </button>
              <ul className="mega__list">
                {g.items.slice(0, 8).map((it) =>
              <li key={it}><a href="#directions" onClick={() => onPick(g.label)}>{it}</a></li>
              )}
                {g.items.length > 8 &&
              <li><a href="#directions" className="mega__more" onClick={() => onPick(g.label)}>Ещё {g.items.length - 8} →</a></li>
              }
              </ul>
            </div>
          )}
        </div>
        <aside className="mega__cta">
          <Icon name="phone-call" size={24} stroke={1.8} />
          <h4>Не знаете, к кому записаться?</h4>
          <p>Позвоните — администратор подберёт врача и удобное время.</p>
          <a className="btn btn--primary btn--md" href={ORG.phoneHref}>{ORG.phone}</a>
          <button className="mega__cta-link" onClick={() => onPick('callback')}>Заказать обратный звонок</button>
        </aside>
      </div>
    </div>);

}

/* ============================================================ HEADER */
function Header({ onBook, onCallback, onA11y, a11y, onPickGroup }) {
  const [mega, setMega] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mobOpen, setMobOpen] = useState(false);
  const [mobServices, setMobServices] = useState(false);
  const closeTimer = useRef(null);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  // lock page scroll while the mobile drawer is open
  useEffect(() => {
    document.body.style.overflow = mobOpen ? 'hidden' : '';
    return () => {document.body.style.overflow = '';};
  }, [mobOpen]);

  // auto-close the drawer when resizing up to desktop
  useEffect(() => {
    const onResize = () => {if (window.innerWidth > 1080) {setMobOpen(false);}};
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const openMega = () => {clearTimeout(closeTimer.current);setMega(true);};
  const closeMega = () => {closeTimer.current = setTimeout(() => setMega(false), 140);};

  const handlePick = (label) => {
    setMega(false);setMobOpen(false);setMobServices(false);
    if (label === 'callback') {onCallback();return;}
    onPickGroup && onPickGroup(label);
  };

  const closeDrawer = () => {setMobOpen(false);setMobServices(false);};

  return (
    <header className={'header' + (scrolled ? ' is-scrolled' : '')}>
      <TopBar onA11y={onA11y} a11y={a11y} />
      <div className="navbar">
        <div className="container container--wide navbar__inner">
          <a className="brand" href="#top" onClick={closeDrawer}>
            <img className="brand__mark keep-color" src="assets/emblem.png" alt="Эмблема ОБП" />
            <span className="brand__text">
              <b>Объединённая больница</b>
              <small>с поликлиникой · Управделами Президента&nbsp;РФ</small>
            </span>
          </a>

          <nav className="navlinks" aria-label="Основная навигация">
            {NAV.map((n) =>
            n.mega ?
            <div className="navlinks__item navlinks__item--mega" key={n.label}
            onMouseEnter={openMega} onMouseLeave={closeMega}>
                  <button className={'navlink navlink--btn' + (mega ? ' is-active' : '')}
              aria-expanded={mega} onClick={() => setMega((v) => !v)}>
                    {n.label}
                    <Icon name="chevron-down" size={16} stroke={2.2} style={{ transition: 'transform .2s', transform: mega ? 'rotate(180deg)' : 'none' }} />
                  </button>
                  <MegaMenu open={mega} onPick={handlePick} />
                </div> :

            <a className="navlink" href={n.href} key={n.label}>{n.label}</a>

            )}
          </nav>

          <div className="navbar__right">
            <a className="navphone" href={ORG.phoneHref}>
              <span className="navphone__ic"><Icon name="phone" size={16} stroke={2} /></span>
              <span className="navphone__txt">
                <span className="navphone__num">{ORG.phone}</span>
                <span className="navphone__sub">Ежедневно · {ORG.hours.split('·')[0].trim()}</span>
              </span>
            </a>
            <button className="btn btn--primary btn--md navbar__cta" onClick={onBook}>Записаться</button>
            <button className="navbar__burger" aria-label={mobOpen ? 'Закрыть меню' : 'Открыть меню'} aria-expanded={mobOpen} onClick={() => setMobOpen((v) => !v)}>
              <Icon name={mobOpen ? 'x' : 'menu'} size={24} stroke={2} />
            </button>
          </div>
        </div>
      </div>

      {/* mobile drawer + scrim */}
      <div className={'mobscrim' + (mobOpen ? ' is-open' : '')} onClick={closeDrawer} />
      <aside className={'mobnav' + (mobOpen ? ' is-open' : '')} aria-hidden={!mobOpen}>
        <div className="mobnav__bar">
          <span className="mobnav__bar-title">Меню</span>
          <button className="mobnav__close" aria-label="Закрыть" onClick={closeDrawer}><Icon name="x" size={22} stroke={2} /></button>
        </div>
        <div className="mobnav__scroll">
          {NAV.map((n) =>
          n.mega ?
          <div className="mobnav__group" key={n.label}>
                <button className={'mobnav__link mobnav__toggle' + (mobServices ? ' is-open' : '')} aria-expanded={mobServices} onClick={() => setMobServices((v) => !v)}>
                  {n.label}
                  <Icon name="chevron-down" size={18} stroke={2.2} style={{ transition: 'transform .2s', transform: mobServices ? 'rotate(180deg)' : 'none' }} />
                </button>
                <div className={'mobnav__sub' + (mobServices ? ' is-open' : '')}>
                  {CATALOG.map((g) =>
              <button key={g.id} className="mobnav__subitem" onClick={() => handlePick(g.label)}>
                      <Icon name={g.icon} size={17} stroke={1.9} /> {g.label}
                    </button>
              )}
                </div>
              </div> :

          <a key={n.label} href={n.href} className="mobnav__link" onClick={closeDrawer}>{n.label}</a>

          )}
        </div>
        <div className="mobnav__foot">
          <a className="navphone navphone--mob" href={ORG.phoneHref}>
            <span className="navphone__ic"><Icon name="phone" size={16} stroke={2} /></span>
            <span className="navphone__txt">
              <span className="navphone__num">{ORG.phone}</span>
              <span className="navphone__sub">Ежедневно · {ORG.hours.split('·')[0].trim()}</span>
            </span>
          </a>
          <button className="btn btn--primary btn--md" onClick={() => {closeDrawer();onBook();}}>Записаться онлайн</button>
          <button className="btn btn--ghost-gold btn--md" onClick={() => {closeDrawer();onCallback();}}>Обратный звонок</button>
          <button className="mobnav__a11y" onClick={() => {closeDrawer();onA11y();}}>
            <Icon name="eye" size={16} stroke={2} /> Версия для слабовидящих
          </button>
        </div>
      </aside>
    </header>);

}

/* ============================================================ BOOKING BAR */
function BookingBar({ onSubmit }) {
  const [dept, setDept] = useState('');
  const [date, setDate] = useState('');
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="bookbar">
      <div className="bookbar__seg">
        <label>Направление</label>
        <select className="bookbar__field" value={dept} onChange={(e) => setDept(e.target.value)}>
          <option value="">Выберите направление</option>
          {CATALOG.map((g) =>
          <optgroup key={g.id} label={g.label}>
              {g.items.map((it) => <option key={it} value={it}>{it}</option>)}
            </optgroup>
          )}
        </select>
      </div>
      <span className="bookbar__div" />
      <div className="bookbar__seg">
        <label>Удобная дата</label>
        <input className="bookbar__field" type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} />
      </div>
      <span className="bookbar__div" />
      <div className="bookbar__seg bookbar__seg--phone">
        <label>Тип приёма</label>
        <select className="bookbar__field" defaultValue="Платно">
          <option>Платно</option>
          <option>По ДМС</option>
          <option>Прикреплённый контингент</option>
        </select>
      </div>
      <button className="bookbar__go" onClick={() => onSubmit({ dept, date })}>
        <Icon name="calendar-check" size={20} stroke={2} />
        <span>Записаться</span>
      </button>
    </div>);

}

/* ============================================================ HERO */
function Hero({ onBook, onCallback }) {
  return (
    <section className="hero" id="top">
      <div className="hero__bg" aria-hidden="true" />
      <div className="container container--wide hero__inner">
        <div className="hero__copy">
          <span className="eyebrow hero__eyebrow"><Icon name="landmark" size={15} stroke={2} /> Управление делами Президента РФ</span>
          <h1 className="display hero__title">Большая медицина<br />с человеческим отношением</h1>
          <p className="lede hero__lede">
            Многопрофильная больница с поликлиникой на Мичуринском проспекте. Диагностика, лечение,
            хирургия и реабилитация полного цикла — для платных пациентов и прикреплённого контингента.
          </p>
          <div className="hero__cta">
            <button className="btn btn--primary btn--lg" onClick={onBook}>
              <Icon name="calendar-check" size={20} stroke={2} /> Записаться онлайн
            </button>
            <button className="btn btn--ghost btn--lg" onClick={onCallback}>
              <Icon name="phone" size={18} stroke={2} /> Заказать звонок
            </button>
          </div>
          <div className="hero__trust">
            <span><Stars n={5} size={14} /> <b>4.9</b> · 1 200+ отзывов</span>
            <span className="hero__trust-dot" />
            <span><b>60+</b> лет опыта</span>
            <span className="hero__trust-dot" />
            <span>Все лицензии</span>
          </div>
        </div>

        <div className="hero__media">
          <Photo icon="hospital" className="hero__photo" src="assets/photos/hero.jpg" alt="Холл клиники" label="Фото клиники" />
          <div className="hero__float hero__float--top">
            <span className="hero__float-ic"><Icon name="shield-check" size={20} stroke={2} /></span>
            <div>
              <b>Аккредитация Управделами</b>
              <small>Государственные стандарты качества</small>
            </div>
          </div>
          <div className="hero__float hero__float--bot">
            <span className="hero__float-av"><Icon name="cpu" size={20} stroke={2} /></span>
            <div>
              <b>Робот Mako</b>
              <small>Точная роботизированная хирургия</small>
            </div>
          </div>
        </div>
      </div>
    </section>);

}

Object.assign(window, { Icon, Stars, Photo, TopBar, MegaMenu, Header, BookingBar, Hero });