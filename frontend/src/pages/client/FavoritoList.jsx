import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getPerfil } from '../../services/adminApi' // Ajusta el import
import ProductoCard from '../../components/public/ProductoCard' // Ajusta la ruta si es necesario
import styles from './styles/FavoritoList.module.css' // Estilos para grilla

const FavoritoList = () => {
  const [favoritos, setFavoritos] = useState([])
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    getPerfil()
      .then(perfil => {
        setFavoritos(perfil.favoritos || [])
        setCargando(false)
      })
      .catch(error => {
        console.error('Error al obtener perfil:', error)
        setCargando(false)
      })
  }, [])

  if (cargando) return <div className={styles.contenedor}>Cargando favoritos...</div>

  if (favoritos.length === 0) return <div className={styles.contenedor}>No tienes productos en favoritos 🐾</div>

  return (
    <div className={styles.contenedor}>
      <h2>Mis Productos Favoritos</h2>
      <div className={styles.grillaNuevos}>
        {favoritos.map(producto => (
          <Link
            key={producto.productoId}
            to={`/producto/${producto.productoId}`}
          >
            <ProductoCard producto={producto} />
          </Link>
        ))}
      </div>
    </div>
  )
}

export default FavoritoList
