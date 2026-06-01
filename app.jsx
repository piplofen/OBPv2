/* ============================================================
   App — состояние, модальные окна записи/звонка, reveal-observer
   ============================================================ */
const { useState, useEffect, useRef } = React;

/* ---------- Modal shell ---------- */
function Modal({ open, onClose, children, wide }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="scrim" onClick={onClose}>
      <div className={'modal' + (wide ? ' modal--wide' : '')} onClick={(e) => e.stopPropagation()}>
        <button className="modal__close" onClick={onClose} aria-label="Закрыть"><Icon name="x" size={20} stroke={2} /></button>
        {children}
      </div>
    </div>
  );
}

/* ---------- Appointment form (inside modal) ---------- */
function AppointmentForm({ preset, onDone }) {
  const [f, setF] = useState({ name: '', phone: '', dept: preset?.dept || '', date: preset?.date || '', time: '' });
  const [errs, setErrs] = useState({});
  const set = (k, v) => setF((s) => ({ ...s, [k]: v }));
  const today = new Date().toISOString().slice(0, 10);
  const times = ['09:00', '10:30', '12:00', '14:00', '15:30', '17:00', '18:30'];

  const submit = () => {
    const e = {};
    if (!f.name.trim()) e.name = 1;
    if (f.phone.replace(/\D/g, '').length < 10) e.phone = 1;
    setErrs(e);
    if (!Object.keys(e).length) onDone(f);
  };

  return (
    <div className="apptform">
      <h3 className="modal__title display">Запись на приём</h3>
      {preset?.service && <p className="apptform__preset"><Icon name="check-circle-2" size={16} stroke={2} /> {preset.service}</p>}
      <div className="apptform__grid">
        <div className="field"><label className="field__label">Имя</label>
          <input className={'input' + (errs.name ? ' is-error' : '')} placeholder="Ваше имя" value={f.name} onChange={(e) => set('name', e.target.value)} /></div>
        <div className="field"><label className="field__label">Телефон</label>
          <input className={'input' + (errs.phone ? ' is-error' : '')} placeholder="+7 (___) ___-__-__" value={f.phone} onChange={(e) => set('phone', e.target.value)} /></div>
        <div className="field apptform__full"><label className="field__label">Направление</label>
          <select className="select" value={f.dept} onChange={(e) => set('dept', e.target.value)}>
            <option value="">Выберите направление</option>
            {CATALOG.map((g) => (<optgroup key={g.id} label={g.label}>{g.items.map((it) => <option key={it} value={it}>{it}</option>)}</optgroup>))}
          </select></div>
        <div className="field"><label className="field__label">Дата</label>
          <input className="input" type="date" min={today} value={f.date} onChange={(e) => set('date', e.target.value)} /></div>
        <div className="field"><label className="field__label">Время</label>
          <select className="select" value={f.time} onChange={(e) => set('time', e.target.value)}>
            <option value="">Любое</option>
            {times.map((t) => <option key={t} value={t}>{t}</option>)}
          </select></div>
      </div>
      <button className="btn btn--primary btn--lg" style={{ width: '100%' }} onClick={submit}>Подтвердить запись</button>
      <p className="apptform__note">Или запишитесь самостоятельно в <a href={ORG.lk} target="_blank" rel="noreferrer">личном кабинете</a></p>
    </div>
  );
}

/* ---------- Callback form ---------- */
function CallbackForm({ onDone }) {
  const [f, setF] = useState({ name: '', phone: '' });
  const [errs, setErrs] = useState({});
  const submit = () => {
    const e = {};
    if (!f.name.trim()) e.name = 1;
    if (f.phone.replace(/\D/g, '').length < 10) e.phone = 1;
    setErrs(e);
    if (!Object.keys(e).length) onDone(f);
  };
  return (
    <div className="apptform">
      <h3 className="modal__title display">Заказать обратный звонок</h3>
      <p className="apptform__sub">Перезвоним в течение 15 минут в рабочее время.</p>
      <div className="field"><label className="field__label">Имя</label>
        <input className={'input' + (errs.name ? ' is-error' : '')} placeholder="Ваше имя" value={f.name} onChange={(e) => setF((s) => ({ ...s, name: e.target.value }))} /></div>
      <div className="field" style={{ marginTop: 14 }}><label className="field__label">Телефон</label>
        <input className={'input' + (errs.phone ? ' is-error' : '')} placeholder="+7 (___) ___-__-__" value={f.phone} onChange={(e) => setF((s) => ({ ...s, phone: e.target.value }))} /></div>
      <button className="btn btn--primary btn--lg" style={{ width: '100%', marginTop: 18 }} onClick={submit}>Жду звонка</button>
    </div>
  );
}

/* ---------- Success ---------- */
function Success({ kind }) {
  return (
    <div className="success">
      <span className="success__check"><Icon name="check" size={34} stroke={2.5} /></span>
      <h3 className="display success__title">Заявка принята</h3>
      <p className="success__text">
        {kind === 'callback'
          ? 'Спасибо! Администратор перезвонит вам в течение 15 минут в рабочее время.'
          : 'Спасибо! Мы свяжемся с вами, чтобы подтвердить дату и время приёма.'}
      </p>
    </div>
  );
}

/* ============================================================ APP */
function App() {
  const [a11y, setA11y] = useState(false);
  const [activeGroup, setActiveGroup] = useState(CATALOG[0].label);
  const [modal, setModal] = useState(null); // {type:'appt'|'callback'|'success', preset, kind}

  useEffect(() => {
    document.body.classList.toggle('a11y', a11y);
  }, [a11y]);

  // reveal on scroll
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    const els = document.querySelectorAll('.reveal');
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  });

  const openAppt = (service) => setModal({ type: 'appt', preset: { service: typeof service === 'string' ? service : undefined } });
  const openApptPreset = ({ dept, date }) => setModal({ type: 'appt', preset: { dept, date, service: dept ? undefined : undefined } });
  const openCallback = () => setModal({ type: 'callback' });
  const pickGroup = (label) => {
    setActiveGroup(label);
    const el = document.getElementById('directions');
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' });
  };

  const finish = (kind) => setModal({ type: 'success', kind });

  return (
    <React.Fragment>
      <Header
        onBook={() => openAppt()}
        onCallback={openCallback}
        onA11y={() => setA11y((v) => !v)}
        a11y={a11y}
        onPickGroup={pickGroup}
      />
      <main>
        <Hero onBook={() => openAppt()} onCallback={openCallback} />
        <div className="bookbar-wrap container container--wide">
          <BookingBar onSubmit={openApptPreset} />
        </div>
        <StatsStrip />
        <Popular onBook={openAppt} />
        <Directions activeGroup={activeGroup} setActiveGroup={setActiveGroup} onBook={openAppt} />
        <WhyUs />
        <Doctors onBook={openAppt} />
        <Programs onBook={openAppt} />
        <Reviews />
        <ContactCTA onSubmitLead={() => finish('lead')} />
      </main>
      <Footer onA11y={() => setA11y((v) => !v)} />

      <Modal open={!!modal} onClose={() => setModal(null)} wide={modal?.type === 'appt'}>
        {modal?.type === 'appt' && <AppointmentForm preset={modal.preset} onDone={() => finish('appt')} />}
        {modal?.type === 'callback' && <CallbackForm onDone={() => finish('callback')} />}
        {modal?.type === 'success' && <Success kind={modal.kind} />}
      </Modal>
    </React.Fragment>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
