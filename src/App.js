// src/App.js
import React from 'react';
import { BrowserRouter, Route, Routes, Link } from 'react-router-dom';
import Show from './components/Show';
import Create from './components/Create';
import Edit from './components/Edit';
import './App.css';

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        {/* Barra superior con el título solicitado */}
        <nav className="navbar navbar-expand-lg navbar-dark bg-dark mb-4 shadow-sm">
          <div className="container">
            <Link className="navbar-brand fw-bold" to="/">
              CRUD React
            </Link>
            <div className="d-flex">
              <Link to="/create" className="btn btn-outline-light btn-sm">
                + Nuevo Registro
              </Link>
            </div>
          </div>
        </nav>

        <div className="container">
          <Routes>
            <Route path="/" element={<Show />} />
            <Route path="/create" element={<Create />} />
            <Route path="/edit/:id" element={<Edit />} />
          </Routes>
        </div>
      </BrowserRouter>
    </div>
  );
}

export default App;
