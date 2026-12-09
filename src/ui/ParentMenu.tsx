import { useRef, useState } from 'react';
import { HEROES, type Hero } from '../pet/pet';
import { HERO_NAMES } from '../theme/pony/Hero';
import { decodeSave, TIMER_OPTIONS, type SaveData, type Settings, type TimerMin } from '../storage/save';

interface Props {
  settings: Settings;
  onChange(settings: Settings): void;
  /** Герой питомца. Меню открывается только когда питомец есть (до выбора яйца шестерёнки нет). */
  hero: Hero;
  onHero(hero: Hero): void;
  onReset(): void;
  save: SaveData;
  onRestore(save: SaveData): void;
  resting: boolean;
  onClose(): void;
}

function Toggle({ label, note, on, onToggle }: { label: string; note: string; on: boolean; onToggle(): void }) {
  return (
    <div className="pmenu__row">
      <div>
        <div className="pmenu__label">{label}</div>
        <div className="pmenu__note">{note}</div>
      </div>
      <button className={on ? 'pmenu__switch pmenu__switch--on' : 'pmenu__switch'} role="switch" aria-checked={on} aria-label={label} onClick={onToggle}>
        <span className="pmenu__knob" />
      </button>
    </div>
  );
}

/** Настройки игры и перенос прогресса. */
export function ParentMenu({ settings, onChange, hero, onHero, onReset, save, onRestore, resting, onClose }: Props) {
  const [confirming, setConfirming] = useState(false);
  const [backup, setBackup] = useState<SaveData | null>(null);
  const [backupError, setBackupError] = useState(false);
  const backupInput = useRef<HTMLInputElement>(null);
  const set = (patch: Partial<Settings>) => onChange({ ...settings, ...patch });

  function downloadBackup() {
    const blob = new Blob([JSON.stringify(save)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'pony-abc-save.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function readBackup(file: File) {
    let restored: SaveData | null = null;
    try {
      restored = decodeSave(await file.text(), true);
    } catch {
      // An unreadable file is handled the same way as an invalid backup.
    }
    setBackup(restored);
    setBackupError(restored === null);
  }

  return (
    <div className="overlay pmenu" role="dialog" aria-label="Родительское меню">
      <div className="overlay__card pmenu__card">
        <h1 className="pmenu__title">Для родителей</h1>
        <Toggle
          label="Открыть все уровни"
          note="Все уровни и районы доступны, звёзды не меняются."
          on={settings.unlockAll}
          onToggle={() => set({ unlockAll: !settings.unlockAll })}
        />
        <Toggle
          label="Подсказки для взрослых"
          note="Строка с текстом задания над полем."
          on={settings.parentHints}
          onToggle={() => set({ parentHints: !settings.parentHints })}
        />
        <Toggle
          label="Звуки победы"
          note="Короткая мелодия за пройденный уровень или мини-игру."
          on={settings.jingles}
          onToggle={() => set({ jingles: !settings.jingles })}
        />
        <div className="pmenu__row">
          <div>
            <div className="pmenu__label">Таймер сессии</div>
            <div className="pmenu__note">Когда время выйдет, питомец уснёт. Продолжить игру можно здесь.</div>
          </div>
          <div className="pmenu__timer" role="radiogroup" aria-label="Таймер сессии">
            {TIMER_OPTIONS.map((m) => (
              <button
                key={m}
                role="radio"
                aria-checked={settings.timerMin === m}
                className={settings.timerMin === m ? 'pmenu__opt pmenu__opt--on' : 'pmenu__opt'}
                onClick={() => set({ timerMin: m as TimerMin })}
              >
                {m === 0 ? 'Выкл' : `${m} мин`}
              </button>
            ))}
          </div>
        </div>
        <div className="pmenu__row">
            <div>
              <div className="pmenu__label">Герой</div>
              <div className="pmenu__note">Меняется только внешний вид: звёзды, цвет, сердечки и яблочки остаются.</div>
            </div>
            <div className="pmenu__timer" role="radiogroup" aria-label="Герой">
              {HEROES.map((h) => (
                <button
                  key={h}
                  role="radio"
                  aria-checked={hero === h}
                  className={hero === h ? 'pmenu__opt pmenu__opt--on' : 'pmenu__opt'}
                  onClick={() => onHero(h)}
                >
                  {HERO_NAMES[h]}
                </button>
              ))}
            </div>
        </div>
        <div className="pmenu__row pmenu__backup">
          <div>
            <div className="pmenu__label">Сохранение игры</div>
            <div className="pmenu__note" role="status">
              {backupError ? 'Не удалось прочитать сохранение.' : 'Перенос прогресса в другой браузер или на новый адрес.'}
            </div>
          </div>
          <input ref={backupInput} type="file" accept=".json,application/json" hidden onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = '';
            if (file) void readBackup(file);
          }} />
          <div className="pmenu__timer">
            <button className="pmenu__opt" onClick={downloadBackup}>Скачать</button>
            <button className="pmenu__opt" onClick={() => backupInput.current?.click()}>Загрузить</button>
          </div>
        </div>
        {backup && (
          <div className="pmenu__row">
            <div className="pmenu__label">Заменить текущий прогресс выбранным сохранением?</div>
            <div className="pmenu__timer">
              <button className="pmenu__opt pmenu__opt--danger" onClick={() => onRestore(backup)}>Заменить</button>
              <button className="pmenu__opt" onClick={() => setBackup(null)}>Отмена</button>
            </div>
          </div>
        )}
        <div className="pmenu__row">
          {confirming ? (
            <>
              <div className="pmenu__label">Точно сбросить? Звёзды и питомец будут удалены.</div>
              <div className="pmenu__timer">
                <button className="pmenu__opt pmenu__opt--danger" onClick={onReset}>
                  Да
                </button>
                <button className="pmenu__opt" onClick={() => setConfirming(false)}>
                  Нет
                </button>
              </div>
            </>
          ) : (
            <>
              <div>
                <div className="pmenu__label">Сбросить прогресс</div>
                <div className="pmenu__note">Звёзды и питомец; настройки сохранятся.</div>
              </div>
              <button className="pmenu__opt pmenu__opt--danger" onClick={() => setConfirming(true)}>
                Сбросить
              </button>
            </>
          )}
        </div>
        <button className="pmenu__close" onClick={onClose}>
          {resting ? 'Продолжить игру' : 'Закрыть'}
        </button>
      </div>
    </div>
  );
}
