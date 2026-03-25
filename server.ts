import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  const PORT = 3000;

  // Game State
  let players: Record<string, { id: string, name: string, score: number }> = {};
  let currentQuestion: any = null;
  let questionStartTime: number = 0;
  const QUESTION_DURATION = 15000; // 15 seconds

  const sampleQuestions = [
    { q: "What is the capital of France?", a: "Paris", options: ["London", "Berlin", "Paris", "Madrid"] },
    { q: "Which planet is known as the Red Planet?", a: "Mars", options: ["Venus", "Mars", "Jupiter", "Saturn"] },
    { q: "What is 2 + 2?", a: "4", options: ["3", "4", "5", "6"] },
    { q: "Who wrote 'Romeo and Juliet'?", a: "Shakespeare", options: ["Dickens", "Shakespeare", "Austen", "Hemingway"] },
    { q: "What is the largest ocean on Earth?", a: "Pacific", options: ["Atlantic", "Indian", "Arctic", "Pacific"] }
  ];

  function nextQuestion() {
    const randomIndex = Math.floor(Math.random() * sampleQuestions.length);
    currentQuestion = sampleQuestions[randomIndex];
    questionStartTime = Date.now();
    io.emit("new_question", {
      question: currentQuestion.q,
      options: currentQuestion.options,
      duration: QUESTION_DURATION
    });

    setTimeout(() => {
      io.emit("question_ended", { answer: currentQuestion.a });
      setTimeout(nextQuestion, 3000); // 3 seconds break
    }, QUESTION_DURATION);
  }

  io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    socket.on("join_game", (name) => {
      players[socket.id] = { id: socket.id, name, score: 0 };
      io.emit("players_update", Object.values(players));
      if (currentQuestion) {
        socket.emit("new_question", {
          question: currentQuestion.q,
          options: currentQuestion.options,
          duration: QUESTION_DURATION - (Date.now() - questionStartTime)
        });
      }
    });

    socket.on("submit_guess", (guess) => {
      const player = players[socket.id];
      if (player && currentQuestion && guess === currentQuestion.a) {
        const timeTaken = Date.now() - questionStartTime;
        const points = Math.max(10, Math.floor((QUESTION_DURATION - timeTaken) / 100));
        player.score += points;
        io.emit("players_update", Object.values(players));
        socket.emit("guess_result", { correct: true, points });
      } else {
        socket.emit("guess_result", { correct: false, points: 0 });
      }
    });

    socket.on("disconnect", () => {
      delete players[socket.id];
      io.emit("players_update", Object.values(players));
    });
  });

  // Start the first question
  nextQuestion();

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
