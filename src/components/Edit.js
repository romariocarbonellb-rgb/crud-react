import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { getDoc, updateDoc, doc } from 'firebase/firestore';
import { db } from '../firebaseConfig/firebase';

const Edit = () => {
  const [description, setDescription] = useState('');
  const [stock, setStock] = useState('');
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();
  const { id } = useParams();

  const update = async (e) => {
    e.preventDefault();
    if (!description.trim() || stock === '' || Number(stock) < 0) {
      setError('Ingresa una descripción válida y un stock mayor o igual a 0.');
      return;
    }

    setError('');
    setIsSubmitting(true);

    try {
      const itemDoc = doc(db, 'products', id);
      await updateDoc(itemDoc, {
        description: description.trim(),
        stock: Number(stock),
      });
      navigate('/', { state: { message: 'Producto actualizado correctamente' } });
    } catch (err) {
      setError('Error al actualizar el producto.');
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    const getItemById = async () => {
      try {
        const itemDoc = await getDoc(doc(db, 'products', id));
        if (itemDoc.exists()) {
          setDescription(itemDoc.data().description);
          setStock(itemDoc.data().stock);
        } else {
          navigate('/');
        }
      } catch (err) {
        navigate('/');
      } finally {
        setLoading(false);
      }
    };
    getItemById();
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="text-center my-5">
        <div className="spinner-border text-warning" role="status"></div>
        <p className="mt-2 text-muted">Cargando producto...</p>
      </div>
    );
  }

  return (
    <div className="row justify-content-center">
      <div className="col-md-6">
        <div className="card shadow-sm">
          <div className="card-header bg-warning text-dark">
            <h4 className="mb-0">Editar Producto</h4>
          </div>
          <div className="card-body">
            {error && <div className="alert alert-danger">{error}</div>}

            <form onSubmit={update}>
              <div className="mb-3">
                <label className="form-label fw-bold">Descripción</label>
                <input
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  type="text"
                  className="form-control"
                />
              </div>

              <div className="mb-3">
                <label className="form-label fw-bold">Stock</label>
                <input
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  type="number"
                  min="0"
                  className="form-control"
                />
              </div>

              <div className="d-flex justify-content-end gap-2">
                <Link to="/" className="btn btn-secondary">
                  Cancelar
                </Link>
                <button
                  type="submit"
                  className="btn btn-warning"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Actualizando...' : 'Actualizar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Edit;