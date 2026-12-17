
import React, { useState, useEffect, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  collection,
  getDocs,
  deleteDoc,
  doc,
  updateDoc
} from 'firebase/firestore';
import { db } from '../firebaseConfig/firebase';

const Show = () => {
  const [items, setItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('default');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [alertMsg, setAlertMsg] = useState('');

  const location = useLocation();

  // Mostrar notificaciones
  const showNotification = useCallback((msg) => {
    setAlertMsg(msg);
    setTimeout(() => setAlertMsg(''), 3000);
  }, []);

  // Mostrar mensaje si venimos de Crear o Editar
  useEffect(() => {
    if (location.state?.message) {
      showNotification(location.state.message);
      window.history.replaceState({}, document.title);
    }
  }, [location, showNotification]);

  // Obtener productos de Firestore
  const getItems = useCallback(async () => {
    setLoading(true);

    try {
      const itemsCollection = collection(db, 'products');
      const data = await getDocs(itemsCollection);

      setItems(
        data.docs.map((d) => ({
          ...d.data(),
          id: d.id
        }))
      );
    } catch (error) {
      console.error('Error al obtener documentos:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    getItems();
  }, [getItems]);

  // Ajuste rápido de stock (+1 / -1)
  const adjustStock = async (item, delta) => {
    const newStock = Number(item.stock) + delta;

    if (newStock < 0 || updatingId === item.id) return;

    setUpdatingId(item.id);

    try {
      const itemDoc = doc(db, 'products', item.id);

      await updateDoc(itemDoc, { stock: newStock });

      setItems((prev) =>
        prev.map((el) =>
          el.id === item.id ? { ...el, stock: newStock } : el
        )
      );

      showNotification(
        `Stock de "${item.description}" actualizado a ${newStock}`
      );
    } catch (error) {
      console.error('Error al actualizar stock:', error);
    } finally {
      setUpdatingId(null);
    }
  };

  // Eliminar producto
  const deleteItem = async (id, description) => {
    const confirmDelete = window.confirm(
      `¿Estás seguro de que deseas eliminar "${description}"?`
    );

    if (confirmDelete) {
      try {
        await deleteDoc(doc(db, 'products', id));

        setItems((prev) =>
          prev.filter((item) => item.id !== id)
        );

        showNotification('Registro eliminado correctamente');
      } catch (error) {
        console.error('Error al eliminar:', error);
      }
    }
  };

  // Cálculos para las tarjetas de resumen
  const totalProducts = items.length;

  const totalUnits = items.reduce(
    (acc, item) => acc + (Number(item.stock) || 0),
    0
  );

  const lowStockCount = items.filter(
    (item) => Number(item.stock) <= 5
  ).length;

  // Filtrado y ordenamiento
  const processedItems = items
    .filter((item) =>
      String(item.description || '')
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'az') {
        return a.description.localeCompare(b.description);
      }

      if (sortBy === 'za') {
        return b.description.localeCompare(a.description);
      }

      if (sortBy === 'stock-asc') {
        return Number(a.stock) - Number(b.stock);
      }

      if (sortBy === 'stock-desc') {
        return Number(b.stock) - Number(a.stock);
      }

      return 0;
    });

  return (
    <div className="row">
      <div className="col">

        {/* Aviso temporal de acción */}
        {alertMsg && (
          <div
            className="alert alert-success alert-dismissible fade show shadow-sm"
            role="alert"
          >
            {alertMsg}

            <button
              type="button"
              className="btn-close"
              onClick={() => setAlertMsg('')}
            ></button>
          </div>
        )}

        {/* Tarjetas de resumen */}
        <div className="row g-3 mb-4">

          <div className="col-md-4">
            <div className="card border-0 shadow-sm bg-light">
              <div className="card-body py-3">
                <small className="text-muted text-uppercase fw-bold">
                  Productos
                </small>

                <h3 className="mb-0 mt-1">
                  {totalProducts}
                </h3>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card border-0 shadow-sm bg-light">
              <div className="card-body py-3">
                <small className="text-muted text-uppercase fw-bold">
                  Unidades Totales
                </small>

                <h3 className="mb-0 mt-1 text-primary">
                  {totalUnits}
                </h3>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card border-0 shadow-sm bg-light">
              <div className="card-body py-3">
                <small className="text-muted text-uppercase fw-bold">
                  Stock Bajo / Agotado
                </small>

                <h3
                  className={`mb-0 mt-1 ${
                    lowStockCount > 0
                      ? 'text-danger'
                      : 'text-success'
                  }`}
                >
                  {lowStockCount}
                </h3>
              </div>
            </div>
          </div>

        </div>

        {/* Barra de búsqueda y ordenamiento */}
        <div className="d-flex justify-content-between align-items-center mb-3 gap-2 flex-wrap">

          <div
            className="input-group"
            style={{ maxWidth: '380px' }}
          >
            <span className="input-group-text">
              🔍
            </span>

            <input
              type="text"
              className="form-control"
              placeholder="Buscar producto..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            {searchTerm && (
              <button
                className="btn btn-outline-secondary"
                onClick={() => setSearchTerm('')}
              >
                Limpiar
              </button>
            )}
          </div>

          <div className="d-flex align-items-center gap-2">

            <select
              className="form-select form-select-sm"
              style={{ width: 'auto' }}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="default">
                Orden: Por defecto
              </option>

              <option value="az">
                Nombre: A - Z
              </option>

              <option value="za">
                Nombre: Z - A
              </option>

              <option value="stock-asc">
                Stock: Menor a mayor
              </option>

              <option value="stock-desc">
                Stock: Mayor a menor
              </option>
            </select>

            <span className="badge bg-secondary py-2 px-3">
              Mostrando: {processedItems.length}
            </span>

          </div>
        </div>

        {/* Tabla de productos */}
        {loading ? (
          <div className="text-center my-5">

            <div
              className="spinner-border text-primary"
              role="status"
            ></div>

            <p className="mt-2 text-muted">
              Cargando inventario...
            </p>

          </div>
        ) : (
          <div className="table-responsive shadow-sm rounded">

            <table className="table table-hover table-bordered align-middle mb-0">

              <thead className="table-dark">
                <tr>
                  <th>Descripción</th>

                  <th
                    className="text-center"
                    style={{ width: '180px' }}
                  >
                    Stock
                  </th>

                  <th
                    className="text-center"
                    style={{ width: '140px' }}
                  >
                    Estado
                  </th>

                  <th
                    className="text-center"
                    style={{ width: '180px' }}
                  >
                    Acciones
                  </th>
                </tr>
              </thead>

              <tbody>

                {processedItems.length > 0 ? (
                  processedItems.map((item) => {
                    const qty = Number(item.stock);
                    const isOut = qty === 0;
                    const isLow = qty > 0 && qty <= 5;

                    return (
                      <tr
                        key={item.id}
                        className={
                          isOut
                            ? 'table-danger'
                            : isLow
                            ? 'table-warning'
                            : ''
                        }
                      >

                        <td className="fw-medium">
                          {item.description}
                        </td>

                        <td className="text-center">

                          <div
                            className="btn-group btn-group-sm"
                            role="group"
                          >

                            <button
                              className="btn btn-outline-secondary fw-bold"
                              onClick={() => adjustStock(item, -1)}
                              disabled={
                                qty === 0 ||
                                updatingId === item.id
                              }
                              title="Restar 1"
                            >
                              -
                            </button>

                            <span className="btn btn-light disabled text-dark fw-bold px-3">
                              {qty}
                            </span>

                            <button
                              className="btn btn-outline-secondary fw-bold"
                              onClick={() => adjustStock(item, 1)}
                              disabled={updatingId === item.id}
                              title="Sumar 1"
                            >
                              +
                            </button>

                          </div>

                        </td>

                        <td className="text-center">

                          {isOut ? (
                            <span className="badge bg-danger">
                              Agotado
                            </span>
                          ) : isLow ? (
                            <span className="badge bg-warning text-dark">
                              Stock bajo
                            </span>
                          ) : (
                            <span className="badge bg-success">
                              Disponible
                            </span>
                          )}

                        </td>

                        <td className="text-center">

                          <Link
                            to={`/edit/${item.id}`}
                            className="btn btn-warning btn-sm me-2"
                          >
                            Editar
                          </Link>

                          <button
                            onClick={() =>
                              deleteItem(item.id, item.description)
                            }
                            className="btn btn-danger btn-sm"
                          >
                            Eliminar
                          </button>

                        </td>

                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td
                      colSpan="4"
                      className="text-center py-4 text-muted"
                    >
                      No se encontraron productos en el inventario.
                    </td>
                  </tr>
                )}

              </tbody>
            </table>
          </div>
        )}

      </div>
    </div>
  );
};

export default Show;
