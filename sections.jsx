/* ============================================================
   Секции: Stats, Популярное, Направления, Доверие, Врачи,
   Программы, Отзывы, Контакты/форма, Футер
   ============================================================ */
const { useState: useS2 } = React;

/* ---------- Stats strip ---------- */
function StatsStrip() {
  return (
    <section className="stats reveal">
      <div className="container container--wide stats__grid">
        {STATS.map((s) => (
          <div className="stats__cell" key={s.label}>
            <span className="stats__val display">{s.value}</span>
            <span className="stats__lab">{s.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- Популярные услуги (быстрые продажи) ---------- */
function Popular({ onBook }) {
  return (
    <section className="section" id="popular">
      <div className="container container--wide">
        <div className="section__head reveal">
          <div>
            <span className="section-kicker">Популярные направления</span>
            <h2 className="display section__title">С чего обычно начинают</h2>
          </div>
          <p className="section__intro">Готовые решения, которые закрывают запрос за один визит — без долгого поиска нужного отделения.</p>
        </div>
        <div className="popular__grid">
          {HERO_SERVICES.map((s) => (
            <article className="popcard reveal" key={s.id}>
              <div className="popcard__media">
                <Photo icon={s.icon} className="popcard__photo" src={s.img} alt={s.title} />
                <span className="popcard__tag">{s.tag}</span>
              </div>
              <div className="popcard__body">
                <h3 className="popcard__title">{s.title}</h3>
                <p className="popcard__desc">{s.desc}</p>
                <div className="popcard__foot">
                  <span className="popcard__price">{s.price}</span>
                  <button className="popcard__go" onClick={() => onBook(s.title)} aria-label="Записаться">
                    Записаться <Icon name="arrow-right" size={16} stroke={2.2} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Направления (вкладки по группам) ---------- */
function Directions({ activeGroup, setActiveGroup, onBook }) {
  const group = CATALOG.find((g) => g.label === activeGroup) || CATALOG[0];
  return (
    <section className="section section--soft" id="directions">
      <div className="container container--wide">
        <div className="section__head reveal">
          <div>
            <span className="section-kicker">Каталог услуг</span>
            <h2 className="display section__title">Все отделения — без долгого меню</h2>
          </div>
          <p className="section__intro">40+ медицинских направлений сгруппированы по типу помощи. Выберите раздел — и сразу переходите к записи.</p>
        </div>

        <div className="dirtabs reveal">
          {CATALOG.map((g) => (
            <button key={g.id} className={'dirtab' + (g.label === group.label ? ' is-active' : '')} onClick={() => setActiveGroup(g.label)}>
              <Icon name={g.icon} size={18} stroke={1.9} />
              {g.label}
            </button>
          ))}
        </div>

        <div className="dirgrid reveal" key={group.id}>
          {group.items.map((it) => (
            <button className="dircell" key={it} onClick={() => onBook(it)}>
              <span className="dircell__name">{it}</span>
              <span className="dircell__arrow"><Icon name="arrow-up-right" size={16} stroke={2.2} /></span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Доверие / Почему мы (тёмная полоса) ---------- */
function WhyUs() {
  return (
    <section className="why" id="about">
      <div className="container container--wide">
        <div className="why__head reveal">
          <span className="section-kicker section-kicker--ondark">Почему пациенты выбирают нас</span>
          <h2 className="display why__title">Уровень государственной медицины — открытый для вас</h2>
        </div>
        <div className="why__grid">
          {TRUST.map((t) => (
            <article className="whycard reveal" key={t.title}>
              <span className="whycard__ic"><Icon name={t.icon} size={26} stroke={1.7} /></span>
              <h3 className="whycard__title">{t.title}</h3>
              <p className="whycard__text">{t.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Врачи (горизонтальный скролл) ---------- */
function Doctors({ onBook }) {
  const railRef = React.useRef(null);
  const scrollBy = (dir) => {
    if (railRef.current) railRef.current.scrollBy({ left: dir * 340, behavior: 'smooth' });
  };
  return (
    <section className="section" id="doctors">
      <div className="container container--wide">
        <div className="section__head reveal">
          <div>
            <span className="section-kicker">Наши врачи</span>
            <h2 className="display section__title">Доктора и кандидаты наук, профессора</h2>
          </div>
          <div className="doctors__nav">
            <button className="iconbtn" onClick={() => scrollBy(-1)} aria-label="Назад"><Icon name="arrow-left" size={20} stroke={2} /></button>
            <button className="iconbtn" onClick={() => scrollBy(1)} aria-label="Вперёд"><Icon name="arrow-right" size={20} stroke={2} /></button>
          </div>
        </div>
        <div className="doctors__rail hide-scroll reveal" ref={railRef}>
          {DOCTORS.map((d) => (
            <article className="doccard" key={d.name}>
              <Photo icon="user-round" className="doccard__photo" src={d.img} alt={d.name} />
              <span className="doccard__cred">{d.cred}</span>
              <h3 className="doccard__name">{d.name}</h3>
              <p className="doccard__role">{d.role}</p>
              <div className="doccard__meta">
                <span className="badge badge--gold">{d.dept}</span>
                <span className="doccard__exp">{d.exp}</span>
              </div>
              <button className="btn btn--ghost-gold btn--sm doccard__btn" onClick={() => onBook(d.role + ' — ' + d.name)}>Записаться</button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Программы / чек-апы (прайс) ---------- */
function Programs({ onBook }) {
  return (
    <section className="section section--soft" id="programs">
      <div className="container container--wide">
        <div className="section__head section__head--center reveal">
          <span className="section-kicker" style={{ justifyContent: 'center' }}>Чек-апы и программы</span>
          <h2 className="display section__title">Обследование за один визит</h2>
          <p className="section__intro section__intro--center">Прозрачные пакеты с фиксированной ценой. Заключение и план профилактики — на руки в день обращения.</p>
        </div>
        <div className="prog__grid">
          {PROGRAMS.map((p) => (
            <article className={'progcard reveal' + (p.featured ? ' progcard--feat' : '')} key={p.id}>
              {p.featured && <span className="progcard__flag">Выбирают чаще всего</span>}
              <h3 className="progcard__name">{p.name}</h3>
              <p className="progcard__tag">{p.tagline}</p>
              <div className="progcard__price"><span>{p.price}</span> ₽</div>
              <ul className="progcard__list">
                {p.includes.map((i) => (
                  <li key={i}><Icon name="check" size={16} stroke={2.4} /> {i}</li>
                ))}
              </ul>
              <button className={'btn btn--lg ' + (p.featured ? 'btn--primary' : 'btn--ghost-gold')} onClick={() => onBook(p.name)}>Записаться</button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Отзывы ---------- */
function Reviews() {
  return (
    <section className="section" id="reviews">
      <div className="container container--wide">
        <div className="section__head reveal">
          <div>
            <span className="section-kicker">Отзывы пациентов</span>
            <h2 className="display section__title">Нам доверяют здоровье</h2>
          </div>
          <p className="section__intro">Средняя оценка 4.9 из 5 по 1 200+ проверенным отзывам на независимых площадках.</p>
        </div>
        <div className="rev__grid">
          {REVIEWS.map((r) => (
            <article className="revcard reveal" key={r.name}>
              <Stars n={r.rating} size={16} />
              <p className="revcard__text">«{r.text}»</p>
              <div className="revcard__foot">
                <span className="revcard__av">{r.name.charAt(0)}</span>
                <span className="revcard__who"><b>{r.name}</b><small>{r.dept}</small></span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Контакты + форма записи ---------- */
function ContactCTA({ onSubmitLead }) {
  const [form, setForm] = useS2({ name: '', phone: '', dept: '', agree: true });
  const [errs, setErrs] = useS2({});
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Укажите имя';
    if (form.phone.replace(/\D/g, '').length < 10) e.phone = 'Укажите телефон';
    if (!form.agree) e.agree = 'Нужно согласие';
    setErrs(e);
    if (Object.keys(e).length === 0) onSubmitLead(form);
  };

  return (
    <section className="contact" id="contacts">
      <div className="container container--wide contact__inner">
        <div className="contact__info reveal">
          <span className="section-kicker section-kicker--ondark">Запись и контакты</span>
          <h2 className="display contact__title">Запишитесь так, как удобно</h2>
          <p className="contact__lede">Оставьте заявку — администратор перезвонит в течение 15 минут в рабочее время и подберёт врача и время.</p>

          <div className="contact__channels">
            <a className="contact__channel" href={ORG.phoneHref}>
              <span className="contact__channel-ic"><Icon name="phone" size={20} stroke={2} /></span>
              <span><small>Позвонить</small><b>{ORG.phone}</b></span>
            </a>
            <a className="contact__channel" href={ORG.lk} target="_blank" rel="noreferrer">
              <span className="contact__channel-ic"><Icon name="monitor-smartphone" size={20} stroke={2} /></span>
              <span><small>Личный кабинет</small><b>lk.kremlinmed.ru</b></span>
            </a>
            <div className="contact__channel">
              <span className="contact__channel-ic"><Icon name="map-pin" size={20} stroke={2} /></span>
              <span><small>{ORG.metro}</small><b>{ORG.address}</b></span>
            </div>
            <div className="contact__channel">
              <span className="contact__channel-ic"><Icon name="clock" size={20} stroke={2} /></span>
              <span><small>Часы работы</small><b>{ORG.hours}</b></span>
            </div>
          </div>
        </div>

        <div className="leadform reveal">
          <h3 className="leadform__title">Записаться на приём</h3>
          <p className="leadform__sub">Заполните форму — это займёт меньше минуты.</p>
          <div className="field">
            <label className="field__label">Ваше имя</label>
            <input className={'input' + (errs.name ? ' is-error' : '')} placeholder="Как к вам обращаться" value={form.name} onChange={(e) => set('name', e.target.value)} />
          </div>
          <div className="field">
            <label className="field__label">Телефон</label>
            <input className={'input' + (errs.phone ? ' is-error' : '')} placeholder="+7 (___) ___-__-__" value={form.phone} onChange={(e) => set('phone', e.target.value)} />
          </div>
          <div className="field">
            <label className="field__label">Направление <span className="field__opt">(необязательно)</span></label>
            <select className="select" value={form.dept} onChange={(e) => set('dept', e.target.value)}>
              <option value="">Выберите направление</option>
              {CATALOG.map((g) => (
                <optgroup key={g.id} label={g.label}>
                  {g.items.map((it) => <option key={it} value={it}>{it}</option>)}
                </optgroup>
              ))}
            </select>
          </div>
          <label className="leadform__agree">
            <input type="checkbox" checked={form.agree} onChange={(e) => set('agree', e.target.checked)} />
            <span>Согласен на обработку персональных данных</span>
          </label>
          <button className="btn btn--primary btn--lg" style={{ width: '100%' }} onClick={submit}>Отправить заявку</button>
          <p className="leadform__note"><Icon name="lock" size={13} stroke={2} /> Данные защищены и не передаются третьим лицам</p>
        </div>
      </div>
    </section>
  );
}

/* ---------- Footer ---------- */
function Footer({ onA11y }) {
  return (
    <footer className="footer" id="footer">
      <div className="container container--wide">
        <div className="footer__top">
          <div className="footer__brand">
            <img className="footer__mark keep-color" src="assets/emblem.png" alt="Эмблема ОБП" />
            <div className="footer__brand-txt">
              <b>Объединённая больница с поликлиникой</b>
              <small>Управление делами Президента Российской Федерации</small>
            </div>
          </div>
          <div className="footer__cats">
            {CATALOG.map((g) => (
              <div className="footer__col" key={g.id}>
                <h4 className="footer__head">{g.label}</h4>
                {g.items.slice(0, 6).map((it) => <a key={it} href="#directions">{it}</a>)}
              </div>
            ))}
          </div>
        </div>

        <div className="footer__mid">
          <div className="footer__contact">
            <a href={ORG.phoneHref} className="footer__phone">{ORG.phone}</a>
            <span>{ORG.address} · {ORG.hours}</span>
            <a href={'mailto:' + ORG.email}>{ORG.email}</a>
          </div>
          <div className="footer__actions">
            <a className="btn btn--on-dark btn--md" href={ORG.lk} target="_blank" rel="noreferrer">Личный кабинет</a>
            <button className="footer__a11y" onClick={onA11y}><Icon name="eye" size={16} stroke={2} /> Версия для слабовидящих</button>
            <span className="footer__soc">
              {['send', 'youtube', 'rss'].map((s, i) => (
                <a key={i} href="#" aria-label="Соцсеть"><Icon name={s} size={18} stroke={2} /></a>
              ))}
            </span>
          </div>
        </div>

        <div className="footer__legal">
          <span>© {new Date().getFullYear()} ФГБУ «Объединённая больница с поликлиникой» Управделами Президента РФ. Лицензия на медицинскую деятельность.</span>
          <span className="footer__legal-links">
            <a href="#">Политика конфиденциальности</a>
            <a href="#">Лицензии</a>
            <a href="#">Документы</a>
          </span>
        </div>
      </div>
    </footer>
  );
}

Object.assign(window, { StatsStrip, Popular, Directions, WhyUs, Doctors, Programs, Reviews, ContactCTA, Footer });
