//src/pages/public/Register.jsx
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { registerSchema } from '../../validations/schemas';
import { registerUser } from '../../services/auth';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import './styles/Register.css'; 

export default function Register() {
  const [password, setPassword] = useState('');
  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm({
  resolver: yupResolver(registerSchema),
});
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    try {
      await registerUser(data);
      toast.success('Registro exitoso. ¡Bienvenido!');
      navigate('/verificar', { state: { correo: data.correo } });
    } catch (err) {
      toast.error('Error al registrar el usuario: ' + (err.response?.data?.message || err.message));
    }
  };

  return (
    <div className="register-container containerPage">
      <form onSubmit={handleSubmit(onSubmit)} className="register-form" aria-busy={isSubmitting}>
        <h2 className="register-title">Registro</h2>

        <div className="form-group">
          <input {...register('nombre')} placeholder="Nombre" autoComplete="name" aria-label="Nombre" className="form-input" />
          <p className="form-error">{errors.nombre?.message}</p>
        </div>

        <div className="form-group">
          <input {...register('correo')} type="email" placeholder="Correo" autoComplete="email" aria-label="Correo" className="form-input" />
          <p className="form-error">{errors.correo?.message}</p>
        </div>

        <div className="form-group">
          <input
            type="password"
            placeholder="Contraseña" autoComplete="new-password" aria-label="Contraseña"
            className="form-input"
            {...register('contrasena')}
            onChange={(e) => {
              const value = e.target.value;
              setPassword(value);
              setValue('contrasena', value, { shouldValidate: true });
            }}
          />
          {password && (
            <div className="password-requirements">
              <p className={password.length >= 8 ? 'valid' : ''}>Mínimo 8 caracteres</p>
              <p className={/[a-z]/.test(password) ? 'valid' : ''}>Al menos una minúscula</p>
              <p className={/[A-Z]/.test(password) ? 'valid' : ''}>Al menos una mayúscula</p>
              <p className={/\d/.test(password) ? 'valid' : ''}>Al menos un número</p>
              <p className={/[@$!%*?&]/.test(password) ? 'valid' : ''}>Al menos un carácter especial (@$!%*?&)</p>
            </div>
          )}
          
        </div>

        <div className="form-group">
          <input {...register('confirmarContrasena')} type="password" placeholder="Confirmar contraseña" autoComplete="new-password" aria-label="Confirmar contraseña" className="form-input" />
          <p className="form-error">{errors.confirmarContrasena?.message}</p>
        </div>

        <button
          type="submit"
          className="form-button"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Cargando...' : 'Registrar'}
        </button>
      </form>
    </div>
  );
}