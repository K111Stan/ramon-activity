import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { ActionPhase } from './components/ActionPhase';
import { CardRevealModal } from './components/CardRevealModal';
import { EyesClosedOverlay } from './components/EyesClosedOverlay';
import { GameBoard } from './components/GameBoard';
import { GameLauncher, type SelectedGame } from './components/GameLauncher';
import { HeaderBar } from './components/HeaderBar';
import { RoundResultOverlay } from './components/RoundResultOverlay';
import { SetupScreen } from './components/SetupScreen';
import { TriviaGameApp } from './components/trivia/TriviaGameApp';
import { BattleshipApp } from './components/battleship/BattleshipApp';
import { CheckersApp } from './components/checkers/CheckersApp';
import { DealOrNoDealApp } from './components/deal/DealOrNoDealApp';
import { GefragtGejagtApp } from './components/gefragt/GefragtGejagtApp';
import { MillApp } from './components/mill/MillApp';
import { MillionaireApp } from './components/millionaire/MillionaireApp';
import { QuizDuellApp } from './components/quizduell/QuizDuellApp';
import { SchlagDenStarApp } from './components/sds/SchlagDenStarApp';
import { WerIstEsApp } from './components/weristes/WerIstEsApp';
import { WordBlitzApp } from './components/wordblitz/WordBlitzApp';
import { VictoryScreen } from './components/VictoryScreen';
import { TILE_COLOR_META } from './data/cards';
import {
  createInitialState,
  gameReducer,
  getActivePlayer,
  getEffectiveTimerSeconds,
  getOtherPlayers,
  isAdultPlayer,
} from './engine/gameReducer';
import type { ActivityType, GameSettings, Player } from './types/game';
import {
  playCardFlip,
  playElephantStep,
  playEyesClosedChime,
  playFigureBoop,
  playGentleMiss,
  playSuccessFanfare,
  playTimerEnd,
  playTimerTick,
  playVictoryFanfare,
  speakGerman,
  stopSpeech,
} from './utils/audio';
import { buildEyesClosedSpeech, buildRoundResultSpeech } from './utils/resultSpeech';
import { BOARD_THEME_MAP } from './data/boards';

