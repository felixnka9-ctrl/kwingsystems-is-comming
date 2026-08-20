"use client";

import { useEffect, useState } from "react";

type Block = { left: number; width: number; tone: number };
const initialBlock: Block = { left: 100, width: 42, tone: 0 };
const towerColors = ["#d7fa75", "#ff765e", "#8fc9bd", "#f4f0e8"];
type Mark = "X" | "O";
type Square = Mark | null;
const winningLines = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];

function getWinner(squares: Square[]) {
  for (const [a, b, c] of winningLines) {
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) return squares[a];
  }
  return null;
}

function getBestMove(squares: Square[]) {
  let bestScore = -Infinity;
  let bestMove = -1;

  squares.forEach((square, index) => {
    if (square) return;
    const nextSquares = [...squares];
    nextSquares[index] = "O";
    const score = minimax(nextSquares, false, 0);
    if (score > bestScore) {
      bestScore = score;
      bestMove = index;
    }
  });

  return bestMove;
}

function minimax(squares: Square[], isMaximizing: boolean, depth: number): number {
  const winner = getWinner(squares);
  if (winner === "O") return 10 - depth;
  if (winner === "X") return depth - 10;
  if (squares.every(Boolean)) return 0;

  const scores = squares.flatMap((square, index) => {
    if (square) return [];
    const nextSquares = [...squares];
    nextSquares[index] = isMaximizing ? "O" : "X";
    return minimax(nextSquares, !isMaximizing, depth + 1);
  });

  return isMaximizing ? Math.max(...scores) : Math.min(...scores);
}

