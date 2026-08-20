"use client";

import { useEffect, useState } from "react";

type Mark = "X" | "O";
type Square = Mark | null;

const winningLines = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function getWinner(squares: Square[]) {
  for (const [a, b, c] of winningLines) {
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a];
    }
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
    const score = minimax(nextSquares, false);
    if (score > bestScore) {
      bestScore = score;
      bestMove = index;
    }
  });

  return bestMove;
}

function minimax(squares: Square[], isMaximizing: boolean): number {
  const winner = getWinner(squares);
  if (winner === "O") return 10;
  if (winner === "X") return -10;
  if (squares.every(Boolean)) return 0;

  const scores = squares.flatMap((square, index) => {
    if (square) return [];
    const nextSquares = [...squares];
    nextSquares[index] = isMaximizing ? "O" : "X";
    return minimax(nextSquares, !isMaximizing);
  });

  return isMaximizing ? Math.max(...scores) : Math.min(...scores);
}

export default function Home() {
  const [squares, setSquares] = useState<Square[]>(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(true);

  const winner = getWinner(squares);
  const isDraw = !winner && squares.every(Boolean);
  const status = winner ? `${winner} takes the round` : isDraw ? "A well-played draw" : isXNext ? "Your move" : "The algorithm is thinking";

  useEffect(() => {
    if (isXNext || winner || isDraw) return;

    const timeout = window.setTimeout(() => {
      const bestMove = getBestMove(squares);
      if (bestMove === -1) return;
      const nextSquares = [...squares];
      nextSquares[bestMove] = "O";
      setSquares(nextSquares);
      setIsXNext(true);
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [isDraw, isXNext, squares, winner]);

  function playSquare(index: number) {
    if (squares[index] || winner || !isXNext) return;
    const nextSquares = [...squares];
    nextSquares[index] = "X";
    setSquares(nextSquares);
    setIsXNext(false);
  }

  function resetGame() {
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
          <h1 id="page-title">kwingsystems<br /><em>is coming soon.</em></h1>
          <div className="launch-note"><span>01</span><span className="note-line" /><span>Stay curious. We&apos;ll be ready shortly.</span></div>
        </div>

        <aside className="game-panel" aria-labelledby="game-title">
          <div className="game-header">
            <div>
              <p className="panel-kicker">While you wait</p>
              <h2 id="game-title">Tic-tac-toe</h2>
            </div>
            <span className="round-label">You: X / AI: O</span>
          </div>
          <div className="game-status" aria-live="polite"><span className={`turn-mark ${winner ? "is-winner" : ""}`}>{winner || (isDraw ? "=" : isXNext ? "X" : "O")}</span>{status}</div>
          <div className="board" role="grid" aria-label="Tic-tac-toe board">
            {squares.map((square, index) => (
              <button
                className={`square ${square ? `square-${square.toLowerCase()}` : ""}`}
                key={index}
                type="button"
                role="gridcell"
                aria-label={square ? `Square ${index + 1}: ${square}` : `Square ${index + 1}, empty`}
                onClick={() => playSquare(index)}
                disabled={Boolean(square) || Boolean(winner)}
              >
                {square}
              </button>
            ))}
          </div>
          <button className="reset-button" type="button" onClick={resetGame}>Reset round <span aria-hidden="true">↗</span></button>
        </aside>
      </section>

      <footer className="footer"><span>© 2026 Kwingsystems</span><span>Made for the next move <span className="footer-symbol">+</span></span></footer>
    </main>
  );
}
