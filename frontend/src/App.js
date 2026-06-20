import { useState } from "react";
import GlowingCursor from "./components/GlowingCursor";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Analyzer from "./components/Analyzer";
import History from "./components/History";
import "./App.css";

function App() {
  const [historyRefreshKey, setHistoryRefreshKey] = useState(0);

  const handleAnalysisComplete = () => {
    setHistoryRefreshKey((key) => key + 1);
  };

  return (
    <div className="app">
      <GlowingCursor />
      <Navbar />
      <main>
        <Hero />
        <Analyzer onAnalysisComplete={handleAnalysisComplete} />
        <History refreshKey={historyRefreshKey} />
      </main>
      <footer className="footer">
        <p>
          <strong>ReviewLens</strong> — Built with Claude AI
        </p>
        <p className="footer__sub">Understand every review. Feel every emotion.</p>
      </footer>
    </div>
  );
}

export default App;