export default function Home() {
  const [tower, setTower] = useState<Block[]>([]);
  const [moving, setMoving] = useState(initialBlock);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isOver, setIsOver] = useState(false);
  const [best, setBest] = useState(0);
  const [squares, setSquares] = useState<Square[]>(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(true);

  useEffect(() => {
    if (!isPlaying || isOver) return;
    const speed = Math.min(2.2 + tower.length * 0.35, 6.5);
    const timer = window.setInterval(() => {
      setMoving((block) => {
        const nextLeft = block.left - speed;
        return { ...block, left: nextLeft <= -block.width ? 100 : nextLeft };
      });
    }, 45);
    return () => window.clearInterval(timer);
  }, [isOver, isPlaying, tower.length]);

  function startGame() {
    setTower([]);
    setMoving(initialBlock);
    setIsOver(false);
    setIsPlaying(true);
  }

  function dropBlock() {
    if (!isPlaying || isOver) return;
    const base = tower[tower.length - 1] ?? { left: 0, width: 100, tone: 0 };
    const overlapStart = Math.max(moving.left, base.left);
    const overlapEnd = Math.min(moving.left + moving.width, base.left + base.width);
    const overlap = overlapEnd - overlapStart;
    if (overlap <= 2) {
      setIsOver(true);
      setBest((score) => Math.max(score, tower.length));
      return;
    }
    const nextTower = [...tower, { left: overlapStart, width: overlap, tone: tower.length % towerColors.length }];
    setTower(nextTower);
    setBest((score) => Math.max(score, nextTower.length));
    if (nextTower.length >= 8) {
      setIsOver(true);
      setBest((score) => Math.max(score, nextTower.length));
      return;
    }
    setMoving({ left: 100 - overlap, width: overlap, tone: nextTower.length % towerColors.length });
  }

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.code === "Space") { event.preventDefault(); dropBlock(); }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  });

  const winner = getWinner(squares);
  const isDraw = !winner && squares.every(Boolean);

  useEffect(() => {
    if (isXNext || winner || isDraw) return;
    const timeout = window.setTimeout(() => {
      const bestMove = getBestMove(squares);
      if (bestMove < 0) return;
      const nextSquares = [...squares];
      nextSquares[bestMove] = "O";
      setSquares(nextSquares);
      setIsXNext(true);
    }, 350);
    return () => window.clearTimeout(timeout);
  }, [isDraw, isXNext, squares, winner]);

  function playSquare(index: number) {
    if (squares[index] || winner || isDraw || !isXNext) return;
    const nextSquares = [...squares];
    nextSquares[index] = "X";
    setSquares(nextSquares);
    setIsXNext(false);
  }

  function resetTicTacToe() {
    setSquares(Array(9).fill(null));
    setIsXNext(true);
  }

  return (
    <main className="site-shell">
      <div className="grain" aria-hidden="true" />
      <nav className="topbar" aria-label="Main navigation">
        <a className="wordmark" href="/" aria-label="Kwingsystems home">
          <span className="wordmark-mark">K</span>
          <span>kwingsystems</span>
        </a>
        <span className="status-pill"><span className="status-dot" /> Building quietly</span>
      </nav>

      <section className="hero" aria-labelledby="page-title">
        <div className="hero-copy">
          <p className="eyebrow">Kwingsystems / Kenya</p>
          <h1 id="page-title">Kwingsystems<br /><em>coming soon.</em></h1>
          <p className="intro">Kwingsystems is a construction company in Kenya, and our new website is coming soon.</p>
        </div>

        <div className="games-grid">
        <aside className="game-panel" aria-labelledby="game-title">
          <div className="game-header">
            <div>
              <p className="panel-kicker">Tower builder / 001</p>
              <h2 id="game-title">Stack study</h2>
            </div>
            <span className="round-label">Best {best} floors</span>
          </div>
          <div className="game-status" aria-live="polite"><span className={`turn-mark ${isOver ? "is-winner" : ""}`}>{tower.length}</span>{isOver ? tower.length >= 8 ? `Top reached — score ${tower.length}` : "Structure lost its balance" : isPlaying ? "Moving right to left" : "Ready when you are"}</div>
          <button className="tower-stage" type="button" onClick={dropBlock} aria-label="Drop moving floor">
            <div className="height-lines" aria-hidden="true"><span /><span /><span /></div>
            <div className="tower-stack">{tower.map((block, index) => <div className="tower-block" key={`${index}-${block.left}`} style={{ left: `${block.left}%`, width: `${block.width}%`, bottom: `${index * 25}px`, backgroundColor: towerColors[block.tone] }} />)}
              {isPlaying && !isOver && <div className="tower-block moving-block" style={{ left: `${moving.left}%`, width: `${moving.width}%`, backgroundColor: towerColors[moving.tone] }} />}</div>
            {!isPlaying && <span className="stage-prompt">Press start to build</span>}
            {isOver && <span className="stage-prompt">Tap restart and try again</span>}
          </button>
          <div className="game-actions">
            <button className="drop-button" type="button" onClick={isPlaying && !isOver ? dropBlock : startGame}>{isPlaying && !isOver ? "Drop floor" : isOver ? "Restart build" : "Start building"}<span aria-hidden="true">{isPlaying && !isOver ? "↓" : "↗"}</span></button>
            <span className="key-hint">or press <strong>space</strong></span>
          </div>
        </aside>
        <aside className="game-panel tic-panel" aria-labelledby="tic-title">
          <div className="game-header"><div><p className="panel-kicker">While we build</p><h2 id="tic-title">Tic-tac-toe</h2></div><span className="round-label">You: X / AI: O</span></div>
          <div className="game-status" aria-live="polite"><span className={`turn-mark ${winner ? "is-winner" : ""}`}>{winner || (isDraw ? "=" : isXNext ? "X" : "O")}</span>{winner ? `${winner} takes the round` : isDraw ? "A well-played draw" : isXNext ? "Your move" : "AI is thinking"}</div>
          <div className="board" role="grid" aria-label="Tic-tac-toe board">{squares.map((square, index) => <button className={`square ${square ? `square-${square.toLowerCase()}` : ""}`} key={index} type="button" role="gridcell" aria-label={square ? `Square ${index + 1}: ${square}` : `Square ${index + 1}, empty`} onClick={() => playSquare(index)} disabled={Boolean(square) || Boolean(winner) || isDraw}>{square}</button>)}</div>
          <button className="reset-button" type="button" onClick={resetTicTacToe}>Reset round <span aria-hidden="true">↗</span></button>
        </aside>
        </div>
      </section>

      <footer className="footer"><span>© 2026 Kwingsystems / Kenya</span><span>Website coming soon <span className="footer-symbol">+</span></span></footer>
    </main>
  );
}
