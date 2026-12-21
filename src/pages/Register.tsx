import { useText } from "../studio/data";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { getApiErrorMessage } from "../services/errors";

export default function Register() {
  const navigate = useNavigate();
  const t = useText();
  const { register } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();

    try {
      setLoading(true);
      await register(name, email, password);
      navigate("/dashboard");
    } catch (error) {
      alert(
        getApiErrorMessage(
          error,
          t(
            "Erro ao criar conta. Confira os dados (a senha precisa ter de 6 a 72 caracteres).",
            "Check your details. Passwords must contain between 6 and 72 characters.",
          ),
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
          <h2>{t("Criar nova conta", "Create your account")}</h2>

          <form onSubmit={handleRegister} className="auth-form">
            <input
              type="text"
              placeholder={t("Seu nome", "Your name")}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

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
                ? t("Criando...", "Creating account...")
                : t("Criar conta", "Sign up")}
            </button>
          </form>

          <p className="auth-footer">
            {t("Já tem conta?", "Already have an account?")}{" "}
            <Link to="/login">{t("Entrar", "Log in")}</Link>
          </p>
        </div>
      </div>
    </section>
  );
}