export function App() {
  const [selectedGame, setSelectedGame] = useState<SelectedGame>('launcher');
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('fantasie-dark-mode') === 'true';
    } catch {
      return false;
    }
  });
  const [state, dispatch] = useReducer(gameReducer, undefined, createInitialState);
  const prevPhaseRef = useRef(state.phase);
  const prevVictoryRef = useRef(false);
  const lastSpokenResultKeyRef = useRef<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
    try {
      window.localStorage.setItem('fantasie-dark-mode', String(darkMode));
    } catch {
      // Ignore storage errors
    }
  }, [darkMode]);

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => !prev);
  }, []);

  const activePlayer = getActivePlayer(state);
  const otherPlayers = getOtherPlayers(state);
  const activeIsAdult = isAdultPlayer(activePlayer);
  const effectiveTimerSeconds = getEffectiveTimerSeconds(activePlayer, state.settings);
  const boardTheme = state.settings.boardTheme ?? 'meadow';

  const speakEyesClosed = useCallback(() => {
    const message = buildEyesClosedSpeech(
      activePlayer.name,
      otherPlayers.map((player) => player.name),
    );
    speakGerman(message, state.settings.voiceEnabled);
  }, [activePlayer.name, otherPlayers, state.settings.voiceEnabled]);

  const speakTurn = useCallback(() => {
    speakGerman(
      `${activePlayer.name} ist dran! Zieh eine Karte.`,
      state.settings.voiceEnabled,
    );
  }, [activePlayer.name, state.settings.voiceEnabled]);

  const speakCurrentWord = useCallback(() => {
    if (!state.currentCard) return;
    speakGerman(state.currentCard.word.toLocaleLowerCase('de-DE'), state.settings.voiceEnabled);
  }, [state.currentCard, state.settings.voiceEnabled]);

  const speakRoundResult = useCallback(() => {
    if (!state.roundResult) return;
    const message = buildRoundResultSpeech(state.roundResult, state.tokens, state.board.length, boardTheme);
    speakGerman(message, state.settings.voiceEnabled);
  }, [boardTheme, state.board.length, state.roundResult, state.settings.voiceEnabled, state.tokens]);

  // Trigger audio cues and German voice announcements cleanly on phase changes
  useEffect(() => {
    const previousPhase = prevPhaseRef.current;
    prevPhaseRef.current = state.phase;

    if (previousPhase === state.phase) return;

    stopSpeech();

    if (state.phase === 'EYES_CLOSED') {
      playEyesClosedChime(state.settings.soundEnabled);
      speakEyesClosed();
    } else if (state.phase === 'CARD_REVEAL') {
      playCardFlip(state.settings.soundEnabled);
      if (state.currentCard) {
        const colorName = TILE_COLOR_META[state.currentCard.color].label;
        const message = activeIsAdult
          ? `Nur für ${activePlayer.name}. Erwachsenen-Runde: Du hast ${effectiveTimerSeconds} Sekunden Zeit! Das Bild für ein ${colorName} Feld ist bereit.`
          : `Nur für ${activePlayer.name}. Das Bild für ein ${colorName} Feld ist bereit.`;
        speakGerman(message, state.settings.voiceEnabled);
      }
    } else if (state.phase === 'ACTION_PHASE') {
      const activityHint =
        state.currentActivity === 'draw'
          ? 'Zeichnen'
          : state.currentActivity === 'mime'
            ? 'Pantomime'
            : 'Erklären';
      const message = activeIsAdult
        ? `Augen auf! Jetzt wird geraten! ${activityHint}! Achtung ${activePlayer.name}, deine ${effectiveTimerSeconds} Sekunden laufen!`
        : `Augen auf! Jetzt wird geraten! ${activityHint}!`;
      speakGerman(message, state.settings.voiceEnabled);
    } else if (state.phase === 'VICTORY') {
      if (!prevVictoryRef.current) {
        prevVictoryRef.current = true;
        playVictoryFanfare(state.settings.soundEnabled);
        speakGerman(`Juhu! Geschafft! Ihr seid ${BOARD_THEME_MAP[boardTheme].goalAt}!`, state.settings.voiceEnabled);
      }
    } else if (state.phase === 'BOARD' || state.phase === 'SETUP') {
      prevVictoryRef.current = false;
    }
  }, [
    activeIsAdult,
    boardTheme,
    activePlayer.name,
    effectiveTimerSeconds,
    speakEyesClosed,
    state.currentActivity,
    state.currentCard,
    state.phase,
    state.settings.soundEnabled,
    state.settings.voiceEnabled,
  ]);

  // Automatically read the revealed round result (and who moves how many steps) aloud.
  // Triggered synchronously without setTimeout to preserve tablet/Safari TTS reliability.
  useEffect(() => {
    if (state.phase !== 'ROUND_RESULT') {
      lastSpokenResultKeyRef.current = null;
      return;
    }

    if (state.pendingGuesserSelection) {
      const key = `guesser:${state.roundsPlayed}:${state.currentCard?.id ?? ''}`;
      if (lastSpokenResultKeyRef.current === key) return;
      lastSpokenResultKeyRef.current = key;
      stopSpeech();
      speakGerman('Super! Erraten! Wer hat es erraten?', state.settings.voiceEnabled);
      return;
    }

    if (state.roundResult) {
      const key = `result:${state.roundsPlayed}:${state.roundResult.card.id}:${state.roundResult.guesserPlayerId ?? ''}:${state.roundResult.guessed}`;
      if (lastSpokenResultKeyRef.current === key) return;
      lastSpokenResultKeyRef.current = key;
      stopSpeech();
      const message = buildRoundResultSpeech(state.roundResult, state.tokens, state.board.length, boardTheme);
      speakGerman(message, state.settings.voiceEnabled);
    }
  }, [
    boardTheme,
    state.board.length,
    state.currentCard?.id,
    state.pendingGuesserSelection,
    state.phase,
    state.roundResult,
    state.roundsPlayed,
    state.settings.voiceEnabled,
    state.tokens,
  ]);

  const handleStartGame = useCallback((settings: GameSettings, players: Player[]) => {
    dispatch({ type: 'START_GAME', settings, players });
    playCardFlip(settings.soundEnabled);
  }, []);

  const handleDrawCard = useCallback(() => {
    playCardFlip(state.settings.soundEnabled);
    dispatch({ type: 'DRAW_CARD' });
  }, [state.settings.soundEnabled]);

  const handleConfirmEyesClosed = useCallback(() => {
    dispatch({ type: 'CONFIRM_EYES_CLOSED' });
  }, []);

  const handleSkipCard = useCallback(() => {
    playCardFlip(state.settings.soundEnabled);
    dispatch({ type: 'SKIP_CARD' });
  }, [state.settings.soundEnabled]);

  const handleSelectActivity = useCallback(
    (activity: ActivityType) => {
      playCardFlip(state.settings.soundEnabled);
      dispatch({ type: 'SELECT_ACTIVITY', activity });
    },
    [state.settings.soundEnabled],
  );

  const handleResolveRound = useCallback(
    (guessed: boolean) => {
      if (guessed) {
        playSuccessFanfare(state.settings.soundEnabled);
      } else {
        playGentleMiss(state.settings.soundEnabled);
      }
      dispatch({ type: 'RESOLVE_ROUND', guessed });
    },
    [state.settings.soundEnabled],
  );

  const handleConfirmGuesser = useCallback(
    (guesserPlayerId?: string) => {
      playElephantStep(state.settings.soundEnabled);
      dispatch({ type: 'CONFIRM_GUESSER', guesserPlayerId });
    },
    [state.settings.soundEnabled],
  );

  const handleContinueAfterResult = useCallback(() => {
    stopSpeech();
    dispatch({ type: 'CONTINUE_AFTER_RESULT' });
  }, []);

  const handleTimerEnd = useCallback(() => {
    playTimerEnd(state.settings.soundEnabled);
    speakGerman(
      activeIsAdult
        ? 'Stopp! Die Zeit ist abgelaufen!'
        : 'Die Zeit ist um, ihr dürft aber noch zu Ende raten!',
      state.settings.voiceEnabled,
    );
  }, [activeIsAdult, state.settings.soundEnabled, state.settings.voiceEnabled]);

  const handleTimerTick = useCallback(() => {
    playTimerTick(state.settings.soundEnabled);
  }, [state.settings.soundEnabled]);

  const handleToggleSound = useCallback(() => {
    dispatch({ type: 'TOGGLE_SOUND' });
  }, []);

  const handleToggleVoice = useCallback(() => {
    if (state.settings.voiceEnabled) {
      stopSpeech();
    }
    dispatch({ type: 'TOGGLE_VOICE' });
  }, [state.settings.voiceEnabled]);

  const handleOpenMenu = useCallback(() => {
    stopSpeech();
    dispatch({ type: 'BACK_TO_SETUP' });
  }, []);

  const handlePlayAgain = useCallback(() => {
    stopSpeech();
    playCardFlip(state.settings.soundEnabled);
    dispatch({ type: 'PLAY_AGAIN' });
  }, [state.settings.soundEnabled]);

  const winnerTokens = state.tokens.filter((token) =>
    state.winnerTokenIds.includes(token.id),
  );

  if (selectedGame === 'launcher') {
    return (
      <GameLauncher
        onSelectGame={(g) => setSelectedGame(g)}
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
      />
    );
  }

  if (selectedGame === 'trivia') {
    return (
      <TriviaGameApp
        onBackToLauncher={() => setSelectedGame('launcher')}
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
      />
    );
  }

  if (selectedGame === 'weristes') {
    return (
      <WerIstEsApp
        onBackToLauncher={() => setSelectedGame('launcher')}
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
      />
    );
  }

  if (selectedGame === 'battleship') {
    return (
      <BattleshipApp
        onBackToLauncher={() => setSelectedGame('launcher')}
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
      />
    );
  }

  if (selectedGame === 'wordblitz') {
    return (
      <WordBlitzApp
        onBackToLauncher={() => setSelectedGame('launcher')}
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
      />
    );
  }

  if (selectedGame === 'checkers') {
    return (
      <CheckersApp
        onBackToLauncher={() => setSelectedGame('launcher')}
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
      />
    );
  }

  if (selectedGame === 'mill') {
    return (
      <MillApp
        onBackToLauncher={() => setSelectedGame('launcher')}
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
      />
    );
  }

  if (selectedGame === 'quizduell') {
    return (
      <QuizDuellApp
        onBackToLauncher={() => setSelectedGame('launcher')}
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
      />
    );
  }

  if (selectedGame === 'millionaire') {
    return (
      <MillionaireApp
        onBackToLauncher={() => setSelectedGame('launcher')}
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
      />
    );
  }

  if (selectedGame === 'gefragt') {
    return (
      <GefragtGejagtApp
        onBackToLauncher={() => setSelectedGame('launcher')}
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
      />
    );
  }

  if (selectedGame === 'deal') {
    return (
      <DealOrNoDealApp
        onBackToLauncher={() => setSelectedGame('launcher')}
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
      />
    );
  }

  if (selectedGame === 'schlagdenstar') {
    return (
      <SchlagDenStarApp
        onBackToLauncher={() => setSelectedGame('launcher')}
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
      />
    );
  }

  return (
    <div className="ea-app">
      <HeaderBar
        phase={state.phase}
        mode={state.settings.mode}
        soundEnabled={state.settings.soundEnabled}
        voiceEnabled={state.settings.voiceEnabled}
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
        onToggleSound={handleToggleSound}
        onToggleVoice={handleToggleVoice}
        onOpenMenu={handleOpenMenu}
        onBackToLauncher={() => {
          stopSpeech();
          setSelectedGame('launcher');
        }}
      />

      <main className="ea-main">
        {state.phase === 'SETUP' && (
          <SetupScreen
            initialSettings={state.settings}
            initialPlayers={state.players}
            onStartGame={handleStartGame}
          />
        )}

        {state.phase !== 'SETUP' && state.phase !== 'VICTORY' && (
          <GameBoard
            boardTheme={boardTheme}
            board={state.board}
            tokens={state.tokens}
            players={state.players}
            activePlayer={activePlayer}
            mode={state.settings.mode}
            drawPileCount={state.drawPile.length}
            isBoardVisible={state.phase === 'BOARD'}
            onDrawCard={handleDrawCard}
            onSpeakTurn={speakTurn}
            onHopStep={(stepIndex) => playElephantStep(state.settings.soundEnabled, stepIndex)}
            onTapFigure={(token) => playFigureBoop(state.settings.soundEnabled, token.figure)}
          />
        )}

        {state.phase === 'EYES_CLOSED' && state.currentCard && (
          <EyesClosedOverlay
            activePlayer={activePlayer}
            otherPlayers={otherPlayers}
            cardColor={state.currentCard.color}
            adultTimerSeconds={activeIsAdult ? effectiveTimerSeconds : undefined}
            onConfirmEyesClosed={handleConfirmEyesClosed}
            onReplayVoice={speakEyesClosed}
          />
        )}

        {state.phase === 'CARD_REVEAL' && state.currentCard && (
          <CardRevealModal
            card={state.currentCard}
            activePlayer={activePlayer}
            isAdult={activeIsAdult}
            effectiveTimerSeconds={effectiveTimerSeconds}
            onSelectActivity={handleSelectActivity}
            onSkipCard={handleSkipCard}
            onSpeakWord={speakCurrentWord}
          />
        )}

        {state.phase === 'ACTION_PHASE' && state.currentCard && state.currentActivity && (
          <ActionPhase
            card={state.currentCard}
            activity={state.currentActivity}
            activePlayer={activePlayer}
            timerSeconds={effectiveTimerSeconds}
            isAdult={activeIsAdult}
            onResolveRound={handleResolveRound}
            onSpeakWord={speakCurrentWord}
            onTimerEnd={handleTimerEnd}
            onTimerTick={handleTimerTick}
          />
        )}

        {state.phase === 'ROUND_RESULT' && (
          <RoundResultOverlay
            boardTheme={boardTheme}
            pendingGuesserSelection={state.pendingGuesserSelection}
            card={state.currentCard}
            activePlayer={activePlayer}
            otherPlayers={otherPlayers}
            roundResult={state.roundResult}
            tokens={state.tokens}
            mode={state.settings.mode}
            onConfirmGuesser={handleConfirmGuesser}
            onContinue={handleContinueAfterResult}
            onSpeakWord={speakRoundResult}
          />
        )}

        {state.phase === 'VICTORY' && (
          <VictoryScreen
            boardTheme={boardTheme}
            mode={state.settings.mode}
            winnerTokens={winnerTokens}
            players={state.players}
            roundsPlayed={state.roundsPlayed}
            cardsGuessed={state.cardsGuessed}
            onPlayAgain={handlePlayAgain}
            onBackToSetup={handleOpenMenu}
          />
        )}
      </main>
    </div>
  );
}

export default App;
