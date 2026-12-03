const STORAGE_KEY = 'aperture_bestenliste';

const LeaderboardManager = {
  // 1. Bestenliste aus localStorage auslesen
  getAll() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Fehler beim Lesen der Bestenliste:', e);
      return [];
    }
  },

  // 2. Neues Ergebnis speichern und sortieren (entspricht POST /api/leaderboard)
  addEntry(name, score, total) {
    const today = new Date().toLocaleDateString('de-DE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });

    const list = this.getAll();
    list.push({ name, score, total, date: today });
    list.sort((a, b) => b.score - a.score); // Nach Punkten sortieren

    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    return list;
  },

  // 3. Bestenliste zurücksetzen (entspricht DELETE /api/leaderboard)
  clear() {
    localStorage.removeItem(STORAGE_KEY);
  },

  // 4. Als bestenliste.json herunterladen (EXPORT)
  exportJSON() {
    const list = this.getAll();
    const blob = new Blob([JSON.stringify(list, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = 'bestenliste.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },

  // 5. Bestehende bestenliste.json einlesen (IMPORT)
  importJSON(file, callback) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const importedData = JSON.parse(event.target.result);
        if (!Array.isArray(importedData)) {
          throw new Error('Ungültiges Format');
        }
        // Sortieren und speichern
        importedData.sort((a, b) => b.score - a.score);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(importedData));
        if (callback) callback(true, importedData);
      } catch (err) {
        alert('Fehler beim Importieren: Die Datei ist keine gültige bestenliste.json.');
        if (callback) callback(false, null);
      }
    };
    reader.readAsText(file);
  }
};
