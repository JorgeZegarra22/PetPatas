import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import axios from "axios";
import { toast } from "react-toastify";
import styles from "./styles/EditarPerfil.module.css";

export default function EditarPerfil() {
  const { nombre, imagenPerfil, login } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [nuevoNombre, setNuevoNombre] = useState(nombre);
  const [nuevaImagen, setNuevaImagen] = useState(imagenPerfil || "");
  const [tempNombre, setTempNombre] = useState(nombre);
  const [tempImagen, setTempImagen] = useState(imagenPerfil || "");

  const [correo, setCorreo] = useState("");
const [puntos, setPuntos] = useState(0);

useEffect(() => {
  const fetchPerfil = async () => {
    const token = localStorage.getItem("accessToken");
    if (!token) return;

    try {
      const res = await axios.get("http://localhost:8080/usuario/perfil", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setCorreo(res.data.correo);
      setPuntos(res.data.puntos);
    } catch (error) {
      console.error("Error al obtener perfil:", error);
    }
  };

  fetchPerfil();
}, []);

  const handleEditClick = () => {
    setTempNombre(nuevoNombre);
    setTempImagen(nuevaImagen);
    setIsEditing(true);
  };

  const handleCancelClick = () => {
    setTempNombre(nuevoNombre);
    setTempImagen(nuevaImagen);
    setIsEditing(false);
  };

  const handleSaveClick = async () => {
  const token = localStorage.getItem("accessToken");
  const refreshToken = localStorage.getItem("refreshToken");

  if (!token) {
    toast.error("No estás autenticado. Por favor inicia sesión.");
    return;
  }

  try {
    const res = await axios.put(
      "http://localhost:8080/usuario/perfil",
      {
        nombre: tempNombre,
        imagenPerfil: tempImagen,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    login(token, refreshToken, res.data); // opcional si tu contexto necesita actualizarse
    setNuevoNombre(tempNombre);
    setNuevaImagen(tempImagen);
    setIsEditing(false);
    toast.success("Perfil actualizado correctamente");
  } catch (error) {
    console.error("Error al actualizar perfil:", error.response || error);
    toast.error("Hubo un error: " + (error.response?.data?.message || error.message));
  }
};

  return (
    <div className={styles.contenedor}>
      <h2 className={styles.titulo}>Perfil de Usuario</h2>

      <div className={styles.fila}>
        <div className={styles.avatarContainer}>
          <img
            src={isEditing ? tempImagen || "/default-avatar.png" : nuevaImagen || "/default-avatar.png"}
            alt="Avatar"
            className={styles.avatarImg}
          />
          {!isEditing && (
            <button
              onClick={handleEditClick}
              className={styles.editIcon}
              aria-label="Editar avatar y nombre"
              title="Editar avatar y nombre"
            >
              ✎
            </button>
          )}
        </div>

        <div style={{ flexGrow: 1 }}>
          {!isEditing ? (
            <>
              <h3 className={styles.nombre}>{nuevoNombre}</h3>
              <p className={styles.infoTexto}><strong>Correo:</strong> {correo}</p>
              <p className={styles.infoTexto}><strong>Puntos:</strong> {puntos}</p>
              <button onClick={handleEditClick} className={styles.editarBtn}>
                Editar
              </button>
            </>
          ) : (
            <input
              type="text"
              value={tempNombre}
              onChange={(e) => setTempNombre(e.target.value)}
              className={styles.inputNombre}
            />
          )}
        </div>
      </div>

      {isEditing && (
        <label className={styles.labelImagen}>
          URL Imagen de Perfil:
          <input
            type="text"
            value={tempImagen}
            onChange={(e) => setTempImagen(e.target.value)}
            placeholder="Ingresa la URL de la imagen"
            className={styles.inputImagen}
          />
        </label>
      )}

      <div className={styles.botones}>
  {isEditing && (
    <>
      <button onClick={handleCancelClick} className={`${styles.boton} ${styles.cancelar}`}>
        Cancelar
      </button>
      <button onClick={handleSaveClick} className={`${styles.boton} ${styles.guardar}`}>
        Guardar
      </button>
    </>
  )}
</div>
    </div>
  );
}
