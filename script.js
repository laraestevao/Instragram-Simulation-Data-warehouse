const CARDS_POOL = [
  // Dim_Usuario
  {
    text: "Nome de usuário (@handle)",
    boxId: "usuario",
    explanation: "É um atributo descritivo do perfil do usuário.",
  },
  {
    text: "Biografia do perfil (bio)",
    boxId: "usuario",
    explanation: "Texto fixo que descreve o usuário.",
  },
  {
    text: "Quantidade de seguidores",
    boxId: "usuario",
    explanation: "Característica da audiência do usuário, ligada ao perfil.",
  },
  {
    text: "Cidade do usuário",
    boxId: "usuario",
    explanation: "Localização associada ao perfil.",
  },

  // Dim_Post
  {
    text: "Legenda do post",
    boxId: "post",
    explanation: "Texto que descreve um único post.",
  },
  {
    text: "Tipo de mídia (foto, vídeo, reels)",
    boxId: "post",
    explanation: "Descrição do conteúdo postado.",
  },
  {
    text: "Hashtags usadas no post",
    boxId: "post",
    explanation: "Metadados de conteúdo para o post.",
  },
  {
    text: "Local marcado no post",
    boxId: "post",
    explanation: "Localização associada àquela publicação específica.",
  },

  // Dim_Tempo
  {
    text: "Data da postagem",
    boxId: "tempo",
    explanation: "Dia em que o post foi publicado.",
  },
  {
    text: "Hora da postagem",
    boxId: "tempo",
    explanation: "Momento do dia em que o post foi publicado.",
  },
  {
    text: "Dia da semana da postagem",
    boxId: "tempo",
    explanation: "Atributo derivado da data, típico de dimensão tempo.",
  },
  {
    text: "Mês e ano da postagem",
    boxId: "tempo",
    explanation: "Atributos de calendário usados em análises.",
  },

  // Dim_Dispositivo
  {
    text: "Tipo de dispositivo (Android, iOS, Web)",
    boxId: "dispositivo",
    explanation: "Característica do dispositivo de acesso.",
  },
  {
    text: "Modelo do aparelho",
    boxId: "dispositivo",
    explanation: "Descrição detalhada do hardware utilizado.",
  },
  {
    text: "Navegador (Chrome, Safari, etc.)",
    boxId: "dispositivo",
    explanation: "Software usado para acessar o Instagram (no caso Web).",
  },

  // Fato_Interacao
  {
    text: "Quantidade de curtidas do post",
    boxId: "fato_interacao",
    explanation: "Métrica quantitativa de interação com um post.",
  },
  {
    text: "Quantidade de comentários do post",
    boxId: "fato_interacao",
    explanation: "Métrica numérica de comentários recebidos.",
  },
  {
    text: "Quantidade de compartilhamentos",
    boxId: "fato_interacao",
    explanation: "Número de vezes que o conteúdo foi compartilhado.",
  },
  {
    text: "Quantidade de salvamentos",
    boxId: "fato_interacao",
    explanation: "Número de usuários que salvaram o post.",
  },
  {
    text: "Número de visualizações do vídeo",
    boxId: "fato_interacao",
    explanation: "Métrica de alcance/visualização de um conteúdo em vídeo.",
  },
];

const cardsContainer = document.getElementById("cards");
const feedbackEl = document.getElementById("feedback");
const scoreEl = document.getElementById("score");
const errorsEl = document.getElementById("errors");
const remainingEl = document.getElementById("remaining");
const newRoundBtn = document.getElementById("new-round");
const showAnswersBtn = document.getElementById("show-answers");
const boxes = Array.from(document.querySelectorAll(".box"));

let currentCards = [];
let score = 0;
let errors = 0;
let remaining = 0;

function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function createCardElement(card, index) {
  const el = document.createElement("div");
  el.className = "card";
  el.draggable = true;
  el.textContent = card.text;
  el.dataset.boxId = card.boxId;
  el.dataset.index = String(index);

  el.addEventListener("dragstart", (e) => {
    el.classList.add("dragging");
    e.dataTransfer?.setData("text/plain", el.dataset.index || "");
    e.dataTransfer?.setDragImage(el, 80, 20);
  });

  el.addEventListener("dragend", () => {
    el.classList.remove("dragging");
  });

  el.addEventListener("dblclick", () => {
    showExplanation(card);
  });

  return el;
}

function updateStatus() {
  scoreEl.textContent = String(score);
  errorsEl.textContent = String(errors);
  remainingEl.textContent = String(remaining);
}

