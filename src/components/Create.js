import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../firebaseConfig/firebase';

const Create = () => {
  const [description, setDescription] = useState('');
  const [stock, setStock] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();
  const itemsCollection = collection(db, 'products');

  const store = async (e) => {
    e.preventDefault();

    if (!description.trim() || stock === '' || Number(stock) < 0) {
      setError('Ingresa una descripción válida y un stock mayor o igual a 0.');
      return;
    }

    setError('');
    setIsSubmitting(true);

    try {
      await addDoc(itemsCollection, {
        description: description.trim(),
        stock: Number(stock),
      });
      navigate('/', { state: { message: 'Producto creado correctamente' } });
    } catch (err) {
      setError('Ocurrió un error al guardar el producto.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-md-6">
        <div className="card shadow-sm">
          <div className="card-header bg-primary text-white">
            <h4 className="mb-0">Crear Nuevo Producto</h4>
          </div>
          <div className="card-body">
            {error && <div className="alert alert-danger">{error}</div>}

            <form onSubmit={store}>
              <div className="mb-3">
                <label className="form-label fw-bold">Descripción</label>
                <input
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  type="text"
                  className="form-control"
                  placeholder="Ej. Monitor 24 pulgadas"
                />
              </div>

              <div className="mb-3">
                <label className="form-label fw-bold">Stock inicial</label>
                <input
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  type="number"
                  min="0"
                  className="form-control"
                  placeholder="0"
                />
              </div>

              <div className="d-flex justify-content-end gap-2">
                <Link to="/" className="btn btn-secondary">
                  Cancelar
                </Link>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Guardando...' : 'Guardar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Create;