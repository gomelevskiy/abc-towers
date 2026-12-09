import { useCallback, useEffect, useMemo, useState } from 'react';
import { LEVELS } from '../content/levels';
import { load, persist, type SaveData, type Settings } from '../storage/save';
import { finishLevel, giftShown, resetProgress as resetSave, saveColoring } from '../storage/progress';
import { canPlay, newPet, petReducer, xpOf } from '../pet/pet';
import { EggScreen } from './EggScreen';
import { HomeScreen } from './HomeScreen';
import { LevelScreen } from './LevelScreen';
import { QuizScreen } from './QuizScreen';
import { MeadowScreen } from './MeadowScreen';
import { MapScreen } from './MapScreen';
import { NightScreen } from './NightScreen';
import { ParentMenu } from './ParentMenu';
import { loadSessionStart, remainingSessionMs, sessionExpired, storeSessionStart } from '../parent/timer';
import { SleepyScreen } from './SleepyScreen';
import { GamesScreen } from './minigames/GamesScreen';
import { MiniGameScreen } from './minigames/MiniGameScreen';
import { unlockedItems, wornOutfit, type ItemId } from '../pet/outfit';
import { initialScreen, route, type Screen } from './flow';
import { OutfitContext } from '../theme/pony/Outfit';
import { GiftScreen } from './GiftScreen';
import { WardrobeScreen } from './WardrobeScreen';
import { JingleContext, useJingles } from './fx/jingles';