function setFeedback(message, type = "") {
  feedbackEl.textContent = message;
  feedbackEl.classList.remove("success", "error");
  if (type) {
    feedbackEl.classList.add(type);
  }
}

function clearBoxes() {
  boxes.forEach((box) => {
    box.classList.remove("correct", "wrong", "drag-over");
    const dropZone = box.querySelector(".drop-zone");
    if (dropZone) {
      dropZone.innerHTML = "";
    }
  });
}

function setupDragAndDrop() {
  boxes.forEach((box) => {
    const dropZone = box.querySelector(".drop-zone");
    if (!dropZone) return;

    const boxId = box.dataset.boxId;
    if (!boxId) return;

    const handleDragOver = (e) => {
      e.preventDefault();
      box.classList.add("drag-over");
    };

    const handleDragLeave = () => {
      box.classList.remove("drag-over");
    };

    const handleDrop = (e) => {
      e.preventDefault();
      box.classList.remove("drag-over");

      const indexStr = e.dataTransfer?.getData("text/plain");
      if (!indexStr) return;

      const cardIndex = Number(indexStr);
      const cardData = currentCards[cardIndex];
      if (!cardData) return;

      const cardEls = Array.from(document.querySelectorAll(".card"));
      const cardEl = cardEls.find((c) => c.dataset.index === indexStr);
      if (!cardEl) return;

      if (cardData.boxId === boxId) {
        score += 1;
        remaining -= 1;
        cardEl.classList.add("correct");
        box.classList.add("correct");
        setFeedback(
          `Correto! "${cardData.text}" pertence à tabela selecionada.`,
          "success"
        );
        dropZone.appendChild(cardEl);
        cardEl.draggable = false;
        cardEl.style.cursor = "default";

        if (remaining === 0) {
          setFeedback(
            "Parabéns! Você classificou todos os dados do Instagram corretamente 🎉",
            "success"
          );
        }
      } else {
        errors += 1;
        box.classList.add("wrong");
        cardEl.classList.add("wrong");
        setFeedback(
          `Ops! "${cardData.text}" não pertence a esta caixa. Pense se é um dado de dimensão (quem/o quê/quando/onde) ou de fato (quantos).`,
          "error"
        );
        setTimeout(() => {
          box.classList.remove("wrong");
          cardEl.classList.remove("wrong");
        }, 800);
      }

      updateStatus();
    };

    dropZone.addEventListener("dragover", handleDragOver);
    dropZone.addEventListener("dragleave", handleDragLeave);
    dropZone.addEventListener("drop", handleDrop);
  });
}

function newRound() {
  clearBoxes();
  cardsContainer.innerHTML = "";
  setFeedback("Nova rodada iniciada. Arraste as cartas para as tabelas corretas.");

  const shuffled = shuffle(CARDS_POOL);
  const quantity = 8;
  currentCards = shuffled.slice(0, quantity);
  score = 0;
  errors = 0;
  remaining = currentCards.length;
  updateStatus();

  currentCards.forEach((card, index) => {
    const el = createCardElement(card, index);
    cardsContainer.appendChild(el);
  });
}

function showExplanation(card) {
  setFeedback(`${card.text}: ${card.explanation}`, "success");
}

function showAllAnswers() {
  boxes.forEach((box) => {
    const boxId = box.dataset.boxId;
    const name = box.querySelector("h3")?.textContent || boxId;
    const related = CARDS_POOL.filter((c) => c.boxId === boxId).map((c) => `• ${c.text}`);
    if (!related.length) return;
    console.groupCollapsed(name);
    console.log(related.join("\n"));
    console.groupEnd();
  });

  const lines = boxes
    .map((box) => {
      const boxId = box.dataset.boxId;
      const name = box.querySelector("h3")?.textContent || boxId;
      const related = CARDS_POOL.filter((c) => c.boxId === boxId).map((c) => `• ${c.text}`);
      if (!related.length) return null;
      return `▶ ${name}\n${related.join("\n")}`;
    })
    .filter(Boolean);

  setFeedback(
    "As respostas foram destacadas no console do navegador (F12 > Console).",
    "success"
  );

  console.log("Mapa completo de dados do Instagram → Tabelas DW:");
  console.log(lines.join("\n\n"));
}

newRoundBtn.addEventListener("click", newRound);
showAnswersBtn.addEventListener("click", showAllAnswers);

setupDragAndDrop();
newRound();

