import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  TRIVIA_AGE_LABELS,
  TRIVIA_CATEGORY_MAP,
  type TriviaAgeGroup,
  type TriviaCategoryId,
} from '../../data/triviaQuestions';
import { generateRoomCode, validateRoomCode } from '../../data/werIstEs';
import {
  computeQuizScores,
  getOfferedCategories,
  getQuestionById,
  pickQuestionsForCategory,
  QUESTIONS_PER_ROUND,
  QUIZ_AGE_OPTIONS,
  TOTAL_ROUNDS,
} from '../../engine/quizduell';
import {
  playCardFlip,
  playGentleMiss,
  playSuccessFanfare,
  playTimerEnd,
  playTimerTick,
  playVictoryFanfare,
  speakGerman,
  stopSpeech,
} from '../../utils/audio';
import {
  createRoomTransport,
  type PartnerDisconnectReason,
  type RoomSyncStatus,
  type RoomTransport,
} from '../../utils/roomTransport';
import { PartnerDisconnectOverlay } from '../PartnerDisconnectOverlay';

const QUESTION_SECONDS = 15;

type QuizMessage =
  | { type: 'HELLO'; senderId: string; name: string; roomCode: string; ageGroup: TriviaAgeGroup }
  | { type: 'START_MATCH'; senderId: string; seed: string; ageGroup: TriviaAgeGroup }
  | {
      type: 'SYNC_STATE';
      senderId: string;
      matchSeed: string;
      ageGroup: TriviaAgeGroup;
      roundIdx: number;
      usedCategories: TriviaCategoryId[];
      usedQuestionIds: string[];
      currentCatId: TriviaCategoryId | null;
      currentQuestionIds: string[];
      hostAnswers: Record<string, boolean>;
      guestAnswers: Record<string, boolean>;
      yourPlayer1: boolean;
      phase: 'CATEGORY_PICK' | 'QUESTION' | 'ROUND_WAIT' | 'RESULT';
    }
  | {
      type: 'PICK_CATEGORY';
      senderId: string;
      roundIdx: number;
      categoryId: TriviaCategoryId;
      questionIds: string[];
    }
  | {
      type: 'ANSWER';
      senderId: string;
      roundIdx: number;
      qIdx: number;
      correct: boolean;
      chosenIdx: number;
    }
  | { type: 'REMATCH'; senderId: string; seed: string; ageGroup: TriviaAgeGroup };

type QuizPhase = 'SETUP' | 'CATEGORY_PICK' | 'QUESTION' | 'ROUND_WAIT' | 'RESULT';

export interface QuizDuellAppProps {
  onBackToLauncher: () => void;
  darkMode?: boolean;
  onToggleDarkMode?: () => void;
}

