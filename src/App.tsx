import { useState } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import Services from './components/Services';
import Features from './components/Features';
import Process from './components/Process';
import Pricing from './components/Pricing';
import Testimonials from './components/Testimonials';
import Contact from './components/Contact';
import Footer from './components/Footer';

function App() {
  // The plan a visitor picks under Pricing travels along to the contact form.
  const [plan, setPlan] = useState('');

  return (
    <div className="min-h-screen bg-black">
      <Header />
      <Hero />
      <Features />
      <Process />
      <Pricing onChoose={setPlan} />
      <Services />
      <Testimonials />
      <Contact plan={plan} onClearPlan={() => setPlan('')} />
      <Footer />
    </div>
  );
}

export default App;
