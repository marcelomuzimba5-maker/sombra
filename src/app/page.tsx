
"use client";

import { useState } from "react";
import Link from "next/link";

type Post = {
  id: number;
  category: string;
  province: string;
  text: string;
  likes: number;
  comments: number;
  time: string;
};

// O mural começa sem publicações fictícias.
const initialPosts: Post[] = [];

const categories = ["Todos", "Desabafo", "Amor", "Segredos", "Confissões"];

export default function Home() {
  const [activeCategory, setActiveCategory] = useState("Todos");
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [likedPosts, setLikedPosts] = useState<number[]>([]);
  const [newPost, setNewPost] = useState("");
  const [showComposer, setShowComposer] = useState(false);

  const filteredPosts =
    activeCategory === "Todos"
      ? posts
      : posts.filter((post) => post.category === activeCategory);

  function toggleLike(id: number) {
    const alreadyLiked = likedPosts.includes(id);

    setLikedPosts((current) =>
      alreadyLiked
        ? current.filter((postId) => postId !== id)
        : [...current, id]
    );

    setPosts((current) =>
      current.map((post) =>
        post.id === id
          ? { ...post, likes: post.likes + (alreadyLiked ? -1 : 1) }
          : post
      )
    );
  }

  function publishPost() {
    if (!newPost.trim()) return;

    const post: Post = {
      id: Date.now(),
      category: "Confissões",
      province: "Angola",
      text: newPost.trim(),
      likes: 0,
      comments: 0,
      time: "Agora",
    };

    setPosts((current) => [post, ...current]);
    setNewPost("");
    setShowComposer(false);
    setActiveCategory("Todos");
  }

  return (
    <main className="sombra">
      <style jsx global>{`
        * {
          box-sizing: border-box;
        }

        body {
          margin: 0;
          background: #08070b;
          color: #f5f1fa;
          font-family: Arial, Helvetica, sans-serif;
        }

        button {
          font: inherit;
        }

        .sombra {
          min-height: 100vh;
          background:
            radial-gradient(ellipse at 50% 0%, #35104c 0%, transparent 38%),
            #08070b;
          padding-bottom: 90px;
        }

        .topbar {
          height: 75px;
          border-bottom: 1px solid #291735;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 7%;
          background: rgba(8, 7, 11, 0.94);
          position: sticky;
          top: 0;
          z-index: 10;
          backdrop-filter: blur(14px);
        }

        .logo {
          font-size: 27px;
          font-weight: 900;
          letter-spacing: 4px;
          color: white;
        }

        .logo span {
          color: #b34aff;
        }

        .tagline {
          font-size: 11px;
          color: #a99ab5;
          margin-top: 4px;
        }

        .top-actions {
          display: flex;
          align-items: center;
          gap: 13px;
        }

        .icon-button {
          background: #17101e;
          border: 1px solid #392047;
          color: white;
          border-radius: 50%;
          width: 39px;
          height: 39px;
          cursor: pointer;
        }

        .avatar {
          background: linear-gradient(135deg, #a020f0, #4a176d);
          width: 39px;
          height: 39px;
          border-radius: 50%;
          display: grid;
          place-items: center;
          font-size: 18px;
          color: white;
          text-decoration: none;
          cursor: pointer;
        }

        .layout {
          max-width: 1120px;
          margin: 35px auto;
          padding: 0 20px;
          display: grid;
          grid-template-columns: 225px minmax(0, 620px) 210px;
          gap: 25px;
          align-items: start;
        }

        .side-card {
          background: #110d16;
          border: 1px solid #302039;
          border-radius: 15px;
          padding: 19px;
          margin-bottom: 17px;
        }

        .side-title {
          font-size: 12px;
          color: #b9a7c5;
          letter-spacing: 1px;
          margin-bottom: 16px;
        }

        .side-link {
          padding: 11px 8px;
          display: flex;
          gap: 10px;
          align-items: center;
          color: #d7cbdc;
          font-size: 13px;
          border-radius: 8px;
          text-decoration: none;
          transition: background 0.2s, color 0.2s;
        }

        .side-link:hover {
          background: #291438;
          color: #d69aff;
        }

        .side-link.active {
          background: #291438;
          color: #d69aff;
        }

        .hero {
          padding: 24px;
          border-radius: 17px;
          border: 1px solid #572776;
          background: linear-gradient(125deg, #291039, #120d19 75%);
          margin-bottom: 22px;
          box-shadow: 0 0 35px #8b00ff12;
        }

        .hero h1 {
          font-size: 27px;
          margin: 0 0 9px;
        }

        .hero h1 span {
          color: #c05aff;
        }

        .hero p {
          color: #c1b2cb;
          font-size: 13px;
          line-height: 1.6;
          margin: 0;
        }

        .section-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin: 25px 0 15px;
        }

        .section-heading h2 {
          font-size: 17px;
          margin: 0;
        }

        .section-heading small {
          color: #a65ae0;
          font-size: 11px;
        }

        .composer {
          background: #110d16;
          border: 1px solid #392047;
          border-radius: 14px;
          padding: 16px;
          margin-bottom: 19px;
        }

        .composer-top {
          display: flex;
          gap: 12px;
          align-items: center;
        }

        .composer-button {
          flex: 1;
          background: #1d1524;
          color: #aa9bb5;
          border: 1px solid #392047;
          border-radius: 25px;
          padding: 13px 16px;
          text-align: left;
          cursor: pointer;
          font-size: 12px;
        }

        .purple-button {
          background: linear-gradient(110deg, #8b00ff, #b44aff);
          color: white;
          border: 0;
          padding: 11px 17px;
          border-radius: 9px;
          cursor: pointer;
          font-weight: bold;
          font-size: 12px;
        }

        .categories {
          display: flex;
          gap: 8px;
          overflow-x: auto;
          padding-bottom: 7px;
          scrollbar-width: none;
        }

        .category {
          white-space: nowrap;
          border: 1px solid #382443;
          background: #120d17;
          color: #bbaac7;
          border-radius: 22px;
          padding: 9px 14px;
          font-size: 11px;
          cursor: pointer;
        }

        .category.selected {
          background: #42165f;
          border-color: #a020f0;
          color: white;
        }

        .post {
          background: #110d16;
          border: 1px solid #302039;
          border-radius: 14px;
          padding: 19px;
          margin-bottom: 14px;
        }

        .post-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .post-user {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .anonymous-icon {
          width: 39px;
          height: 39px;
          border-radius: 50%;
          background: #321442;
          display: grid;
          place-items: center;
          font-size: 19px;
        }

        .post-user strong {
          font-size: 12px;
        }

        .post-user small {
          display: block;
          color: #91839c;
          font-size: 10px;
          margin-top: 4px;
        }

        .post-category {
          color: #d29aff;
          background: #321442;
          padding: 6px 10px;
          border-radius: 20px;
          font-size: 10px;
        }

        .post-text {
          color: #e4dce9;
          font-size: 14px;
          line-height: 1.8;
          margin: 19px 0;
        }

        .post-actions {
          border-top: 1px solid #2b2032;
          padding-top: 14px;
          display: flex;
          gap: 24px;
        }

        .post-action {
          border: 0;
          background: transparent;
          color: #a99bb3;
          cursor: pointer;
          font-size: 12px;
        }

        .post-action.liked {
          color: #d17aff;
        }

        .empty-posts {
          background: #110d16;
          border: 1px solid #302039;
          border-radius: 14px;
          padding: 35px 20px;
          text-align: center;
          margin-top: 14px;
        }

        .empty-icon {
          width: 55px;
          height: 55px;
          margin: 0 auto 15px;
          border-radius: 50%;
          background: #321442;
          color: #d29aff;
          display: grid;
          place-items: center;
          font-size: 25px;
        }

        .empty-posts strong {
          display: block;
          font-size: 14px;
          margin-bottom: 9px;
        }

        .empty-posts p {
          color: #a99bb3;
          font-size: 12px;
          line-height: 1.7;
          margin: 0;
        }

        .right-highlight {
          text-align: center;
          background: linear-gradient(150deg, #35134c, #130d19);
          border: 1px solid #67328a;
        }

        .right-highlight .big {
          font-size: 29px;
          margin-bottom: 10px;
        }

        .right-highlight p {
          font-size: 12px;
          color: #c5b4d0;
          line-height: 1.6;
        }

        .bottom-nav {
          display: none;
        }

        .composer textarea {
          width: 100%;
          min-height: 105px;
          resize: vertical;
          background: #1a1220;
          border: 1px solid #493056;
          color: white;
          border-radius: 10px;
          padding: 13px;
          margin: 15px 0;
          font: inherit;
          font-size: 13px;
        }

        @media (max-width: 900px) {
          .layout {
            grid-template-columns: 190px minmax(0, 1fr);
          }

          .right-column {
            display: none;
          }
        }

        @media (max-width: 650px) {
          .topbar {
            height: 65px;
            padding: 0 17px;
          }

          .logo {
            font-size: 23px;
          }

          .tagline {
            font-size: 9px;
          }

          .layout {
            display: block;
            margin: 18px auto;
            padding: 0 13px;
          }

          .left-column {
            display: none;
          }

          .hero {
            padding: 20px;
          }

          .hero h1 {
            font-size: 23px;
          }

          .post {
            padding: 15px;
          }

          .post-actions {
            gap: 12px;
            flex-wrap: wrap;
          }

          .bottom-nav {
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            height: 68px;
            background: #100b15;
            border-top: 1px solid #382047;
            display: flex;
            align-items: center;
            justify-content: space-around;
            z-index: 20;
          }

          .nav-item {
            background: transparent;
            border: 0;
            color: #a99bb5;
            font-size: 10px;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 5px;
            cursor: pointer;
            text-decoration: none;
          }

          .nav-item span:first-child {
            font-size: 20px;
          }

          .nav-item.active {
            color: #d18aff;
          }

          .nav-publish {
            background: #941aff;
            color: white;
            width: 45px;
            height: 45px;
            border-radius: 50%;
            font-size: 25px;
            display: grid;
            place-items: center;
            margin-top: -22px;
            border: 4px solid #100b15;
          }
        }
      `}</style>

      <header className="topbar">
        <div>
          <div className="logo">SOM<span>B</span>RA</div>
          <div className="tagline">Na Sombra, és livre.</div>
        </div>

        <div className="top-actions">
          <button className="icon-button" aria-label="Notificações">
            ♧
          </button>

          <Link
            href="/perfil"
            className="avatar"
            aria-label="Abrir o meu perfil"
            title="Meu perfil"
          >
            ♟
          </Link>
        </div>
      </header>

      <div className="layout">
        <aside className="left-column">
          <div className="side-card">
            <div className="side-title">MENU PRINCIPAL</div>

            <Link href="/" className="side-link active">
              ⌂ Mural das Sombras
            </Link>

            <div className="side-link">⌕ Explorar</div>
            <div className="side-link">✉ Caixa anónima</div>

            <Link href="/comunidades" className="side-link">
              ◉ Comunidades
            </Link>

            <div className="side-link">♧ Mensagens</div>

            <Link href="/perfil" className="side-link">
              ♙ Meu perfil
            </Link>
          </div>

          <div className="side-card">
            <div className="side-title">A TUA LIBERDADE</div>
            <p style={{ color: "#bcaec7", fontSize: 12, lineHeight: 1.7 }}>
              Aqui podes falar livremente. Protege a tua privacidade e respeita
              os outros.
            </p>
          </div>
        </aside>

        <section>
          <div className="hero">
            <h1>
              Bem-vindo ao <span>SOMBRA</span>
            </h1>
            <p>
              Aqui, ninguém sabe quem és. Fala tudo. Partilha o que sentes,
              sem revelar a tua identidade.
            </p>
          </div>

          <div className="composer">
            <div className="composer-top">
              <div className="anonymous-icon">♟</div>

              <button
                className="composer-button"
                onClick={() => setShowComposer(!showComposer)}
              >
                O que queres contar hoje, anonimamente?
              </button>
            </div>

            {showComposer && (
              <>
                <textarea
                  value={newPost}
                  onChange={(event) => setNewPost(event.target.value)}
                  placeholder="Escreve aqui o que tens no coração..."
                  maxLength={1000}
                />

                <div style={{ display: "flex", justifyContent: "flex-end" }}>
                  <button className="purple-button" onClick={publishPost}>
                    Publicar anonimamente
                  </button>
                </div>
              </>
            )}
          </div>

          <div className="section-heading">
            <h2>Mural das Sombras</h2>
            <small>ANGOLA</small>
          </div>

          <div className="categories">
            {categories.map((category) => (
              <button
                key={category}
                className={`category ${
                  activeCategory === category ? "selected" : ""
                }`}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="section-heading">
            <h2>Publicações recentes</h2>
            <small>Em destaque</small>
          </div>

          {filteredPosts.length > 0 ? (
            filteredPosts.map((post) => (
              <article className="post" key={post.id}>
                <div className="post-header">
                  <div className="post-user">
                    <div className="anonymous-icon">♟</div>

                    <div>
                      <strong>Alguém na Sombra</strong>
                      <small>
                        {post.province} · {post.time}
                      </small>
                    </div>
                  </div>

                  <span className="post-category">{post.category}</span>
                </div>

                <p className="post-text">{post.text}</p>

                <div className="post-actions">
                  <button
                    className={`post-action ${
                      likedPosts.includes(post.id) ? "liked" : ""
                    }`}
                    onClick={() => toggleLike(post.id)}
                  >
                    ♥ {post.likes} Gostos
                  </button>

                  <button className="post-action">
                    ◯ {post.comments} Comentários
                  </button>

                  <button
                    className="post-action"
                    onClick={() =>
                      navigator.clipboard?.writeText(post.text)
                    }
                  >
                    ↗ Partilhar
                  </button>
                </div>
              </article>
            ))
          ) : (
            <div className="empty-posts">
              <div className="empty-icon">♟</div>
              <strong>Ainda não existem publicações.</strong>
              <p>
                Sê o primeiro a partilhar algo na Sombra.
                A tua voz também merece ser ouvida.
              </p>
            </div>
          )}
        </section>

        <aside className="right-column">
          <div className="side-card right-highlight">
            <div className="big">✉</div>
            <strong>A tua caixa anónima</strong>
            <p>
              Recebe mensagens de pessoas que querem falar contigo.
            </p>
            <button className="purple-button">Explorar</button>
          </div>

          <div className="side-card">
            <div className="side-title">SOMBRA EM ANGOLA</div>
            <p style={{ color: "#c1b2cb", fontSize: 12 }}>
              Uma voz livre em cada província.
            </p>
            <p style={{ color: "#a65ae0", fontSize: 12 }}>
              18 províncias
            </p>
          </div>
        </aside>
      </div>

      <nav className="bottom-nav">
        <Link href="/" className="nav-item active">
          <span>⌂</span>
          Início
        </Link>

        <Link href="/comunidades" className="nav-item">
          <span>◉</span>
          Comunidades
        </Link>

        <button
          className="nav-item"
          onClick={() => setShowComposer(true)}
        >
          <span className="nav-publish">+</span>
        </button>

        <button className="nav-item">
          <span>♧</span>
          Alertas
        </button>

        <Link href="/perfil" className="nav-item">
          <span>♙</span>
          Perfil
        </Link>
      </nav>
    </main>
  );
}
