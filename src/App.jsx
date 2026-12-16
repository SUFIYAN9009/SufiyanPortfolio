import { BrowserRouter, Routes, Route } from "react-router-dom";

import CustomCursor from "./components/CustomCursor/CustomCursor";
import FloatingControls from "./components/FloatingControls/FloatingControls";

import Hero from "./sections/Hero/Hero";
import About from "./sections/About/About";
import Work from "./sections/Work/Work";
import Skills from "./sections/Skills/Skills";
import Experience from "./sections/Experience/Experience";
import Contact from "./sections/Contact/Contact";

import AIChat from "./components/AIChat/AIChat";

import "./App.css";

function HomePage() {
  return (
    <>
      <Hero />
      <About />
      <Work />
      <Skills />
      <Experience />
      <Contact />
      <AIChat />
    </>
  );
}

function AppLayout() {
  return (
    <div className="app">
      <CustomCursor />
      <FloatingControls />

      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}

export default App;