export function QuizDuellApp({
  onBackToLauncher,
  darkMode = false,
  onToggleDarkMode,
}: QuizDuellAppProps) {
  const [roomCode, setRoomCode] = useState<string>(() => generateRoomCode());
  const [playerName, setPlayerName] = useState<string>('Spieler 1');
  const [ageGroup, setAgeGroup] = useState<TriviaAgeGroup>('age10');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [phase, setPhase] = useState<QuizPhase>('SETUP');

  // Connection state
  const transportRef = useRef<RoomTransport<QuizMessage> | null>(null);
  const [syncStatus, setSyncStatus] = useState<RoomSyncStatus>('disconnected');
  const [partnerName, setPartnerName] = useState('Mitspieler');
  const [partnerRoomCode, setPartnerRoomCode] = useState<string | null>(null);
  const [partnerId, setPartnerId] = useState<string | null>(null);
  const [mySenderId, setMySenderId] = useState<string>('');
  const [assignedPlayer1, setAssignedPlayer1] = useState<boolean | null>(null);
  const [partnerDisconnect, setPartnerDisconnect] = useState<{
    reason: PartnerDisconnectReason;
  } | null>(null);
  const [reconnectNonce, setReconnectNonce] = useState(0);
  const [startError, setStartError] = useState<string | null>(null);

  // Match state
  const [matchSeed, setMatchSeed] = useState<string>(roomCode);
  const [roundIdx, setRoundIdx] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [usedCategories, setUsedCategories] = useState<TriviaCategoryId[]>([]);
  const [usedQuestionIds, setUsedQuestionIds] = useState<string[]>([]);
  const [currentCatId, setCurrentCatId] = useState<TriviaCategoryId | null>(null);
  const [currentQuestionIds, setCurrentQuestionIds] = useState<string[]>([]);
  const [secondsLeft, setSecondsLeft] = useState(QUESTION_SECONDS);
  const [chosenIdx, setChosenIdx] = useState<number | null>(null);

  const [myAnswers, setMyAnswers] = useState<Record<string, boolean>>({});
  const [oppAnswers, setOppAnswers] = useState<Record<string, boolean>>({});

  const [oppToast, setOppToast] = useState<{ text: string; seq: number } | null>(null);
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;
  const voiceRef = useRef(voiceEnabled);
  voiceRef.current = voiceEnabled;
  const playerNameRef = useRef(playerName);
  playerNameRef.current = playerName;
  const partnerNameRef = useRef(partnerName);
  partnerNameRef.current = partnerName;
  const ageGroupRef = useRef(ageGroup);
  ageGroupRef.current = ageGroup;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const matchSeedRef = useRef(matchSeed);
  matchSeedRef.current = matchSeed;
  const roundIdxRef = useRef(roundIdx);
  roundIdxRef.current = roundIdx;
  const usedCatsRef = useRef(usedCategories);
  usedCatsRef.current = usedCategories;
  const usedQIdsRef = useRef(usedQuestionIds);
  usedQIdsRef.current = usedQuestionIds;
  const currentCatIdRef = useRef(currentCatId);
  currentCatIdRef.current = currentCatId;
  const currentQIdsRef = useRef(currentQuestionIds);
  currentQIdsRef.current = currentQuestionIds;
  const myAnswersRef = useRef(myAnswers);
  myAnswersRef.current = myAnswers;
  const oppAnswersRef = useRef(oppAnswers);
  oppAnswersRef.current = oppAnswers;

  const iAmPlayer1 = useMemo(() => {
    if (assignedPlayer1 !== null) return assignedPlayer1;
    if (!mySenderId || !partnerId) return true;
    return mySenderId < partnerId;
  }, [assignedPlayer1, mySenderId, partnerId]);

  const iAmPlayer1Ref = useRef(iAmPlayer1);
  iAmPlayer1Ref.current = iAmPlayer1;

  const myTurnToPick = (roundIdx % 2 === 0) === iAmPlayer1;

  const closeConnection = useCallback(() => {
    if (transportRef.current) {
      transportRef.current.close();
      transportRef.current = null;
    }
    setSyncStatus('disconnected');
    setPartnerRoomCode(null);
    setPartnerId(null);
  }, []);

  const beginMatch = useCallback((seed: string, nextAge: TriviaAgeGroup) => {
    setMatchSeed(seed);
    setAgeGroup(nextAge);
    setRoundIdx(0);
    setQIdx(0);
    setUsedCategories([]);
    setUsedQuestionIds([]);
    setCurrentCatId(null);
    setCurrentQuestionIds([]);
    setMyAnswers({});
    setOppAnswers({});
    setChosenIdx(null);
    setSecondsLeft(QUESTION_SECONDS);
    setPartnerDisconnect(null);
    setPhase('CATEGORY_PICK');
    playCardFlip(soundRef.current);
  }, []);

  const beginMatchRef = useRef(beginMatch);
  beginMatchRef.current = beginMatch;

  const applyPickedCategory = useCallback(
    (rIdx: number, catId: TriviaCategoryId, qIds: string[]) => {
      setRoundIdx(rIdx);
      setCurrentCatId(catId);
      setCurrentQuestionIds(qIds);
      setUsedCategories((prev) => (prev.includes(catId) ? prev : [...prev, catId]));
      setUsedQuestionIds((prev) => [...new Set([...prev, ...qIds])]);
      setQIdx(0);
      setChosenIdx(null);
      setSecondsLeft(QUESTION_SECONDS);
      setPhase('QUESTION');
      playCardFlip(soundRef.current);
    },
    [],
  );

  const applyPickedCategoryRef = useRef(applyPickedCategory);
  applyPickedCategoryRef.current = applyPickedCategory;

  useEffect(() => {
    const check = validateRoomCode(roomCode);
    const norm = check.normalized;
    setPartnerRoomCode(null);
    setAssignedPlayer1(null);
    setPartnerDisconnect(null);
    if (!check.valid) {
      closeConnection();
      return;
    }
    setSyncStatus('connecting');

    const timer = window.setTimeout(() => {
      closeConnection();
      const transport = createRoomTransport<QuizMessage>(
        `fantasie-spielewelt-quizduell-${norm}`,
        'qd',
        (senderId) => ({
          type: 'HELLO',
          senderId,
          name: playerNameRef.current.trim() || 'Spieler',
          roomCode: norm,
          ageGroup: ageGroupRef.current,
        }),
        (st) => {
          setSyncStatus(st);
          if (st !== 'connected') {
            setPartnerRoomCode(null);
          }
        },
        (msg) => {
          if (msg.type === 'HELLO') {
            setPartnerName(msg.name || 'Mitspieler');
            setPartnerRoomCode(msg.roomCode);
            setPartnerId(msg.senderId);
            setPartnerDisconnect(null);
            if (phaseRef.current !== 'SETUP') {
              transport.send({
                type: 'SYNC_STATE',
                senderId: transport.senderId,
                matchSeed: matchSeedRef.current,
                ageGroup: ageGroupRef.current,
                roundIdx: roundIdxRef.current,
                usedCategories: usedCatsRef.current,
                usedQuestionIds: usedQIdsRef.current,
                currentCatId: currentCatIdRef.current,
                currentQuestionIds: currentQIdsRef.current,
                hostAnswers: myAnswersRef.current,
                guestAnswers: oppAnswersRef.current,
                yourPlayer1: !iAmPlayer1Ref.current,
                phase: phaseRef.current,
              });
            }
          } else if (msg.type === 'START_MATCH' || msg.type === 'REMATCH') {
            setAssignedPlayer1(null);
            beginMatchRef.current(msg.seed, msg.ageGroup);
          } else if (msg.type === 'SYNC_STATE') {
            setAssignedPlayer1(msg.yourPlayer1);
            setMatchSeed(msg.matchSeed);
            setAgeGroup(msg.ageGroup);
            setRoundIdx(msg.roundIdx);
            setUsedCategories(msg.usedCategories);
            setUsedQuestionIds(msg.usedQuestionIds);
            setCurrentCatId(msg.currentCatId);
            setCurrentQuestionIds(msg.currentQuestionIds);
            setMyAnswers(msg.guestAnswers);
            setOppAnswers(msg.hostAnswers);
            setChosenIdx(null);
            setSecondsLeft(QUESTION_SECONDS);
            setPartnerDisconnect(null);
            if (msg.phase === 'QUESTION') {
              let firstUnanswered = QUESTIONS_PER_ROUND;
              for (let i = 0; i < QUESTIONS_PER_ROUND; i += 1) {
                if (msg.guestAnswers[`${msg.roundIdx}-${i}`] === undefined) {
                  firstUnanswered = i;
                  break;
                }
              }
              if (firstUnanswered >= QUESTIONS_PER_ROUND) {
                setPhase('ROUND_WAIT');
              } else {
                setQIdx(firstUnanswered);
                setPhase('QUESTION');
              }
            } else {
              setPhase(msg.phase);
            }
          } else if (msg.type === 'PICK_CATEGORY') {
            applyPickedCategoryRef.current(msg.roundIdx, msg.categoryId, msg.questionIds);
            const cat = TRIVIA_CATEGORY_MAP[msg.categoryId];
            setOppToast((prev) => ({
              text: `🎯 ${partnerNameRef.current} wählte ${cat.emoji} ${cat.shortName}!`,
              seq: (prev?.seq ?? 0) + 1,
            }));
          } else if (msg.type === 'ANSWER') {
            setOppAnswers((prev) => ({
              ...prev,
              [`${msg.roundIdx}-${msg.qIdx}`]: msg.correct,
            }));
            setOppToast((prev) => ({
              text: `⚡ ${partnerNameRef.current} hat Frage ${msg.qIdx + 1} beantwortet!`,
              seq: (prev?.seq ?? 0) + 1,
            }));
          }
        },
        (reason) => {
          if (phaseRef.current !== 'SETUP') {
            setPartnerDisconnect({ reason });
          }
        },
      );
      transportRef.current = transport;
      setMySenderId(transport.senderId);
    }, 350);

    return () => {
      window.clearTimeout(timer);
      closeConnection();
      stopSpeech();
    };
  }, [roomCode, reconnectNonce, closeConnection]);

  useEffect(() => {
    transportRef.current?.triggerHello();
  }, [playerName, ageGroup]);

  const currentQuestion = useMemo(() => {
    const id = currentQuestionIds[qIdx];
    return id ? getQuestionById(id) : undefined;
  }, [currentQuestionIds, qIdx]);

  // Speak question when shown
  useEffect(() => {
    if (phase === 'QUESTION' && currentQuestion) {
      stopSpeech();
      speakGerman(currentQuestion.question, voiceRef.current);
    }
  }, [phase, currentQuestion]);

  const advanceAfterAnswer = useCallback(() => {
    if (qIdx + 1 < QUESTIONS_PER_ROUND) {
      setQIdx((prev) => prev + 1);
      setChosenIdx(null);
      setSecondsLeft(QUESTION_SECONDS);
    } else if (roundIdx + 1 >= TOTAL_ROUNDS) {
      setPhase('ROUND_WAIT');
    } else {
      setPhase('ROUND_WAIT');
    }
  }, [qIdx, roundIdx]);

  const submitAnswer = useCallback(
    (idx: number) => {
      if (phase !== 'QUESTION' || chosenIdx !== null || !currentQuestion) return;
      setChosenIdx(idx);
      const correct = idx === currentQuestion.correctIndex;
      const key = `${roundIdx}-${qIdx}`;
      setMyAnswers((prev) => ({ ...prev, [key]: correct }));
      if (correct) playSuccessFanfare(soundRef.current);
      else playGentleMiss(soundRef.current);

      transportRef.current?.send({
        type: 'ANSWER',
        senderId: transportRef.current.senderId,
        roundIdx,
        qIdx,
        correct,
        chosenIdx: idx,
      });
    },
    [phase, chosenIdx, currentQuestion, roundIdx, qIdx],
  );

  // Countdown timer for active question (paused while partner is disconnected)
  useEffect(() => {
    if (phase !== 'QUESTION' || chosenIdx !== null || !currentQuestion || partnerDisconnect !== null) return;
    if (secondsLeft <= 0) {
      playTimerEnd(soundRef.current);
      submitAnswer(-1);
      return;
    }
    const id = window.setTimeout(() => {
      if (secondsLeft <= 4 && secondsLeft > 1) {
        playTimerTick(soundRef.current);
      }
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearTimeout(id);
  }, [phase, chosenIdx, secondsLeft, currentQuestion, submitAnswer, partnerDisconnect]);

  // Check if opponent finished this round while we are waiting
  const oppFinishedCurrentRound = useMemo(() => {
    for (let i = 0; i < QUESTIONS_PER_ROUND; i += 1) {
      if (oppAnswers[`${roundIdx}-${i}`] === undefined) return false;
    }
    return true;
  }, [oppAnswers, roundIdx]);

  useEffect(() => {
    if (phase !== 'ROUND_WAIT') return;
    if (!oppFinishedCurrentRound) return;

    const timer = window.setTimeout(() => {
      if (roundIdx + 1 >= TOTAL_ROUNDS) {
        playVictoryFanfare(soundRef.current);
        setPhase('RESULT');
      } else {
        setRoundIdx((r) => r + 1);
        setCurrentCatId(null);
        setCurrentQuestionIds([]);
        setQIdx(0);
        setChosenIdx(null);
        setPhase('CATEGORY_PICK');
      }
    }, 700);
    return () => window.clearTimeout(timer);
  }, [phase, oppFinishedCurrentRound, roundIdx]);

  const offeredCategories = useMemo(
    () => getOfferedCategories(matchSeed, roundIdx, usedCategories),
    [matchSeed, roundIdx, usedCategories],
  );

  const scores = useMemo(() => computeQuizScores(myAnswers, oppAnswers), [myAnswers, oppAnswers]);

  const handleStartMatch = () => {
    const check = validateRoomCode(roomCode);
    if (!check.valid) {
      setStartError(check.error ?? 'Ungültiger Raumcode.');
      return;
    }
    if (!(syncStatus === 'connected' && partnerRoomCode === check.normalized)) {
      setStartError(
        `Raumcode ${check.normalized} ist noch nicht mit dem 2. Gerät verbunden. Bitte auf beiden Geräten denselben Code eingeben!`,
      );
      return;
    }
    setStartError(null);
    const seed = `${check.normalized}-${Date.now().toString(36)}`;
    beginMatch(seed, ageGroup);
    transportRef.current?.send({
      type: 'START_MATCH',
      senderId: transportRef.current.senderId,
      seed,
      ageGroup,
    });
  };

  const handlePickCategory = (catId: TriviaCategoryId) => {
    if (!myTurnToPick) return;
    const qs = pickQuestionsForCategory(catId, ageGroup, usedQuestionIds, matchSeed);
    const qIds = qs.map((q) => q.id);
    applyPickedCategory(roundIdx, catId, qIds);
    transportRef.current?.send({
      type: 'PICK_CATEGORY',
      senderId: transportRef.current.senderId,
      roundIdx,
      categoryId: catId,
      questionIds: qIds,
    });
  };

  const codeCheck = validateRoomCode(roomCode);
  const normCode = codeCheck.normalized;
  const isCodeMatch = codeCheck.valid && syncStatus === 'connected' && partnerRoomCode === normCode;

  const renderDotGrid = (answers: Record<string, boolean>) => (
    <div className="ea-qd-dots" aria-label="Punkteübersicht">
      {Array.from({ length: TOTAL_ROUNDS }, (_, r) => (
        <div key={r} className={`ea-qd-dot-row${r === roundIdx && phase !== 'RESULT' ? ' is-cur' : ''}`}>
          {Array.from({ length: QUESTIONS_PER_ROUND }, (_, q) => {
            const val = answers[`${r}-${q}`];
            const cls = val === true ? 'is-ok' : val === false ? 'is-bad' : 'is-wait';
            return <span key={q} className={`ea-qd-dot ${cls}`} />;
          })}
        </div>
      ))}
    </div>
  );

  return (
    <div className="ea-app ea-p2p-app">
      <header className="ea-header">
        <div className="ea-header-brand">
          <button
            type="button"
            className="ea-header-btn ea-header-home"
            onClick={() => {
              stopSpeech();
              closeConnection();
              onBackToLauncher();
            }}
          >
            ← Spielewelt
          </button>
          <span className="ea-header-title">🧠 Quizduell</span>
        </div>
        <div className="ea-header-actions">
          <button
            type="button"
            className="ea-header-btn"
            onClick={() => setSoundEnabled((s) => !s)}
          >
            {soundEnabled ? '🔊 Ton' : '🔇 Ton'}
          </button>
          <button
            type="button"
            className="ea-header-btn"
            onClick={() => {
              if (voiceEnabled) stopSpeech();
              setVoiceEnabled((v) => !v);
            }}
          >
            {voiceEnabled ? '🗣️ Vorlesen' : '🤐 Stumm'}
          </button>
          {onToggleDarkMode && (
            <button
              type="button"
              className="ea-header-btn ea-theme-toggle"
              aria-pressed={darkMode}
              onClick={onToggleDarkMode}
            >
              {darkMode ? '☀️ Hell' : '🌙 Dunkel'}
            </button>
          )}
        </div>
      </header>

      <main className="ea-main ea-p2p-main">
        {phase === 'SETUP' && (
          <div className="ea-setup-wrapper">
            <div className="ea-setup-card">
              <div className="ea-setup-hero">
                <span style={{ fontSize: '3rem' }} aria-hidden="true">🧠⚡</span>
                <div>
                  <h1 className="ea-setup-hero-title">Quizduell (2 Spieler)</h1>
                  <p className="ea-setup-hero-sub">
                    {TOTAL_ROUNDS} Runden × {QUESTIONS_PER_ROUND} Fragen im direkten Duell –
                    abwechselnd Kategorie wählen und gleichzeitig antworten!
                  </p>
                </div>
              </div>

              <section className="ea-setup-section" aria-label="Schwierigkeit">
                <h2 className="ea-setup-label">Altersstufe</h2>
                <div className="ea-qd-ages">
                  {QUIZ_AGE_OPTIONS.map((age) => (
                    <button
                      key={age}
                      type="button"
                      className={`ea-pill-btn${ageGroup === age ? ' is-selected' : ''}`}
                      onClick={() => setAgeGroup(age)}
                    >
                      {TRIVIA_AGE_LABELS[age].short}
                    </button>
                  ))}
                </div>
              </section>

              <section className="ea-setup-section" aria-label="Raumcode und Name">
                <h2 className="ea-setup-label">Raumcode &amp; dein Name</h2>
                <div className="ea-wie-setup-row">
                  <div className="ea-wie-field">
                    <label htmlFor="qd-room-code">Raumcode (auf beiden Geräten gleich)</label>
                    <div className="ea-wie-code-input-wrap">
                      <input
                        id="qd-room-code"
                        type="text"
                        className="ea-player-input ea-wie-code-input"
                        value={roomCode}
                        maxLength={8}
                        onChange={(e) => {
                          setStartError(null);
                          setPartnerRoomCode(null);
                          setRoomCode(e.target.value.toUpperCase().slice(0, 8));
                        }}
                        placeholder="z.B. QUIZ42"
                      />
                      <button
                        type="button"
                        className="ea-pill-btn"
                        onClick={() => {
                          setStartError(null);
                          setPartnerRoomCode(null);
                          setRoomCode(generateRoomCode());
                        }}
                      >
                        🎲 Neu
                      </button>
                    </div>
                  </div>
                  <div className="ea-wie-field">
                    <label htmlFor="qd-player-name">Dein Name</label>
                    <input
                      id="qd-player-name"
                      type="text"
                      className="ea-player-input"
                      value={playerName}
                      maxLength={18}
                      onChange={(e) => setPlayerName(e.target.value)}
                    />
                  </div>
                </div>

                <div
                  className={`ea-wie-lobby-status is-${!codeCheck.valid ? 'error' : isCodeMatch ? 'connected' : syncStatus}`}
                  role="status"
                >
                  {!codeCheck.valid ? (
                    <span>⚠️ {codeCheck.error}</span>
                  ) : isCodeMatch ? (
                    <span>
                      🟢 <strong>Verbunden!</strong> Raumcode <strong>{normCode}</strong> passt –{' '}
                      <strong>{partnerName}</strong> ist im Raum!
                    </span>
                  ) : syncStatus === 'waiting' ? (
                    <span>
                      🟡 Raum <strong>{normCode}</strong> ist offen – warte auf das 2. Gerät…
                    </span>
                  ) : syncStatus === 'error' ? (
                    <span>
                      🔴 Verbindungsfehler.{' '}
                      <button
                        type="button"
                        className="ea-pill-btn"
                        onClick={() => setReconnectNonce((n) => n + 1)}
                      >
                        Neu verbinden
                      </button>
                    </span>
                  ) : (
                    <span>🟡 Verbinde mit Raum <strong>{normCode}</strong>…</span>
                  )}
                </div>
                {startError && <p className="ea-setup-warning" role="alert">{startError}</p>}
              </section>

              <div className="ea-setup-submit">
                <button
                  type="button"
                  className="ea-btn ea-btn-primary"
                  onClick={handleStartMatch}
                >
                  {isCodeMatch ? `Quizduell mit ${partnerName} starten!` : 'Raumcode prüfen & starten'}
                </button>
              </div>
            </div>
          </div>
        )}

        {phase !== 'SETUP' && (
          <div className="ea-qd-layout">
            {/* Live Quizduell scoreboard */}
            <div className="ea-qd-scoreboard">
              <div className="ea-qd-player">
                <div className="ea-qd-pname">{playerName.trim() || 'Du'}</div>
                <div className="ea-qd-pscore">{scores.myScore}</div>
                {renderDotGrid(myAnswers)}
              </div>
              <div className="ea-qd-mid">
                <span>Runde {Math.min(roundIdx + 1, TOTAL_ROUNDS)}/{TOTAL_ROUNDS}</span>
                {phase === 'QUESTION' && (
                  <strong className={`ea-qd-timer${secondsLeft <= 5 ? ' is-urgent' : ''}`}>
                    ⏱ {secondsLeft}s
                  </strong>
                )}
              </div>
              <div className="ea-qd-player">
                <div className="ea-qd-pname">{partnerName}</div>
                <div className="ea-qd-pscore">{scores.oppScore}</div>
                {renderDotGrid(oppAnswers)}
              </div>
            </div>

            {oppToast && (
              <div className="ea-opp-toast" key={`qd-toast-${oppToast.seq}`} role="status">
                {oppToast.text}
              </div>
            )}

            {phase === 'CATEGORY_PICK' && (
              <div className="ea-setup-card ea-qd-card">
                <h2 className="ea-qd-heading">
                  {myTurnToPick
                    ? 'Du wählst die Kategorie für diese Runde!'
                    : `⏳ ${partnerName} wählt die Kategorie…`}
                </h2>
                {myTurnToPick && (
                  <div className="ea-qd-cat-grid">
                    {offeredCategories.map((catId) => {
                      const cat = TRIVIA_CATEGORY_MAP[catId];
                      return (
                        <button
                          key={catId}
                          type="button"
                          className="ea-trivia-cat-btn ea-qd-cat-btn"
                          style={{
                            borderColor: cat.color,
                            background: cat.lightColor,
                            color: cat.darkColor,
                          }}
                          onClick={() => handlePickCategory(catId)}
                        >
                          <span className="ea-trivia-cat-emoji">{cat.emoji}</span>
                          <span>{cat.name}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {phase === 'QUESTION' && currentQuestion && (
              <div className="ea-setup-card ea-qd-card">
                <div className="ea-trivia-q-top">
                  {currentCatId && (
                    <span
                      className="ea-trivia-q-cat"
                      style={{
                        background: TRIVIA_CATEGORY_MAP[currentCatId].lightColor,
                        borderColor: TRIVIA_CATEGORY_MAP[currentCatId].color,
                        color: TRIVIA_CATEGORY_MAP[currentCatId].darkColor,
                      }}
                    >
                      {TRIVIA_CATEGORY_MAP[currentCatId].emoji}{' '}
                      {TRIVIA_CATEGORY_MAP[currentCatId].shortName}
                    </span>
                  )}
                  <span className="ea-trivia-q-age">
                    Frage {qIdx + 1} / {QUESTIONS_PER_ROUND}
                  </span>
                </div>

                <h2 className="ea-trivia-q-text">{currentQuestion.question}</h2>

                <div className="ea-trivia-options">
                  {currentQuestion.options.map((opt, idx) => {
                    let cls = 'ea-trivia-opt';
                    if (chosenIdx !== null) {
                      if (idx === currentQuestion.correctIndex) cls += ' is-correct';
                      else if (idx === chosenIdx) cls += ' is-wrong';
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        className={cls}
                        disabled={chosenIdx !== null}
                        onClick={() => submitAnswer(idx)}
                      >
                        <span className="ea-trivia-opt-key">{String.fromCharCode(65 + idx)}</span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {chosenIdx !== null && (
                  <div className="ea-qd-after-answer">
                    <p className="ea-qd-fact">
                      {chosenIdx === currentQuestion.correctIndex
                        ? '✅ Richtig! '
                        : chosenIdx === -1
                          ? '⏱ Zeit abgelaufen! '
                          : '❌ Leider falsch! '}
                      {currentQuestion.funFact}
                    </p>
                    <button
                      type="button"
                      className="ea-btn ea-btn-primary"
                      onClick={advanceAfterAnswer}
                    >
                      {qIdx + 1 < QUESTIONS_PER_ROUND ? 'Nächste Frage →' : 'Runde abschließen'}
                    </button>
                  </div>
                )}
              </div>
            )}

            {phase === 'ROUND_WAIT' && (
              <div className="ea-setup-card ea-qd-card ea-p2p-result">
                <span style={{ fontSize: '3rem' }} aria-hidden="true">⏳</span>
                <h2 className="ea-qd-heading">
                  {oppFinishedCurrentRound
                    ? 'Weiter geht’s!'
                    : `Warte auf ${partnerName}…`}
                </h2>
                <p>
                  Du hast alle {QUESTIONS_PER_ROUND} Fragen dieser Runde beantwortet. Sobald{' '}
                  {partnerName} fertig ist, geht es automatisch weiter!
                </p>
              </div>
            )}

            {phase === 'RESULT' && (
              <div className="ea-setup-card ea-qd-card ea-p2p-result">
                <span style={{ fontSize: '4rem' }} aria-hidden="true">
                  {scores.winner === 'me' ? '🏆' : scores.winner === 'opp' ? '🎯' : '🤝'}
                </span>
                <h1 className="ea-victory-title">
                  {scores.winner === 'me'
                    ? `${playerName.trim() || 'Du'} gewinnt!`
                    : scores.winner === 'opp'
                      ? `${partnerName} gewinnt!`
                      : 'Unentschieden!'}
                </h1>
                <p className="ea-victory-subtitle">
                  Endstand: <strong>{scores.myScore}</strong> : <strong>{scores.oppScore}</strong>
                </p>
                <div className="ea-victory-actions">
                  <button
                    type="button"
                    className="ea-btn ea-btn-primary"
                    onClick={() => {
                      const seed = `${normCode}-${Date.now().toString(36)}`;
                      beginMatch(seed, ageGroup);
                      transportRef.current?.send({
                        type: 'REMATCH',
                        senderId: transportRef.current.senderId,
                        seed,
                        ageGroup,
                      });
                    }}
                  >
                    Revanche!
                  </button>
                  <button
                    type="button"
                    className="ea-btn ea-btn-mint"
                    onClick={() => setPhase('SETUP')}
                  >
                    Zur Lobby
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
      {partnerDisconnect && phase !== 'SETUP' && (
        <PartnerDisconnectOverlay
          partnerName={partnerName}
          roomCode={normCode}
          reason={partnerDisconnect.reason}
          onBackToLobby={() => {
            setPartnerDisconnect(null);
            setPhase('SETUP');
          }}
          onExitGame={() => {
            stopSpeech();
            closeConnection();
            onBackToLauncher();
          }}
        />
      )}
    </div>
  );
}
