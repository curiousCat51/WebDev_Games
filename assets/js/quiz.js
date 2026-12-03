document.addEventListener('DOMContentLoaded', () => {
  const quizQuestions = [
    {
      question: "Wofür steht die Abkürzung „GLaDOS“?",
      answers: [
        "General Logic and Defense Operating System",
        "Genetic Lifeform and Disk Operating System",
        "Global Laboratory and Data Organization System",
        "Guided Laser and Destruction Operating System"
      ],
      correct: 1,
      explanation: "Richtig! GLaDOS steht für Genetic Lifeform and Disk Operating System."
    },
    {
      question: "Wessen menschliches Bewusstsein wurde gegen ihren Willen in GLaDOS hochgeladen?",
      answers: ["Chell", "Ellen", "Caroline", "Alyx"],
      correct: 2,
      explanation: "Auf Anweisung von Cave Johnson wurde seine treue Assistentin Caroline in das System übertragen."
    },
    {
      question: "Woran starb Aperture-Science-Gründer Cave Johnson?",
      answers: [
        "An einem defekten Geschützturm",
        "Durch tödliches Neurotoxin",
        "An einer Mondstaub-Vergiftung",
        "Durch einen Sturz in einen Reaktorschacht"
      ],
      correct: 2,
      explanation: "Beim Zermahlen von Mondgestein für das Conversion Gel zog er sich eine tödliche Mondstaub-Vergiftung zu."
    },
    {
      question: "Welche besonderen Stiefel trägt Chell, um Stürze aus großer Höhe unbeschadet zu überstehen?",
      answers: [
        "Long Fall Boots",
        "Gravity Jumpers",
        "Aperture Shock Absorbers",
        "Quantum Landing Shoes"
      ],
      correct: 0,
      explanation: "Die Long Fall Boots leiten die Aufprallenergie ab und sorgen dafür, dass Testsubjekte stets auf den Füßen landen."
    },
    {
      question: "Welcher Persönlichkeitskern wurde ursprünglich programmiert, um GLaDOS durch unsinnige Ideen abzulenken?",
      answers: ["Space Core", "Fact Core", "Adventure Core", "Wheatley"],
      correct: 3,
      explanation: "Wheatley wurde als sogenannte Intelligence Dampening Sphere entwickelt, um GLaDOS auszubremsen."
    },
    {
      question: "Welche Portal-Farben verwendet der Koop-Roboter ATLAS?",
      answers: ["Blau und Orange", "Blau und Violett", "Gelb und Rot", "Grün und Weiß"],
      correct: 1,
      explanation: "ATLAS nutzt Blau und Violett, während sein Partner P-body Gelb und Rot verwendet."
    },
    {
      question: "Auf welchem Objekt basiert das Aussehen des Koop-Roboters P-body?",
      answers: [
        "Einem Persönlichkeitskern",
        "Einem Begleiterkubus",
        "Einem Aperture-Geschützturm (Turret)",
        "Einer Kartoffelbatterie"
      ],
      correct: 2,
      explanation: "P-bodys länglicher Körper basiert auf dem Gehäuse eines Aperture Sentry Turrets."
    },
    {
      question: "Was ist „Hoopy the Hoop“?",
      answers: [
        "Ein geheimer Bossgegner in Portal 2",
        "Ein Hula-Hoop-Reifen, der am Ende von Portal vom Himmel fällt",
        "Ein runder Begleiterkubus",
        "Ein spezielles Katapult-Pad"
      ],
      correct: 1,
      explanation: "Die Entwickler dachten, der Hula-Hoop-Reifen würde ein riesiges Meme werden – stattdessen wurde der Kuchen berühmt."
    },
    {
      question: "Welches Aperture-Gel macht normalerweise nicht-portalfähige Oberflächen für Portale nutzbar?",
      answers: [
        "Repulsion Gel (Blau)",
        "Propulsion Gel (Orange)",
        "Conversion Gel (Weiß)",
        "Adhesion Gel (Grün)"
      ],
      correct: 2,
      explanation: "Das weiße Conversion Gel besteht aus zermahlenem Mondgestein und dient als idealer Portalleiter."
    },
    {
      question: "Was passiert, wenn man einen Testkubus durch einen „Material Emancipation Grill“ (Fizzler) trägt?",
      answers: [
        "Er wird doppelt so schwer",
        "Er wird unter Funkensprühen aufgelöst (vaporisiert)",
        "Er wechselt seine Farbe",
        "Er schwebt zur Decke"
      ],
      correct: 1,
      explanation: "Der Fizzler löst unautorisierte Testobjekte sofort auf und setzt alle aktiven Portale zurück."
    },
    {
      question: "Welches Test-Element aus dem ersten Portal-Spiel wurde in Portal 2 durch Laserstrahlen ersetzt?",
      answers: [
        "High Energy Pellet (Hochenergiekugel)",
        "Aerial Faith Plate",
        "Hard Light Bridge",
        "Excursion Funnel"
      ],
      correct: 0,
      explanation: "Laserstrahlen reagieren ohne Wartezeit auf Portal-Änderungen und ersetzten deshalb die Hochenergiekugeln."
    },
    {
      question: "Wofür wird der „Reflection Cube“ (Redirection Cube) in Portal 2 benötigt?",
      answers: [
        "Um vor Geschütztürmen unsichtbar zu werden",
        "Um über Säurebecken zu schwimmen",
        "Um Laserstrahlen gezielt umzulenken",
        "Um Portale an Glaswänden zu öffnen"
      ],
      correct: 2,
      explanation: "Dank eingebauter Linsen und Spiegel lenkt der Redirection Cube Laserstrahlen in neue Richtungen."
    },
    {
      question: "Was ist die effektivste Methode, um einen Standard-Geschützturm (Sentry Turret) außer Gefecht zu setzen?",
      answers: [
        "Mit dem weißen Gel besprühen",
        "Ihn umwerfen oder von hinten hochheben",
        "Direkt vor ihm in die Hocke gehen",
        "Einen Laserstrahl auf sein Auge richten"
      ],
      correct: 1,
      explanation: "Turrets stehen wackelig auf drei Beinen – einmal umgekippt, überhitzen sie und schalten sich ab."
    },
    {
      question: "Aus welchem Studentenprojekt entstand die ursprüngliche Idee für „Portal“ (2007)?",
      answers: [
        "Narbacular Drop",
        "Tag: The Power of Paint",
        "Quantum Conundrum",
        "Antichamber"
      ],
      correct: 0,
      explanation: "Valve stellte das gesamte Studenten-Team hinter 'Narbacular Drop' ein, um Portal zu entwickeln."
    },
    {
      question: "Welche drei Kategorien gibt es im „Challenge Mode“?",
      answers: [
        "Wenigste Tode, Meiste Kuben, Schnellste Zeit",
        "Wenigste Portale, Wenigste Schritte, Schnellste Zeit",
        "Wenigste Sprünge, Meiste Punkte, Wenigste Schüsse",
        "Keine Portale, Keine Kuben, Rückwärts laufen"
      ],
      correct: 1,
      explanation: "Im Challenge Mode treten Spieler in den Disziplinen Least Portals, Least Steps und Least Time an."
    }
  ];

  const startScreen = document.getElementById('quiz-start-screen');
  if (!startScreen) return;

  const questionScreen = document.getElementById('quiz-question-screen');
  const resultScreen = document.getElementById('quiz-result-screen');
  const subjectNameInput = document.getElementById('subjectName');
  const startBtn = document.getElementById('startQuizBtn');
  const questionCounter = document.getElementById('questionCounter');
  const currentScoreDisplay = document.getElementById('currentScoreDisplay');
  const progressBar = document.getElementById('progressBar');
  const questionText = document.getElementById('questionText');
  const answerButtons = document.getElementById('answerButtons');
  const feedbackBox = document.getElementById('feedbackBox');
  const feedbackText = document.getElementById('feedbackText');
  const nextBtn = document.getElementById('nextQuestionBtn');
  const finalScoreNumber = document.getElementById('finalScoreNumber');
  const finalTotalNumber = document.getElementById('finalTotalNumber');
  const gladosComment = document.getElementById('gladosComment');
  const restartBtn = document.getElementById('restartQuizBtn');

  let currentQuestionIndex = 0;
  let score = 0;
  let subjectName = 'Testsubjekt';

  // Ergebnis in localStorage speichern (passend zu main.js)
  function writeResultToFile(name, finalScore, total) {
    const today = new Date().toLocaleDateString('de-DE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });

    const STORAGE_KEY = 'portalWikiLeaderboard';
    const list = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

    list.push({
      name: name,
      score: finalScore,
      total: total,
      date: today
    });

    list.sort((a, b) => b.score - a.score);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  }



  function startQuiz() {
    const rawName = subjectNameInput.value.trim();
    subjectName = rawName !== '' ? rawName : 'Anonymes Testsubjekt';
    currentQuestionIndex = 0;
    score = 0;

    startScreen.classList.add('hidden');
    resultScreen.classList.add('hidden');
    questionScreen.classList.remove('hidden');

    showQuestion();
  }

  function showQuestion() {
    feedbackBox.classList.add('hidden');
    answerButtons.innerHTML = '';

    const currentQ = quizQuestions[currentQuestionIndex];
    if (questionCounter) questionCounter.textContent = `Frage ${currentQuestionIndex + 1} / ${quizQuestions.length}`;
    if (currentScoreDisplay) currentScoreDisplay.textContent = `Punkte: ${score}`;
    if (progressBar) progressBar.style.width = `${(currentQuestionIndex / quizQuestions.length) * 100}%`;

    questionText.textContent = currentQ.question;

    currentQ.answers.forEach((answer, index) => {
      const btn = document.createElement('button');
      btn.textContent = answer;
      btn.classList.add('answer-btn');
      btn.addEventListener('click', () => selectAnswer(index, btn));
      answerButtons.appendChild(btn);
    });
  }

  function selectAnswer(selectedIndex, selectedBtn) {
    const currentQ = quizQuestions[currentQuestionIndex];
    const allButtons = answerButtons.querySelectorAll('button');
    allButtons.forEach(b => b.disabled = true);

    if (selectedIndex === currentQ.correct) {
      score++;
      selectedBtn.classList.add('correct');
      if (currentScoreDisplay) currentScoreDisplay.textContent = `Punkte: ${score}`;
    } else {
      selectedBtn.classList.add('wrong');
      allButtons[currentQ.correct].classList.add('correct');
    }

    if (feedbackText) feedbackText.textContent = currentQ.explanation;
    if (feedbackBox) feedbackBox.classList.remove('hidden');
  }

  function showResults() {
    questionScreen.classList.add('hidden');
    resultScreen.classList.remove('hidden');

    if (finalScoreNumber) finalScoreNumber.textContent = score;
    if (finalTotalNumber) finalTotalNumber.textContent = quizQuestions.length;

    if (gladosComment) {
      if (score === quizQuestions.length) {
        gladosComment.textContent = `Beeindruckend, ${subjectName}. Du hast tatsächlich nicht versagt. Es gibt Kuchen.`;
      } else if (score >= 10) {
        gladosComment.textContent = `Akzeptable Leistung, ${subjectName}. Für ein menschliches Gehirn.`;
      } else {
        gladosComment.textContent = `Enttäuschend, ${subjectName}. Selbst ein kaputter Geschützturm hätte mehr gewusst.`;
      }
    }

    // Ergebnis speichern
    writeResultToFile(subjectName, score, quizQuestions.length);
  }

    
  if (startBtn) startBtn.addEventListener('click', startQuiz);
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      currentQuestionIndex++;
      if (currentQuestionIndex < quizQuestions.length) {
        showQuestion();
      } else {
        showResults();
      }
    });
  }

  if (restartBtn) {
    restartBtn.addEventListener('click', () => {
      resultScreen.classList.add('hidden');
      startScreen.classList.remove('hidden');
    });
  }
});
