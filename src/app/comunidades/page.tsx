
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Community = {
  id: string;
  name: string;
  description: string;
  category: string;
  created_by: string;
  created_at: string;
  community_members: { user_id: string }[];
};

const categorias = [
  "Desabafos",
  "Amor",
  "Segredos",
  "Sociedade",
  "Outros",
];

export default function ComunidadesPage() {
  const [comunidades, setComunidades] = useState<Community[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [pesquisa, setPesquisa] = useState("");
  const [categoria, setCategoria] = useState("Todas");
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [novaCategoria, setNovaCategoria] = useState("Desabafos");
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [processando, setProcessando] = useState(false);
  const [erro, setErro] = useState("");

  async function carregarComunidades() {
    setCarregando(true);
    setErro("");

    const { data: authData } = await supabase.auth.getUser();
    const utilizador = authData.user;

    setUserId(utilizador?.id ?? null);

    const { data, error } = await supabase
      .from("communities")
      .select(`
        id,
        name,
        description,
        category,
        created_by,
        created_at,
        community_members(user_id)
      `)
      .order("created_at", { ascending: false });

    if (error) {
      setErro("Não foi possível carregar as comunidades: " + error.message);
      setComunidades([]);
    } else {
      setComunidades((data ?? []) as unknown as Community[]);
    }

    setCarregando(false);
  }

  useEffect(() => {
    void carregarComunidades();
  }, []);

  async function criarComunidade(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro("");

    if (!userId) {
      setErro("Tens de iniciar sessão para criar uma comunidade.");
      return;
    }

    setProcessando(true);

    const { error } = await supabase.from("communities").insert({
      name: nome.trim(),
      description: descricao.trim(),
      category: novaCategoria,
      created_by: userId,
    });

    if (error) {
      setErro("Erro ao criar comunidade: " + error.message);
    } else {
      setNome("");
      setDescricao("");
      setNovaCategoria("Desabafos");
      setMostrarFormulario(false);
      await carregarComunidades();
    }

    setProcessando(false);
  }

  async function entrarOuSair(comunidade: Community) {
    setErro("");

    if (!userId) {
      setErro("Inicia sessão para entrar numa comunidade.");
      return;
    }

    setProcessando(true);

    const jaEntrou = comunidade.community_members.some(
      (membro) => membro.user_id === userId
    );

    let error;

    if (jaEntrou) {
      const resultado = await supabase
        .from("community_members")
        .delete()
        .eq("community_id", comunidade.id)
        .eq("user_id", userId);

      error = resultado.error;
    } else {
      const resultado = await supabase
        .from("community_members")
        .insert({
          community_id: comunidade.id,
          user_id: userId,
        });

      error = resultado.error;
    }

    if (error) {
      setErro("Não foi possível atualizar a participação: " + error.message);
    } else {
      await carregarComunidades();
    }

    setProcessando(false);
  }

  const filtradas = comunidades.filter((comunidade) => {
    const correspondePesquisa =
      comunidade.name.toLowerCase().includes(pesquisa.toLowerCase()) ||
      comunidade.description.toLowerCase().includes(pesquisa.toLowerCase());

    const correspondeCategoria =
      categoria === "Todas" || comunidade.category === categoria;

    return correspondePesquisa && correspondeCategoria;
  });

  return (
    <main className="pagina">
      <header className="topo">
        <Link href="/" className="logo">
          SOMBRA<span>.</span>
        </Link>
        <Link href="/" className="voltar">← Voltar ao mural</Link>
      </header>

      <section className="conteudo">
        <div className="introducao">
          <span className="etiqueta">A TUA COMUNIDADE</span>
          <h1>Comunidades da <span>Sombra</span></h1>
          <p>
            Encontra pessoas que partilham os teus interesses.
            Aqui podes conversar livremente e continuar anónimo.
          </p>
        </div>

        <div className="acoes">
          <input
            type="search"
            placeholder="Pesquisar comunidades..."
            value={pesquisa}
            onChange={(e) => setPesquisa(e.target.value)}
          />

          <button
            className="botao-criar"
            onClick={() => setMostrarFormulario(!mostrarFormulario)}
          >
            + Criar comunidade
          </button>
        </div>

        {!userId && (
          <p className="aviso">
            <Link href="/entrar">Inicia sessão</Link> para criar comunidades
            ou participar nelas.
          </p>
        )}

        {mostrarFormulario && (
          <form className="formulario" onSubmit={criarComunidade}>
            <h2>Criar nova comunidade</h2>

            <label>Nome da comunidade</label>
            <input
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex.: Conversas da Madrugada"
              minLength={3}
              maxLength={60}
              required
            />

            <label>Descrição</label>
            <textarea
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Sobre o que será esta comunidade?"
              maxLength={300}
              required
            />

            <label>Categoria</label>
            <select
              value={novaCategoria}
              onChange={(e) => setNovaCategoria(e.target.value)}
            >
              {categorias.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>

            <button type="submit" disabled={processando}>
              {processando ? "A criar..." : "Criar comunidade"}
            </button>
          </form>
        )}

        <div className="filtros">
          {["Todas", ...categorias].map((item) => (
            <button
              key={item}
              className={categoria === item ? "ativo" : ""}
              onClick={() => setCategoria(item)}
            >
              {item}
            </button>
          ))}
        </div>

        {erro && <p className="erro">{erro}</p>}

        {carregando ? (
          <p className="estado">A carregar comunidades...</p>
        ) : filtradas.length === 0 ? (
          <p className="estado">Ainda não existem comunidades nesta categoria.</p>
        ) : (
          <div className="grelha">
            {filtradas.map((comunidade) => {
              const membros = comunidade.community_members ?? [];
              const jaEntrou = membros.some(
                (membro) => membro.user_id === userId
              );

              return (
                <article className="cartao" key={comunidade.id}>
                  <span className="categoria">{comunidade.category}</span>
                  <h2>{comunidade.name}</h2>
                  <p>{comunidade.description}</p>

                  <div className="rodape-cartao">
                    <span>
                      {membros.length} {membros.length === 1 ? "membro" : "membros"}
                    </span>

                    <button
                      onClick={() => entrarOuSair(comunidade)}
                      disabled={processando || !userId}
                      className={jaEntrou ? "sair" : "entrar"}
                    >
                      {jaEntrou ? "Sair" : "Participar"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <style jsx global>{`
        * { box-sizing: border-box; }

        body {
          margin: 0;
          background: #080808;
          color: white;
          font-family: Arial, sans-serif;
        }

        .pagina { min-height: 100vh; }

        .topo {
          height: 70px;
          padding: 0 7%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid #242424;
        }

        .logo {
          font-size: 25px;
          font-weight: 900;
          color: white;
          text-decoration: none;
        }

        .logo span, .introducao h1 span { color: #a020f0; }

        .voltar { color: #aaa; text-decoration: none; }

        .conteudo {
          width: 90%;
          max-width: 1100px;
          margin: 55px auto;
        }

        .introducao { margin-bottom: 35px; }
        .etiqueta { color: #a020f0; font-size: 12px; font-weight: bold; letter-spacing: 2px; }
        .introducao h1 { font-size: clamp(28px, 5vw, 43px); margin: 12px 0; }
        .introducao p { color: #aaa; line-height: 1.7; max-width: 600px; }

        .acoes { display: flex; gap: 12px; margin: 25px 0; }
        .acoes input {
          flex: 1;
          min-width: 0;
          padding: 15px;
          border-radius: 9px;
          border: 1px solid #333;
          background: #151515;
          color: white;
        }

        button {
          cursor: pointer;
          font-weight: bold;
          border: none;
        }

        button:disabled { opacity: .5; cursor: not-allowed; }

        .botao-criar, .formulario button {
          background: #a020f0;
          color: white;
          padding: 14px 18px;
          border-radius: 9px;
        }

        .aviso, .estado { color: #aaa; margin: 25px 0; }
        .aviso a { color: #b65aff; }

        .formulario {
          display: flex;
          flex-direction: column;
          gap: 12px;
          background: #141414;
          border: 1px solid #333;
          border-radius: 12px;
          padding: 22px;
          margin: 25px 0;
        }

        .formulario h2 { margin-top: 0; }
        .formulario label { color: #ccc; font-size: 14px; }
        .formulario input, .formulario textarea, .formulario select {
          width: 100%;
          padding: 13px;
          border-radius: 8px;
          border: 1px solid #383838;
          background: #090909;
          color: white;
          font: inherit;
        }

        .formulario textarea { min-height: 90px; resize: vertical; }

        .filtros { display: flex; gap: 9px; flex-wrap: wrap; margin: 30px 0; }
        .filtros button {
          color: #ccc;
          background: #191919;
          border: 1px solid #333;
          padding: 10px 16px;
          border-radius: 30px;
        }

        .filtros button.ativo {
          color: white;
          background: #64109b;
          border-color: #a020f0;
        }

        .grelha {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 18px;
        }

        .cartao {
          background: #141414;
          border: 1px solid #292929;
          border-radius: 13px;
          padding: 22px;
        }

        .categoria { color: #bd70f5; font-size: 12px; }
        .cartao h2 { font-size: 20px; margin: 12px 0; }
        .cartao p { color: #aaa; line-height: 1.6; min-height: 45px; }

        .rodape-cartao {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          margin-top: 20px;
          color: #999;
          font-size: 13px;
        }

        .entrar, .sair {
          padding: 10px 15px;
          border-radius: 7px;
          color: white;
          background: #8b16ce;
        }

        .sair { background: #333; }
        .erro { color: #ff7777; background: #2a1111; padding: 12px; border-radius: 8px; }

        @media (max-width: 650px) {
          .topo { padding: 0 5%; }
          .conteudo { margin: 35px auto; }
          .acoes { flex-direction: column; }
          .grelha { grid-template-columns: 1fr; }
          .cartao { padding: 18px; }
        }
      `}</style>
    </main>
  );
}
