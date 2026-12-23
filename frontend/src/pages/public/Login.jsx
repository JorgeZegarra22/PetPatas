import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { loginSchema } from '../../validations/schemas';
import { loginUser } from '../../services/auth';
import { getPerfil } from '../../services/adminApi';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import styles from './styles/Login.module.css';

export default function Login() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: yupResolver(loginSchema),
  });

  const navigate = useNavigate();
  const { login } = useAuth();

  const onSubmit = async (data) => {
    try {
      const { accessToken, refreshToken } = await loginUser(data);

      const perfil = await getPerfil();
      login(accessToken, refreshToken, perfil);

      toast.success('Inicio de sesión exitoso');
      navigate('/');
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message;
      if (errorMsg === 'Cuenta no verificada') {
        toast.error('Por favor, verifica tu cuenta.');
        navigate('/verificar', { state: { correo: data.correo } });
      } else {
        toast.error('Error al iniciar sesión: ' + errorMsg);
      }
    }
  };

  return (
    <div className={styles.loginContainer}>
      <form onSubmit={handleSubmit(onSubmit)} className={styles.loginForm} aria-busy={isSubmitting}>
        <h2 className={styles.loginTitle}>Iniciar sesión</h2>

        <div className={styles.formGroup}>
          <input
            type="email" autoComplete="email" aria-label="Correo"
            {...register('correo')}
            placeholder="Correo"
            className={styles.formInput}
          />
          <p className={styles.formError}>{errors.correo?.message}</p>
        </div>

        <div className={styles.formGroup}>
          <input
            {...register('contrasena')}
            type="password" autoComplete="current-password" aria-label="Contraseña"
            placeholder="Contraseña"
            className={styles.formInput}
          />
          <p className={styles.formError}>{errors.contrasena?.message}</p>
        </div>

        <button type="submit" disabled={isSubmitting} className={styles.formButton}>
          {isSubmitting ? 'Cargando...' : 'Iniciar sesión'}
        </button>
      </form>
    </div>
  );
}
