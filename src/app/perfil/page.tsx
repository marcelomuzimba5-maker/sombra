
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

const provincias = [
  "Bengo", "Benguela", "Bié", "Cabinda", "Cuando",
  "Cuanza Norte", "Cuanza Sul", "Cunene", "Huambo",
  "Huíla", "Icolo e Bengo", "Luanda", "Lunda Norte",
  "Lunda Sul", "Malanje", "Moxico", "Moxico Leste",
  "Namibe", "Uíge", "Zaire"
];

export default function PerfilPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [userId, setUserId] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [province, setProvince] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [deletionDate, setDeletionDate] = useState<string | null>(null);
  const [deletionLoading, setDeletionLoading] = useState(false);

  useEffect(() => {
    async function carregarPerfil() {
      const { data: { user }, error: authError } =
        await supabase.auth.getUser();

      if (authError || !user) {
        router.replace("/entrar");
        return;
      }

      setUserId(user.id);
      setEmail(user.email || "");

      const { data, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      if (profileError) {
        setError("Não foi possível carregar o perfil.");
        setLoading(false);
        return;
      }

      if (data) {
        setUsername(data.username || "");
        setBio(data.bio || "");
        setProvince(data.province || "");
        setAvatarUrl(data.avatar_url || "");
      }

      const { data: pedido, error: pedidoError } = await supabase
        .from("account_deletion_requests")
        .select("scheduled_for, status")
        .eq("user_id", user.id)
        .eq("status", "pending")
        .maybeSingle();

      if (pedidoError) {
        setError("Não foi possível verificar o estado da eliminação da conta.");
      } else if (pedido?.scheduled_for) {
        setDeletionDate(pedido.scheduled_for);
      }

      setLoading(false);
    }

    carregarPerfil();
  }, [router]);

  async function guardarPerfil(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    const nome = username.trim();

    if (nome.length < 3 || nome.length > 30) {
      setError("O pseudónimo deve ter entre 3 e 30 caracteres.");
      return;
    }

    if (!/^[a-zA-Z0-9_]+$/.test(nome)) {
      setError("Usa apenas letras, números e underscore (_).");
      return;
    }

    setSaving(true);

    const { error: saveError } = await supabase
      .from("profiles")
      .upsert({
        id: userId,
        username: nome,
        bio: bio.trim(),
        province,
        avatar_url: avatarUrl.trim() || null,
        updated_at: new Date().toISOString()
      });

    if (saveError) {
      if (saveError.code === "23505") {
        setError("Este pseudónimo já está a ser utilizado.");
      } else {
        setError("Erro ao guardar o perfil: " + saveError.message);
      }
    } else {
      setMessage("O teu perfil foi guardado com sucesso!");
    }

    setSaving(false);
  }

  async function pedirEliminacao() {
    const confirmado = window.confirm(
      "Queres mesmo pedir a eliminação da tua conta? Terás 7 dias para cancelar. Se voltares a entrar, o pedido deverá ser cancelado."
    );

    if (!confirmado) return;

    setDeletionLoading(true);
    setError("");
    setMessage("");

    const { data, error: requestError } = await supabase.rpc(
      "request_account_deletion"
    );

    if (requestError) {
      setError("Não foi possível agendar a eliminação: " + requestError.message);
    } else {
      setDeletionDate(data);
      setMessage("Pedido registado. A tua conta está agendada para eliminação.");
    }

    setDeletionLoading(false);
  }

  async function cancelarEliminacao() {
    const confirmado = window.confirm(
      "Queres cancelar o pedido de eliminação e manter a tua conta?"
    );

    if (!confirmado) return;

    setDeletionLoading(true);
    setError("");
    setMessage("");

    const { error: cancelError } = await supabase.rpc(
      "cancel_account_deletion"
    );

    if (cancelError) {
      setError("Não foi possível cancelar o pedido: " + cancelError.message);
    } else {
      setDeletionDate(null);
      setMessage("Pedido de eliminação cancelado. A tua conta será mantida.");
    }

    setDeletionLoading(false);
  }

  if (loading) {
    return (
      <main className="profile-loading">
        <div className="loading-circle" />
        <p>A carregar o teu perfil...</p>

        <style jsx global>{`
          .profile-loading {
            min-height: 100vh;
            background: #08070b !important;
            color: #ffffff !important;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            font-family: Arial, sans-serif;
          }
          .loading-circle {
            width: 42px;
            height: 42px;
            border: 4px solid #352044;
            border-top-color: #b34aff;
            border-radius: 50%;
            animation: profileSpin 1s linear infinite;
          }
          @keyframes profileSpin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </main>
    );
  }

  return (
    <main className="profile-page">
      <header className="profile-topbar">
        <Link href="/" className="profile-logo">
          SOM<span>BRA</span>
        </Link>

        <Link href="/" className="profile-back">
          ← Voltar ao Mural
        </Link>
      </header>

      <div className="profile-background">
        <section className="profile-container">

          <div className="profile-heading">
            <div className="profile-avatar">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt="Fotografia do perfil"
                />
              ) : (
                <span>
                  {username ? username.charAt(0).toUpperCase() : "♟"}
                </span>
              )}
            </div>

            <div className="profile-tag">IDENTIDADE ANÓNIMA</div>

            <h1>O Meu Perfil</h1>

            <p>
              Na Sombra, és livre.
              <br />
              Constrói a tua identidade.
            </p>
          </div>

          <div className="profile-divider" />

          <form onSubmit={guardarPerfil} className="profile-form">

            <div className="field-group">
              <label htmlFor="username">Pseudónimo público</label>
              <input
                id="username"
                type="text"
                placeholder="Ex.: Sombra_123"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                maxLength={30}
                required
              />
              <small>Este será o nome que os outros utilizadores verão.</small>
            </div>

            <div className="field-group">
              <label htmlFor="bio">A minha biografia</label>
              <textarea
                id="bio"
                placeholder="Conta um pouco sobre ti, sem revelar a tua identidade..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                maxLength={160}
                rows={4}
              />
              <small className="character-count">
                {bio.length}/160 caracteres
              </small>
            </div>

            <div className="field-group">
              <label htmlFor="province">A minha província</label>
              <select
                id="province"
                value={province}
                onChange={(e) => setProvince(e.target.value)}
              >
                <option value="">Escolhe a tua província</option>
                {provincias.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>

            <div className="field-group">
              <label htmlFor="avatar">Fotografia do perfil</label>
              <input
                id="avatar"
                type="url"
                placeholder="https://..."
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
              />
              <small>Coloca um link de imagem, se quiseres.</small>
            </div>

            <div className="privacy-card">
              <span className="privacy-icon">🔒</span>
              <div>
                <strong>A tua privacidade importa</strong>
                <p>
                  O teu email não aparece no perfil público.
                  Usa um pseudónimo para proteger a tua identidade.
                </p>
              </div>
            </div>

            {error && (
              <div className="profile-error">{error}</div>
            )}

            {message && (
              <div className="profile-success">{message}</div>
            )}

            <button
              type="submit"
              className="save-profile"
              disabled={saving}
            >
              {saving ? "A guardar perfil..." : "Guardar Perfil"}
            </button>
          </form>

          <div className="account-card">
            <div className="account-icon">✉</div>
            <div>
              <span>Conta autenticada</span>
              <p>{email}</p>
            </div>
          </div>

          <section className="deletion-card">
            <div className="deletion-heading">
              <strong>Zona de segurança da conta</strong>
              <p>
                Podes pedir a eliminação da tua conta. O pedido tem um prazo
                de segurança de 7 dias.
              </p>
            </div>

            {deletionDate ? (
              <div className="deletion-pending">
                <strong>Eliminação agendada</strong>
                <p>
                  Data prevista:{" "}
                  {new Date(deletionDate).toLocaleString("pt-PT", {
                    dateStyle: "long",
                    timeStyle: "short",
                  })}
                </p>
                <p>
                  Se mudares de ideias, podes cancelar o pedido antes da
                  eliminação.
                </p>
                <button
                  type="button"
                  className="cancel-deletion"
                  onClick={cancelarEliminacao}
                  disabled={deletionLoading}
                >
                  {deletionLoading ? "A processar..." : "Cancelar eliminação"}
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="delete-account"
                onClick={pedirEliminacao}
                disabled={deletionLoading}
              >
                {deletionLoading ? "A processar..." : "Eliminar a minha conta"}
              </button>
            )}
          </section>

          <Link href="/" className="return-link">
            ← Regressar à SOMBRA
          </Link>

        </section>
      </div>

      <style jsx global>{`
        .profile-page,
        .profile-page * {
          box-sizing: border-box;
        }

        .profile-page {
          min-height: 100vh !important;
          background: #08070b !important;
          color: #ffffff !important;
          font-family: Arial, Helvetica, sans-serif !important;
        }

        .profile-topbar {
          height: 76px;
          padding: 0 7%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: #0b0810 !important;
          border-bottom: 1px solid #342044;
          position: relative;
          z-index: 2;
        }

        .profile-logo {
          color: #ffffff !important;
          text-decoration: none !important;
          font-size: 27px;
          font-weight: 900;
          letter-spacing: 3px;
        }

        .profile-logo span {
          color: #b34aff !important;
        }

        .profile-back {
          color: #d9b3f5 !important;
          text-decoration: none !important;
          font-size: 13px;
        }

        .profile-back:hover,
        .return-link:hover {
          color: #ffffff !important;
        }

        .profile-background {
          min-height: calc(100vh - 76px);
          padding: 48px 16px 65px;
          background:
            radial-gradient(ellipse at 50% 5%, #49116a 0%, transparent 36%),
            radial-gradient(ellipse at 10% 70%, #230d35 0%, transparent 35%),
            #08070b !important;
        }

        .profile-container {
          width: 100%;
          max-width: 570px;
          margin: 0 auto;
          padding: 36px;
          background: linear-gradient(145deg, #17101f, #100c16) !important;
          border: 1px solid #593071;
          border-radius: 23px;
          box-shadow: 0 20px 70px #00000080, 0 0 35px #a020f020;
          color: #ffffff !important;
        }

        .profile-heading {
          text-align: center;
        }

        .profile-avatar {
          width: 112px;
          height: 112px;
          margin: 0 auto 17px;
          border: 3px solid #bd62ff;
          border-radius: 50%;
          background: linear-gradient(135deg, #a020f0, #420078) !important;
          box-shadow: 0 0 32px #a020f066;
          display: flex;
          justify-content: center;
          align-items: center;
          overflow: hidden;
        }

        .profile-avatar span {
          color: #ffffff !important;
          font-size: 46px;
          font-weight: 900;
        }

        .profile-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .profile-tag {
          color: #d18aff !important;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 3px;
          margin-bottom: 12px;
        }

        .profile-heading h1 {
          color: #ffffff !important;
          font-size: 30px;
          font-weight: 900;
          margin: 0 0 10px;
        }

        .profile-heading p {
          color: #c5b5d0 !important;
          font-size: 14px;
          line-height: 1.7;
          margin: 0;
        }

        .profile-divider {
          height: 1px;
          background: linear-gradient(90deg, transparent, #713b91, transparent);
          margin: 30px 0;
        }

        .profile-form {
          display: flex;
          flex-direction: column;
          gap: 21px;
        }

        .field-group {
          display: flex;
          flex-direction: column;
          gap: 9px;
        }

        .field-group label {
          color: #f2e8fa !important;
          font-size: 13px;
          font-weight: 800;
        }

        .field-group input,
        .field-group textarea,
        .field-group select {
          display: block;
          width: 100%;
          min-height: 48px;
          padding: 13px 15px;
          background: #09070e !important;
          color: #ffffff !important;
          -webkit-text-fill-color: #ffffff !important;
          border: 1px solid #493457 !important;
          border-radius: 11px;
          outline: none;
          font-family: Arial, Helvetica, sans-serif;
          font-size: 14px;
          transition: border-color 0.2s, box-shadow 0.2s;
        }

        .field-group input::placeholder,
        .field-group textarea::placeholder {
          color: #897b94 !important;
          -webkit-text-fill-color: #897b94 !important;
          opacity: 1;
        }

        .field-group input:focus,
        .field-group textarea:focus,
        .field-group select:focus {
          border-color: #b34aff !important;
          box-shadow: 0 0 0 3px #a020f026;
        }

        .field-group textarea {
          min-height: 115px;
          resize: vertical;
          line-height: 1.6;
        }

        .field-group select option {
          background: #100c16 !important;
          color: #ffffff !important;
        }

        .field-group small {
          color: #a99bb4 !important;
          font-size: 11px;
          line-height: 1.5;
        }

        .character-count {
          text-align: right;
        }

        .privacy-card {
          display: flex;
          gap: 13px;
          align-items: flex-start;
          padding: 17px;
          background: #21132d !important;
          border: 1px solid #593071;
          border-radius: 13px;
        }

        .privacy-icon {
          font-size: 22px;
        }

        .privacy-card strong {
          color: #e6c5ff !important;
          font-size: 13px;
        }

        .privacy-card p {
          color: #c5b5d0 !important;
          font-size: 12px;
          line-height: 1.6;
          margin: 7px 0 0;
        }

        .profile-error,
        .profile-success {
          padding: 13px;
          border-radius: 10px;
          font-size: 13px;
          line-height: 1.5;
          overflow-wrap: anywhere;
        }

        .profile-error {
          background: #45191f !important;
          border: 1px solid #a83d4b;
          color: #ffd5d9 !important;
        }

        .profile-success {
          background: #123522 !important;
          border: 1px solid #287a48;
          color: #baffd0 !important;
        }

        .save-profile {
          width: 100%;
          min-height: 52px;
          margin-top: 2px;
          border: none !important;
          border-radius: 11px;
          background: linear-gradient(110deg, #8b00ff, #b84aff) !important;
          color: #ffffff !important;
          font-size: 15px;
          font-weight: 900;
          cursor: pointer;
          box-shadow: 0 5px 24px #a020f044;
          transition: transform 0.2s, box-shadow 0.2s;
        }

        .save-profile:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 30px #a020f077;
        }

        .save-profile:disabled {
          opacity: 0.6;
          cursor: wait;
          transform: none;
        }

        .account-card {
          display: flex;
          gap: 13px;
          align-items: center;
          margin-top: 28px;
          padding: 17px;
          border-radius: 12px;
          background: #0b0910 !important;
          border: 1px solid #30243a;
        }

        .account-icon {
          width: 40px;
          height: 40px;
          display: grid;
          place-items: center;
          border-radius: 10px;
          background: #291438 !important;
          color: #d18aff !important;
          font-size: 19px;
        }

        .account-card span {
          color: #a99bb4 !important;
          font-size: 11px;
        }

        .account-card p {
          color: #ffffff !important;
          font-size: 13px;
          margin: 5px 0 0;
          overflow-wrap: anywhere;
        }

        .deletion-card {
          margin-top: 25px;
          padding: 19px;
          border: 1px solid #71313d;
          border-radius: 13px;
          background: #190d13 !important;
        }

        .deletion-heading strong,
        .deletion-pending strong {
          display: block;
          color: #ffb8c2 !important;
          font-size: 14px;
        }

        .deletion-heading p,
        .deletion-pending p {
          color: #c9b5bd !important;
          font-size: 12px;
          line-height: 1.6;
          margin: 8px 0 14px;
        }

        .delete-account,
        .cancel-deletion {
          width: 100%;
          min-height: 45px;
          border: 1px solid #a83d4b !important;
          border-radius: 9px;
          background: #5b1b2a !important;
          color: #ffffff !important;
          font-weight: 800;
          cursor: pointer;
        }

        .cancel-deletion {
          border-color: #6b3b91 !important;
          background: #35164d !important;
        }

        .delete-account:disabled,
        .cancel-deletion:disabled {
          opacity: 0.6;
          cursor: wait;
        }

        .return-link {
          display: block;
          text-align: center;
          margin-top: 25px;
          color: #c99be9 !important;
          font-size: 12px;
          text-decoration: none !important;
        }

        @media (max-width: 600px) {
          .profile-topbar {
            height: 65px;
            padding: 0 17px;
          }

          .profile-logo {
            font-size: 22px;
          }

          .profile-background {
            padding: 25px 12px 40px;
          }

          .profile-container {
            padding: 25px 19px;
            border-radius: 17px;
          }

          .profile-avatar {
            width: 95px;
            height: 95px;
          }

          .profile-heading h1 {
            font-size: 25px;
          }

          .profile-back {
            font-size: 11px;
          }
        }

        @media (max-width: 360px) {
          .profile-container {
            padding: 21px 14px;
          }
        }
      `}</style>
    </main>
  );
}