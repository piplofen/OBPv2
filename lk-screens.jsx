/* ============================================================
   Личный кабинет — экраны
   ============================================================ */
const { useState: useSt } = React;

/* ---------- Section header inside content ---------- */
function ScreenHead({ title, sub, action }) {
  return (
    <div className="scr__head">
      <div>
        <h1 className="scr__title display">{title}</h1>
        {sub && <p className="scr__sub">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

/* ============================================================ ГЛАВНАЯ */
function HomeScreen({ setScreen }) {
  const hour = new Date().getHours();
  const greet = hour < 6 ? 'Доброй ночи' : hour < 12 ? 'Доброе утро' : hour < 18 ? 'Добрый день' : 'Добрый вечер';
  const recent = TESTS.slice(0, 3);
  const lastPass = PASSES[0];

  return (
    <div className="scr">
      <ScreenHead title={`${greet}, ${PATIENT.firstName}!`} sub="Краткая сводка по вашему здоровью и визитам." />

      {/* быстрые действия */}
      <div className="home__quick">
        <button className="qbtn" onClick={() => setScreen('booking')}>
          <span className="qbtn__ic qbtn__ic--gold"><LkIcon name="calendar-plus" size={22} stroke={2} /></span>
          <span className="qbtn__txt"><b>Записаться</b><small>к врачу онлайн</small></span>
        </button>
        <button className="qbtn" onClick={() => setScreen('tests')}>
          <span className="qbtn__ic"><LkIcon name="flask-conical" size={22} stroke={2} /></span>
          <span className="qbtn__txt"><b>Результаты</b><small>анализы и исследования</small></span>
        </button>
        <button className="qbtn" onClick={() => setScreen('passes')}>
          <span className="qbtn__ic"><LkIcon name="qr-code" size={22} stroke={2} /></span>
          <span className="qbtn__txt"><b>Пропуск</b><small>QR и автомобиль</small></span>
        </button>
      </div>

      {/* ближайшая запись */}
      <div className="home__upcoming">
        <div className="home__upcoming-l">
          <span className="home__upcoming-ic"><LkIcon name="calendar-check" size={24} stroke={2} /></span>
          <div className="home__upcoming-txt">
            <span className="home__upcoming-lab">Ближайший приём</span>
            <b>{UPCOMING.doctor}</b>
            <small>{UPCOMING.spec}</small>
          </div>
        </div>
        <div className="home__upcoming-r">
          <span className="home__upcoming-date">{fmtDate(UPCOMING.date)}</span>
          <span className="home__upcoming-time">{UPCOMING.time}</span>
        </div>
      </div>

      <div className="home__cols">
        {/* последние анализы */}
        <section className="panel">
          <div className="panel__head">
            <h2 className="panel__title">Последние результаты</h2>
            <button className="panel__more" onClick={() => setScreen('tests')}>Все <LkIcon name="arrow-right" size={15} stroke={2.2} /></button>
          </div>
          <div className="panel__list">
            {recent.map((t) => (
              <button key={t.id} className="trow" onClick={() => setScreen('tests')}>
                <span className={'trow__ic trow__ic--' + (t.type === 'Анализ' ? 'lab' : 'scan')}>
                  <LkIcon name={t.type === 'Анализ' ? 'flask-conical' : 'scan-line'} size={18} stroke={2} />
                </span>
                <span className="trow__txt">
                  <b>{t.name}</b>
                  <small>{fmtDate(t.date)} · {t.dept}</small>
                </span>
                <StatusPill status={t.status} />
              </button>
            ))}
          </div>
        </section>

        {/* крайний пропуск */}
        <section className="panel">
          <div className="panel__head">
            <h2 className="panel__title">Крайний пропуск</h2>
            <button className="panel__more" onClick={() => setScreen('passes')}>Открыть <LkIcon name="arrow-right" size={15} stroke={2.2} /></button>
          </div>
          <div className="minipass">
            <div className="minipass__qr"><QRCode seed={lastPass.qrSeed} size={120} /></div>
            <div className="minipass__info">
              <StatusPill status={lastPass.status} />
              <b>{lastPass.kind} пропуск</b>
              <small>{lastPass.location}</small>
              <small>Действует до {fmtDate(lastPass.validUntil)}</small>
              <div className="minipass__car">
                <LkIcon name="car" size={16} stroke={2} />
                {lastPass.cars.length ? lastPass.cars[0].plate + ' · ' + lastPass.cars[0].model : 'Авто не добавлено'}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

/* ============================================================ АНАЛИЗЫ ============== */
function TestsScreen() {
  const [filter, setFilter] = useSt('Все');
  const [open, setOpen] = useSt(null);
  const tabs = ['Все', 'Анализы', 'Исследования'];
  const list = TESTS.filter((t) => filter === 'Все' || (filter === 'Анализы' ? t.type === 'Анализ' : t.type === 'Исследование'));

  return (
    <div className="scr">
      <ScreenHead title="Анализы и исследования" sub="Результаты доступны сразу после готовности. Можно скачать PDF." />
      <div className="tabs">
        {tabs.map((t) => (
          <button key={t} className={'tab' + (t === filter ? ' is-active' : '')} onClick={() => setFilter(t)}>{t}</button>
        ))}
      </div>

      <div className="tests__list">
        {list.map((t) => {
          const isOpen = open === t.id;
          const ready = t.status === 'Готово';
          return (
            <article key={t.id} className={'tcard' + (isOpen ? ' is-open' : '')}>
              <button className="tcard__head" onClick={() => ready && setOpen(isOpen ? null : t.id)} disabled={!ready}>
                <span className={'trow__ic trow__ic--' + (t.type === 'Анализ' ? 'lab' : 'scan')}>
                  <LkIcon name={t.type === 'Анализ' ? 'flask-conical' : 'scan-line'} size={20} stroke={2} />
                </span>
                <span className="tcard__main">
                  <b>{t.name}</b>
                  <small>{fmtDate(t.date)} · {t.dept} · {t.doctor}</small>
                </span>
                <StatusPill status={t.status} />
                {ready && <LkIcon name="chevron-down" size={20} stroke={2.2} className="tcard__chev" style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }} />}
              </button>

              {isOpen && (
                <div className="tcard__body">
                  {t.result && (
                    <div className="restable">
                      <div className="restable__head"><span>Показатель</span><span>Результат</span><span>Норма</span></div>
                      {t.result.map((r) => (
                        <div key={r.name} className="restable__row">
                          <span className="restable__name">{r.name}</span>
                          <span className={'restable__val' + (r.flag !== 'ok' ? ' is-flag' : '')}>{r.value}{r.flag === 'high' && <LkIcon name="arrow-up" size={13} stroke={2.5} />}{r.flag === 'low' && <LkIcon name="arrow-down" size={13} stroke={2.5} />}</span>
                          <span className="restable__ref">{r.ref}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {t.conclusion && (
                    <div className="conclusion"><b>Заключение врача</b><p>{t.conclusion}</p></div>
                  )}
                  <div className="tcard__actions">
                    <button className="btn btn--primary btn--sm"><LkIcon name="download" size={16} stroke={2} /> Скачать PDF</button>
                    <button className="btn btn--ghost btn--sm"><LkIcon name="share-2" size={16} stroke={2} /> Отправить врачу</button>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================ ЗАПИСЬ ============== */
function BookingScreen() {
  const [spec, setSpec] = useSt(null);
  const [doctor, setDoctor] = useSt(null);
  const [slot, setSlot] = useSt(null); // 'di-ti'
  const [done, setDone] = useSt(false);

  const docs = BOOK_DOCTORS.filter((d) => d.spec === spec);
  const chosenDoc = BOOK_DOCTORS.find((d) => d.id === doctor);

  if (done) {
    const [di, ti] = slot.split('-').map(Number);
    return (
      <div className="scr">
        <div className="booked">
          <span className="booked__ic"><LkIcon name="check" size={36} stroke={2.5} /></span>
          <h1 className="display">Вы записаны!</h1>
          <div className="booked__card">
            <div className="booked__row"><LkIcon name="user-round" size={18} stroke={2} /><div><small>Врач</small><b>{chosenDoc.name}</b></div></div>
            <div className="booked__row"><LkIcon name="stethoscope" size={18} stroke={2} /><div><small>Специальность</small><b>{SPECIALTIES.find((s) => s.id === spec).label} · {chosenDoc.room}</b></div></div>
            <div className="booked__row"><LkIcon name="calendar-check" size={18} stroke={2} /><div><small>Дата и время</small><b>{fmtDate(SCHEDULE_DAYS[di].date)}, {SCHEDULE_TIMES[ti]}</b></div></div>
          </div>
          <p className="booked__note">Напоминание придёт по SMS за день до приёма. Изменить запись можно в этом кабинете.</p>
          <button className="btn btn--primary btn--lg" onClick={() => { setDone(false); setSpec(null); setDoctor(null); setSlot(null); }}>Записаться ещё</button>
        </div>
      </div>
    );
  }

  return (
    <div className="scr">
      <ScreenHead title="Запись на приём" sub="Выберите направление, врача и удобное время." />

      {/* step 1 — specialty */}
      <div className="step">
        <div className="step__label"><span className="step__num">1</span> Направление</div>
        <div className="specgrid">
          {SPECIALTIES.map((s) => (
            <button key={s.id} className={'speccard' + (s.id === spec ? ' is-active' : '')} onClick={() => { setSpec(s.id); setDoctor(null); setSlot(null); }}>
              <LkIcon name={s.icon} size={24} stroke={1.9} />
              <span>{s.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* step 2 — doctor */}
      {spec && (
        <div className="step">
          <div className="step__label"><span className="step__num">2</span> Врач</div>
          <div className="docpick">
            {docs.map((d) => (
              <button key={d.id} className={'docpick__item' + (d.id === doctor ? ' is-active' : '')} onClick={() => { setDoctor(d.id); setSlot(null); }}>
                <span className="docpick__av">{d.name.split(' ')[0][0]}{d.name.split(' ')[1][0]}</span>
                <span className="docpick__txt">
                  <b>{d.name}</b>
                  <small>{d.cred} · стаж {d.exp} · {d.room}</small>
                </span>
                {d.id === doctor && <LkIcon name="check-circle-2" size={20} stroke={2} className="docpick__check" />}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* step 3 — schedule grid */}
      {doctor && (
        <div className="step">
          <div className="step__label"><span className="step__num">3</span> Дата и время</div>
          <div className="sched">
            <div className="sched__scroll">
              <table className="sched__grid">
                <thead>
                  <tr>
                    <th className="sched__corner"></th>
                    {SCHEDULE_DAYS.map((d) => (
                      <th key={d.date} className="sched__day"><span className="sched__dow">{d.dow}</span><span className="sched__date">{fmtDate(d.date).replace(/ \d{4}$/, '')}</span></th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {SCHEDULE_TIMES.map((time, ti) => (
                    <tr key={time}>
                      <td className="sched__time">{time}</td>
                      {SCHEDULE_DAYS.map((d, di) => {
                        const key = di + '-' + ti;
                        const busy = BUSY[key];
                        const sel = slot === key;
                        return (
                          <td key={key} className="sched__cell">
                            <button
                              className={'slot' + (busy ? ' is-busy' : '') + (sel ? ' is-sel' : '')}
                              disabled={!!busy}
                              onClick={() => setSlot(key)}
                            >{busy ? '—' : sel ? '✓' : time}</button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="sched__legend">
              <span><i className="dot dot--free" /> Свободно</span>
              <span><i className="dot dot--busy" /> Занято</span>
              <span><i className="dot dot--sel" /> Ваш выбор</span>
            </div>
          </div>

          <div className="step__confirm">
            <button className="btn btn--primary btn--lg" disabled={!slot} onClick={() => setDone(true)}>
              {slot ? 'Подтвердить запись' : 'Выберите время'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================ ПРОПУСКА ============== */
function PassesScreen() {
  const [passes, setPasses] = useSt(PASSES);
  const [active, setActive] = useSt(PASSES[0].id);
  const [addOpen, setAddOpen] = useSt(false);
  const [car, setCar] = useSt({ plate: '', model: CAR_MODELS[0], color: '' });
  const cur = passes.find((p) => p.id === active);

  const addCar = () => {
    if (!car.plate.trim()) return;
    setPasses((ps) => ps.map((p) => p.id === active ? { ...p, cars: [...p.cars, { id: 'c' + Date.now(), ...car }] } : p));
    setCar({ plate: '', model: CAR_MODELS[0], color: '' });
    setAddOpen(false);
  };
  const removeCar = (cid) => setPasses((ps) => ps.map((p) => p.id === active ? { ...p, cars: p.cars.filter((c) => c.id !== cid) } : p));

  return (
    <div className="scr">
      <ScreenHead title="Пропуска" sub="Электронный пропуск с QR-кодом и автомобили для въезда на территорию." />

      <div className="passes__switch">
        {passes.map((p) => (
          <button key={p.id} className={'passtab' + (p.id === active ? ' is-active' : '')} onClick={() => setActive(p.id)}>
            <LkIcon name="qr-code" size={18} stroke={2} />
            <span>{p.kind}</span>
            <StatusPill status={p.status} />
          </button>
        ))}
      </div>

      <div className="passes__cols">
        {/* QR card */}
        <div className="passcard">
          <div className="passcard__top">
            <span className="passcard__brand"><LkIcon name="landmark" size={16} stroke={2} /> ОБП · Электронный пропуск</span>
            <StatusPill status={cur.status} />
          </div>
          <div className="passcard__qr"><QRCode seed={cur.qrSeed} size={196} /></div>
          <div className="passcard__holder">{cur.holder}</div>
          <div className="passcard__meta">
            <div><small>Тип</small><b>{cur.kind}</b></div>
            <div><small>Действует до</small><b>{fmtDate(cur.validUntil)}</b></div>
          </div>
          <div className="passcard__loc"><LkIcon name="map-pin" size={15} stroke={2} /> {cur.location}</div>
          <button className="btn btn--ghost btn--md" style={{ width: '100%', marginTop: 14 }}><LkIcon name="download" size={16} stroke={2} /> Сохранить в телефон</button>
        </div>

        {/* cars */}
        <div className="cars">
          <div className="cars__head">
            <h2 className="panel__title">Автомобили для въезда</h2>
            {!addOpen && <button className="btn btn--primary btn--sm" onClick={() => setAddOpen(true)}><LkIcon name="plus" size={16} stroke={2.2} /> Добавить</button>}
          </div>

          {cur.cars.length === 0 && !addOpen && (
            <div className="cars__empty">
              <LkIcon name="car" size={32} stroke={1.6} />
              <p>К этому пропуску не добавлено ни одного автомобиля.</p>
              <button className="btn btn--ghost-gold btn--sm" onClick={() => setAddOpen(true)}>Добавить автомобиль</button>
            </div>
          )}

          {cur.cars.map((c) => (
            <div key={c.id} className="carrow">
              <span className="carrow__plate">{c.plate}</span>
              <span className="carrow__model">{c.model}{c.color ? ' · ' + c.color : ''}</span>
              <button className="carrow__del" aria-label="Удалить" onClick={() => removeCar(c.id)}><LkIcon name="trash-2" size={17} stroke={2} /></button>
            </div>
          ))}

          {addOpen && (
            <div className="carform">
              <LkField label="Гос. номер">
                <input className="input" placeholder="А 000 АА 777" value={car.plate} onChange={(e) => setCar((s) => ({ ...s, plate: e.target.value.toUpperCase() }))} autoFocus />
              </LkField>
              <div className="carform__grid">
                <LkField label="Марка">
                  <select className="select" value={car.model} onChange={(e) => setCar((s) => ({ ...s, model: e.target.value }))}>
                    {CAR_MODELS.map((m) => <option key={m}>{m}</option>)}
                  </select>
                </LkField>
                <LkField label="Цвет" opt>
                  <input className="input" placeholder="напр. белый" value={car.color} onChange={(e) => setCar((s) => ({ ...s, color: e.target.value }))} />
                </LkField>
              </div>
              <div className="carform__actions">
                <button className="btn btn--primary btn--md" onClick={addCar} disabled={!car.plate.trim()}>Сохранить</button>
                <button className="btn btn--ghost btn--md" onClick={() => { setAddOpen(false); setCar({ plate: '', model: CAR_MODELS[0], color: '' }); }}>Отмена</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================ ПРОФИЛЬ ============== */
function ProfileScreen() {
  const [edit, setEdit] = useSt(false);
  const [p, setP] = useSt(PATIENT);
  const [draft, setDraft] = useSt(PATIENT);
  const set = (k, v) => setDraft((s) => ({ ...s, [k]: v }));
  const save = () => { setP(draft); setEdit(false); };

  return (
    <div className="scr">
      <ScreenHead
        title="Профиль пациента"
        sub="Личные и контактные данные, прикреплённая программа."
        action={!edit && <button className="btn btn--ghost btn--md" onClick={() => { setDraft(p); setEdit(true); }}><LkIcon name="pencil" size={16} stroke={2} /> Редактировать</button>}
      />

      <div className="profile__top">
        <span className="profile__avatar">{p.initials}</span>
        <div className="profile__id">
          <h2>{p.lastName} {p.firstName} {p.middleName}</h2>
          <p>{fmtDate(p.birth)} · {p.sex}</p>
          <span className="badge badge--gold"><LkIcon name="star" size={13} stroke={0} fill="currentColor" /> {p.program}</span>
        </div>
      </div>

      <div className="profile__grid">
        {[
          ['Телефон', 'phone', 'tel'],
          ['E-mail', 'email', 'email'],
          ['Полис ОМС/ДМС', 'policy', 'text'],
          ['СНИЛС', 'snils', 'text'],
          ['Адрес', 'address', 'text'],
        ].map(([label, key, type]) => (
          <div className={'profile__field' + (key === 'address' ? ' profile__field--wide' : '')} key={key}>
            <span className="profile__flabel">{label}</span>
            {edit ? (
              <input className="input" type={type} value={draft[key]} onChange={(e) => set(key, e.target.value)} />
            ) : (
              <span className="profile__fvalue">{p[key]}</span>
            )}
          </div>
        ))}
      </div>

      <div className="profile__program">
        <div className="profile__program-ic"><LkIcon name="shield-check" size={22} stroke={2} /></div>
        <div className="profile__program-txt">
          <b>{p.program}</b>
          <small>Прикреплены с {p.attachedSince} года · действует до {fmtDate(p.programUntil)}</small>
        </div>
      </div>

      {edit && (
        <div className="profile__actions">
          <button className="btn btn--primary btn--lg" onClick={save}>Сохранить изменения</button>
          <button className="btn btn--ghost btn--lg" onClick={() => setEdit(false)}>Отмена</button>
        </div>
      )}
    </div>
  );
}

Object.assign(window, { HomeScreen, TestsScreen, BookingScreen, PassesScreen, ProfileScreen });
