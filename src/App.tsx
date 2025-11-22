import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Dashboard from './pages/Dashboard';
import Stats from './pages/Stats';
import Header from './components/Header';
import Footer from './components/Footer';
import Redirect from './pages/Redirect';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Toaster position="top-right" />
        <Header />
        <main className="flex-1 container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/code/:code" element={<Stats />} />
            <Route path="/:code" element={<Redirect />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;