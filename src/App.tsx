import { useState } from 'react';
import Header from './components/Header';
import Opening from './components/Opening';
import Assistant from './components/Assistant';
import Included, { Promise72 } from './components/Included';
import Plans from './components/Plans';
import Questions from './components/Questions';
import Contact from './components/Contact';
import Footer from './components/Footer';

function App() {
  const [plan, setPlan] = useState('');
  return (
    <>
      <Header />
      <main>
        <Opening />
        <Assistant />
        <Included />
        <Promise72 />
        <Plans onChoose={setPlan} />
        <Questions />
        <Contact plan={plan} onClearPlan={() => setPlan('')} />
      </main>
      <Footer />
    </>
  );
}

export default App;
