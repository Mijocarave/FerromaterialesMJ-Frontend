import { useEffect, useState } from 'react';
import './App.css';

function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('http://localhost:3000/api/products')
      .then(res => {
        if (!res.ok) throw new Error('Error al obtener productos');
        return res.json();
      })
      .then(data => {
        setProducts(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  return (
    <div className="app-container">
      <h1 className="title">Productos</h1>
      {loading && <p className="loading">Cargando productos...</p>}
      {error && <p className="error">{error}</p>}
      <div className="products-list">
        {products.map((product: any) => (
          <div className="product-card" key={product._id}>
            {product.image && (
              <img
                src={`http://localhost:3000/api/products/image/${product._id}`}
                alt={product.name}
                className="product-image"
              />
            )}
            <h2>{product.name}</h2>
            <p>{product.description}</p>
            <span className="price">${product.price}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App
