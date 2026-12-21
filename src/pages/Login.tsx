import { jwtDecode } from "jwt-decode";
import { useText } from "../studio/data";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { getApiErrorMessage } from "../services/errors";

export default function Login() {
  const navigate = useNavigate();
  const t = useText();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();

    try {
      setLoading(true);

      // login retorna o token
      const token = await login(email, password);

      if (!token) {
        throw new Error("Token não recebido");
      }

      // decodifica JWT
      const decoded = jwtDecode<{ role: string }>(token);

      // redireciona baseado no role
      if (decoded.role === "ADMIN") {
        navigate("/admin");
      } else {
        navigate("/dashboard");
      }
    } catch (error) {
      console.error(error);
      alert(
        getApiErrorMessage(
          error,
          t("Email ou senha inválidos", "Incorrect email or password"),
        ),
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="auth-section">
      <div className="auth-container">
        <div className="auth-card">
          <h2>{t("Entrar na sua conta", "Sign in to your account")}</h2>

          <form onSubmit={handleLogin} className="auth-form">
            <input
              type="email"
              placeholder={t("Seu email", "Your email")}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <input
              type="password"
              placeholder={t("Sua senha", "Your password")}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button type="submit" className="btn-signing" disabled={loading}>
              {loading
                ? t("Entrando...", "Signing in...")
                : t("Entrar", "Log in")}
            </button>
          </form>

          <p className="auth-footer">
            {t("Não tem conta?", "New here?")}{" "}
            <Link to="/register">{t("Criar conta", "Sign up")}</Link>
          </p>
        </div>
      </div>
    </section>
  );
}
