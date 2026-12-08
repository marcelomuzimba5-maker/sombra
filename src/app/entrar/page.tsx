"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function EntrarPage() {
  const [modo, setModo] = useState<"entrar" | "registar">("entrar");
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function tratarFormulario(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro("");
    setMensagem("");
    setCarregando(true);

    try {
      if (modo === "registar") {
        if (senha.length < 8) {
          setErro("A palavra-passe deve ter pelo menos 8 caracteres.");
          return;
        }

        const { data, error } = await supabase.auth.signUp({
          email,
          password: senha,
          options: {
            data: {
              full_name: nome,
            },
          },
        });

        if (error) throw error;

        if (data.session) {
          window.location.href = "/";
        } else {
          setMensagem(
            "Conta criada! Verifica o teu email para confirmar o registo."
          );
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password: senha,
        });

        if (error) throw error;

        window.location.href = "/";
      }
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Ocorreu um erro. Tenta novamente."
      );
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className="auth-page">
      <style jsx global>{`
        * {
          box-sizing: border-box;
        }

        body {
          margin: 0;
          background: #08070b;
          color: white;
          font-family: Arial, sans-serif;
        }

        .auth-page {
          min-height: 100vh;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 25px;
          background:
            radial-gradient(ellipse at 50% 10%, #42145d 0%, transparent 45%),
            #08070b;
        }

        .auth-card {
          width: 100%;
          max-width: 430px;
          background: #110d16;
          border: 1px solid #54216f;
          border-radius: 20px;
          padding: 35px;
          box-shadow: 0 0 45px #a020f022;
        }

        .auth-logo {
          text-align: center;
          font-size: 34px;
          font-weight: 900;
          letter-spacing: 5px;
        }

        .auth-logo span {
          color: #b34aff;
        }

        .auth-tagline {
          text-align: center;
          color: #a99ab5;
          font-size: 12px;
          margin-top: 8px;
        }

        .auth-title {
          text-align: center;
          font-size: 23px;
          margin: 32px 0 8px;
        }

        .auth-description {
          text-align: center;
          color: #a99ab5;
          font-size: 13px;
          margin-bottom: 25px;
          line-height: 1.6;
        }

        .auth-field {
          margin-bottom: 17px;
        }

        .auth-field label {
          display: block;
          font-size: 12px;
          color: #d4c5df;
          margin-bottom: 9px;
        }

        .auth-field input {
          width: 100%;
          padding: 14px;
          border-radius: 9px;
          border: 1px solid #392047;
          background: #1a1220;
          color: white;
          outline: none;
          font-size: 13px;
        }

        .auth-field input:focus {
          border-color: #b34aff;
        }

        .auth-submit {
          width: 100%;
          border: 0;
          padding: 15px;
          margin-top: 8px;
          border-radius: 9px;
          background: linear-gradient(110deg, #8b00ff, #b44aff);
          color: white;
          font-weight: bold;
          cursor: pointer;
        }

        .auth-submit:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .auth-switch {
          text-align: center;
          color: #b9a9c5;
          font-size: 12px;
          margin-top: 24px;
        }

        .auth-switch button {
          background: transparent;
          border: 0;
          color: #c879ff;
          cursor: pointer;
          font-weight: bold;
        }

        .auth-message {
          padding: 12px;
          border-radius: 8px;
          font-size: 12px;
          line-height: 1.6;
          margin-bottom: 15px;
          overflow-wrap: anywhere;
        }

        .auth-error {
          background: #431b27;
          color: #ffb4c2;
        }

        .auth-success {
          background: #183526;
          color: #a9f0c2;
        }

        .auth-back {
          display: block;
          text-align: center;
          color: #b9a9c5;
          text-decoration: none;
          font-size: 12px;
          margin-top: 25px;
        }

        @media (max-width: 480px) {
          .auth-card {
            padding: 25px 20px;
          }
        }
      `}</style>

      <section className="auth-card">
        <div className="auth-logo">
          SOM<span>B</span>RA
        </div>

        <div className="auth-tagline">
          Na Sombra, és livre.
        </div>

        <h1 className="auth-title">
          {modo === "entrar"
            ? "Bem-vindo de volta"
            : "Entra na Sombra"}
        </h1>

        <p className="auth-description">
          {modo === "entrar"
            ? "A tua voz merece ser ouvida. Entra anonimamente."
            : "Cria a tua conta e começa a falar livremente."}
        </p>

        {erro && (
          <div className="auth-message auth-error">
            {erro}
          </div>
        )}

        {mensagem && (
          <div className="auth-message auth-success">
            {mensagem}
          </div>
        )}

        <form onSubmit={tratarFormulario}>
          {modo === "registar" && (
            <div className="auth-field">
              <label>Nome de apresentação</label>
              <input
                type="text"
                placeholder="Como queres ser chamado?"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                required
              />
            </div>
          )}

          <div className="auth-field">
            <label>Email</label>
            <input
              type="email"
              placeholder="O teu email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="auth-field">
            <label>Palavra-passe</label>
            <input
              type="password"
              placeholder="Mínimo de 8 caracteres"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              minLength={8}
              required
            />
          </div>

          <button
            type="submit"
            className="auth-submit"
            disabled={carregando}
          >
            {carregando
              ? "A processar..."
              : modo === "entrar"
                ? "Entrar na Sombra"
                : "Criar a minha conta"}
          </button>
        </form>

        <div className="auth-switch">
          {modo === "entrar"
            ? "Ainda não tens conta?"
            : "Já tens uma conta?"}

          <button
            onClick={() => {
              setModo(modo === "entrar" ? "registar" : "entrar");
              setErro("");
              setMensagem("");
            }}
          >
            {modo === "entrar" ? " Criar conta" : " Iniciar sessão"}
          </button>
        </div>

        <Link href="/" className="auth-back">
          ← Voltar ao Mural das Sombras
        </Link>
      </section>
    </main>
  );
}