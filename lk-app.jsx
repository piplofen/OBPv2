/* ============================================================
   Личный кабинет — точка входа
   ============================================================ */
const { useState: useStateApp, useEffect: useEffectApp } = React;

function LkApp() {
  const [authed, setAuthed] = useStateApp(() => {
    try { return localStorage.getItem('obp_lk_auth') === '1'; } catch (e) { return false; }
  });
  const [screen, setScreen] = useStateApp(() => {
    try { return localStorage.getItem('obp_lk_screen') || 'home'; } catch (e) { return 'home'; }
  });

  useEffectApp(() => { try { localStorage.setItem('obp_lk_auth', authed ? '1' : '0'); } catch (e) {} }, [authed]);
  useEffectApp(() => { try { localStorage.setItem('obp_lk_screen', screen); } catch (e) {} }, [screen]);

  const login = () => setAuthed(true);
  const logout = () => { setAuthed(false); setScreen('home'); };

  if (!authed) return <Auth onLogin={login} />;

  return (
    <AppShell screen={screen} setScreen={setScreen} onLogout={logout}>
      {screen === 'home' && <HomeScreen setScreen={setScreen} />}
      {screen === 'tests' && <TestsScreen />}
      {screen === 'booking' && <BookingScreen />}
      {screen === 'passes' && <PassesScreen />}
      {screen === 'profile' && <ProfileScreen />}
    </AppShell>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<LkApp />);
