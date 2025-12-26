import { useState } from 'react';
import { UnlockPage } from './pages/UnlockPage';
import { VaultPage } from './pages/VaultPage';
import './App.css';

function App() {
  const [isUnlocked, setIsUnlocked] = useState(false);

  return (
    <div className="app">
      {isUnlocked ? (
        <VaultPage onLock={() => setIsUnlocked(false)} />
      ) : (
        <UnlockPage onUnlock={() => setIsUnlocked(true)} />
      )}
    </div>
  );
}

export default App;
