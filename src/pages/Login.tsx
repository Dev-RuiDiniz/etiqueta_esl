import { FormEvent, useState } from 'react';
import { NavLink, useNavigate, useSearchParams } from '../lib/router';
import { API_MODE } from '../services/api';
import { login } from '../services/authService';
import BrandSignature from '../components/BrandSignature';

function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const isDemo = API_MODE === 'mock';
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const nextPath = searchParams.get('next') || '/dashboard';

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isDemo) return;
    setSubmitting(true);
    setError(null);

    try {
      await login(email.trim(), password);
      navigate(nextPath, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao autenticar.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="login-shell">
      <section className="login-card card app-surface" aria-labelledby="login-title">
        <div className="card-body login-body">
          <BrandSignature align="center" />
          <h1 id="login-title" className="login-title">Entrar no painel</h1>
          <p className="login-intro text-muted text-center">
            {isDemo ? 'Experimente o painel com dados de exemplo.' : 'Use o e-mail e a senha da sua conta.'}
          </p>

          <form onSubmit={handleSubmit} aria-describedby={isDemo ? 'login-demo-note' : undefined}>
            <div className="mb-3">
              <label htmlFor="login-email" className="form-label">
                E-mail
              </label>
              <input
                id="login-email"
                type="email"
                className="form-control"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                required
              />
            </div>

            <div className="mb-3">
              <label htmlFor="login-password" className="form-label">
                Senha
              </label>
              <div className="input-group login-password">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-control"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  required
                />
                <button type="button" className="btn btn-outline-secondary" aria-controls="login-password"
                  onClick={() => setShowPassword((visible) => !visible)}>
                  {showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                </button>
              </div>
            </div>

            {error ? (
              <div className="alert app-alert app-alert--danger" role="alert">
                {error}
              </div>
            ) : null}

            {!isDemo ? (
              <button type="submit" className="btn btn-primary w-100" disabled={submitting}>
                {submitting ? 'Entrando...' : 'Entrar'}
              </button>
            ) : null}
          </form>

          {isDemo ? (
            <div className="login-demo">
              <p id="login-demo-note" className="small text-muted mb-2">Neste ambiente, use o botão abaixo para entrar sem credenciais.</p>
              <NavLink className="btn btn-primary w-100" to="/dashboard">Abrir demonstração</NavLink>
            </div>
          ) : null}
        </div>
      </section>
    </main>
  );
}

export default Login;