export function App() {
  const [save, setSave] = useState<SaveData>(() => load());
  /** Подарок, не показанный до перезагрузки, ждёт в сохранении и показывается сразу (§7.3). */
  const [screen, setScreen] = useState<Screen>(() => initialScreen(save, unlockedItems(LEVELS, save.levels)));

  const [startedAt, setStartedAt] = useState(() => loadSessionStart(Date.now()));
  const [resting, setResting] = useState(() => save.pet !== null && sessionExpired(startedAt, save.settings.timerMin, Date.now()));
  const [menu, setMenu] = useState(false);
  const [homeDistrict, setHomeDistrict] = useState<number>();
  const playJingle = useJingles(save.settings.jingles && !resting);
  const hasPet = save.pet !== null;
  const timerMin = save.settings.timerMin;
  /** Открытые вещи — из звёзд (unlockAll звёзд не пишет, значит и вещей не даёт). */
  const unlocked = useMemo(() => unlockedItems(LEVELS, save.levels), [save.levels]);
  const outfit = useMemo(() => wornOutfit(save.pet?.outfit ?? {}, unlocked), [save.pet?.outfit, unlocked]);

  useEffect(() => {
    persist(save);
  }, [save]);

  useEffect(() => {
    if (!hasPet) return;
    storeSessionStart(startedAt);
    let timeout: ReturnType<typeof setTimeout> | undefined;
    function checkDeadline() {
      clearTimeout(timeout);
      const remaining = remainingSessionMs(startedAt, timerMin, Date.now());
      if (remaining === null) return;
      if (remaining === 0) setResting(true);
      else timeout = setTimeout(checkDeadline, remaining);
    }
    checkDeadline();
    document.addEventListener('visibilitychange', checkDeadline);
    return () => {
      clearTimeout(timeout);
      document.removeEventListener('visibilitychange', checkDeadline);
    };
  }, [hasPet, startedAt, timerMin]);

  const navigate = (next: Screen, withGift = true) => {
    if (resting) return;
    setScreen(route(save, unlocked, next, withGift));
    if (sessionExpired(startedAt, timerMin, Date.now())) setResting(true);
  };

  function startSession() {
    setStartedAt(Date.now());
    setResting(false);
  }

  const openMenu = useCallback(() => setMenu(true), []);
  const closeMenu = () => {
    if (resting || sessionExpired(startedAt, timerMin, Date.now())) startSession();
    setMenu(false);
  };
  const changeSettings = (settings: Settings) => {
    if (settings.timerMin !== timerMin) setStartedAt(Date.now());
    setSave((s) => ({ ...s, settings }));
  };
  const resetProgress = () => {
    setSave(resetSave);
    setHomeDistrict(undefined);
    startSession();
    setMenu(false);
    setScreen({ name: 'map' });
  };

  const restoreProgress = (restored: SaveData) => {
    setSave(restored);
    setHomeDistrict(undefined);
    startSession();
    setMenu(false);
    setScreen(initialScreen(restored, unlockedItems(LEVELS, restored.levels)));
  };

  // Питомца ещё нет (первый запуск или старое сохранение) — сначала выбор яйца (§7).
  if (!save.pet) {
    return <EggScreen xp={xpOf(save.levels)} onChoose={(color, hero) => {
      startSession();
      setSave((s) => ({ ...s, pet: newPet(color, hero) }));
    }} />;
  }

  const pet = save.pet;
  const xp = xpOf(save.levels);

  /** Перед стартом уровня: без сердечек вместо уровня — сонная пони (§7). */
  const play = (index: number, attempt = 0) =>
    navigate(canPlay(pet) ? { name: 'level', index, attempt } : { name: 'sleepy' });
  const toMap = () => navigate({ name: 'map' });
  const toHome = () => navigate({ name: 'home' });
  const visitHome = (district: number) => {
    setHomeDistrict(district);
    toHome();
  };
  const toGames = () => navigate({ name: 'games' });
  const toWardrobe = () => navigate({ name: 'wardrobe' });
  const wearItem = (item: ItemId) => setSave((s) => (s.pet ? { ...s, pet: petReducer(s.pet, { type: 'wear', item }) } : s));

  return (
    <JingleContext.Provider value={playJingle}>
      <OutfitContext.Provider value={outfit}>
        <div className="game-screen" hidden={resting}>{renderScreen()}</div>
        {resting && <NightScreen pet={pet} xp={xp} onParent={openMenu} />}
        {menu && (
          <ParentMenu
            settings={save.settings}
            onChange={changeSettings}
            hero={pet.hero}
            onHero={(hero) => setSave((s) => (s.pet ? { ...s, pet: petReducer(s.pet, { type: 'hero', hero }) } : s))}
            onReset={resetProgress}
            save={save}
            onRestore={restoreProgress}
            resting={resting}
            onClose={closeMenu}
          />
        )}
      </OutfitContext.Provider>
    </JingleContext.Provider>
  );

  function renderScreen() {
  if (screen.name === 'sleepy') {
    return <SleepyScreen pet={pet} xp={xp} onHome={toHome} onMap={toMap} />;
  }

  if (screen.name === 'home') {
    return (
      <HomeScreen
        pet={pet}
        xp={xp}
        onFeed={(food) => setSave((s) => (s.pet ? { ...s, pet: petReducer(s.pet, { type: 'feed', food }) } : s))}
        onMap={() => navigate({ name: 'map', district: homeDistrict })}
        onGames={toGames}
        onWardrobe={toWardrobe}
        wardrobeGlow={unlocked.length > 0 && Object.keys(outfit).length === 0}
      />
    );
  }

  if (screen.name === 'wardrobe') {
    return (
      <WardrobeScreen
        pet={{ ...pet, outfit }}
        xp={xp}
        unlocked={unlocked}
        parentHints={save.settings.parentHints}
        onWear={wearItem}
        onHome={toHome}
      />
    );
  }

  if (screen.name === 'gift') {
    const { item, next } = screen;
    return (
      <GiftScreen
        key={item}
        item={item}
        pet={{ ...pet, outfit }}
        xp={xp}
        onDone={() => {
          setSave(giftShown);
          // Через navigate: таймер сессии не обходится; подарок уже показан.
          navigate(next, false);
        }}
      />
    );
  }

  if (screen.name === 'games') {
    return <GamesScreen onOpen={(game) => navigate({ name: 'game', game, round: 0 })} onHome={toHome} />;
  }

  if (screen.name === 'game') {
    return (
      <MiniGameScreen
        key={screen.game}
        game={screen.game}
        round={screen.round}
        onNext={() => navigate({ name: 'game', game: screen.game, round: screen.round + 1 })}
        pet={pet}
        xp={xp}
        parentHints={save.settings.parentHints}
        onExit={toGames}
        gallery={save.coloring}
        onSave={(page, colors) => setSave((s) => saveColoring(s, page, colors))}
      />
    );
  }

  if (screen.name === 'level') {
    const level = LEVELS[screen.index];
    // «Угадай-поляна» (§4.7): программа дана — свой экран без пульта. «Если-поляна» (§4.12): поле меняется на прогоне.
    const Screen = level.quiz ? QuizScreen : level.meadow ? MeadowScreen : LevelScreen;
    return (
      <Screen
        key={`${level.id}-${screen.attempt}`}
        level={level}
        hasNext={screen.index + 1 < LEVELS.length}
        parentHints={save.settings.parentHints}
        pet={pet}
        xp={xp}
        // Последний непройденный уровень района — вещь в подарок (§7.3), он ждёт в сохранении.
        onComplete={(stars, apples) => {
          playJingle('level');
          setSave((s) => finishLevel(LEVELS, s, level.id, stars, apples));
        }}
        onNext={() => play(screen.index + 1)}
        onReplay={() => play(screen.index, screen.attempt + 1)}
        onMap={toMap}
        onHome={() => visitHome(level.district)}
      />
    );
  }

  return (
    <MapScreen
      levels={LEVELS}
      save={save}
      pet={pet}
      xp={xp}
      initialDistrict={screen.district}
      onOpen={(index) => play(index)}
      onHome={visitHome}
      onParent={openMenu}
    />
  );
  }
}
