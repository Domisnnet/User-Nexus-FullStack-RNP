import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import axios from "axios";
import "./App.css";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3001/";
const API_USUARIOS_URL = `${API_BASE_URL}usuarios`;

type Usuario = { id: number; nome: string; email: string; };

export default function App() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [status, setStatus] = useState("Pronto para cadastrar");
  const [temErro, setTemErro] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [temaEscuro, setTemaEscuro] = useState(false);
  async function carregarUsuarios() {
    try { const resposta = await axios.get(API_USUARIOS_URL); setUsuarios(resposta.data);
    } catch { setStatus("Erro ao carregar usuarios"); setTemErro(true); }
  }

  useEffect(() => {
    if (localStorage.getItem("tema") === "dark") setTemaEscuro(true);
    carregarUsuarios();
  }, []);

  useEffect(() => { document.body.classList.toggle("dark-mode", temaEscuro);
    localStorage.setItem("tema", temaEscuro ? "dark" : "light");
  }, [temaEscuro]);

  function limparFormulario() { setNome(""); setEmail(""); setEditandoId(null); }

  function iniciarEdicao(usuario: Usuario) {
    setNome(usuario.nome);
    setEmail(usuario.email);
    setEditandoId(usuario.id);
    setStatus(`Editando ${usuario.nome}`);
    setTemErro(false);
  }

  async function salvarUsuario(evento: FormEvent) {
    evento.preventDefault();
    setCarregando(true);
    try {
      if (editandoId) {
        await axios.put(`${API_USUARIOS_URL}/${editandoId}`, { nome, email });
        setStatus("Usuario atualizado com sucesso");
      } else {
        await axios.post(API_USUARIOS_URL, { nome, email });
        setStatus("Usuario cadastrado com sucesso");
      }
      setTemErro(false);
      limparFormulario();
      await carregarUsuarios();
    } catch {
      setStatus("Erro desconhecido ao cadastrar");
      setTemErro(true);
    } finally {
      setCarregando(false);
    }
  }

  async function deletarUsuario(id: number) {
    if (!confirm("Deletar este usuario?")) return;
    try {
      await axios.delete(`${API_USUARIOS_URL}/${id}`);
      setStatus("Usuario deletado com sucesso");
      setTemErro(false);
      await carregarUsuarios();
    } catch {
      setStatus("Erro ao deletar usuario");
      setTemErro(true);
    }
  }

  return (
    <>
      <header className="topo">
        <div>
          <h1>User Nexus</h1>
          <p>Full Stack CRUD - React + Node + Prisma</p>
        </div>
        <button
          className="toggle-theme"
          type="button"
          aria-label="Alternar tema"
          onClick={() => setTemaEscuro((atual) => !atual)}
        >
          {temaEscuro ? (
            <svg
              className="icon moon"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
            </svg>
          ) : (
            <svg
              className="icon sun"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="5"></circle>
              <line x1="12" y1="1" x2="12" y2="3"></line>
              <line x1="12" y1="21" x2="12" y2="23"></line>
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
              <line x1="1" y1="12" x2="3" y2="12"></line>
              <line x1="21" y1="12" x2="23" y2="23"></line>
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
            </svg>
          )}
        </button>
      </header>
      <main className="container">
        <section className="kpis">
          <div className="card glass kpi">
            <span className="kpi-label">Total de Usuarios</span>
            <strong>{usuarios.length}</strong>
            <span className="kpi-sub">Cadastrados no banco</span>
          </div>
          <div className="card glass kpi">
            <span className="kpi-label">Back-end</span>
            <strong>3001</strong>
            <span className="kpi-sub">Node + Prisma + SQLite</span>
          </div>
          <div className="card glass kpi">
            <span className="kpi-label">Front-end</span>
            <strong>5173</strong>
            <span className="kpi-sub">React + Vite</span>
          </div>
        </section>
        <section className="card glass">
          <h2>{editandoId ? "Editar Usuario" : "Cadastrar Usuario"}</h2>
          <form className="formulario" onSubmit={salvarUsuario}>
            <input
              type="text"
              placeholder="Nome"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              required
            />
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <button className="botao" type="submit" disabled={carregando}>
              {carregando ? "Salvando..." : editandoId ? "Atualizar" : "Cadastrar"}
            </button>
            {editandoId && (
              <button className="botao botao-secundario" type="button" onClick={limparFormulario}>
                Cancelar
              </button>
            )}
          </form>
        </section>
        <p className={temErro ? "status status-erro" : "status"}>Status: {status}</p>
        <section className="card glass">
          <h2>Lista de Usuarios</h2>
          {usuarios.length === 0 ? (
            <p className="vazio">Nenhum usuario cadastrado.</p>
          ) : (
            <ul className="lista">
              {usuarios.map((usuario) => (
                <li className="usuario-linha" key={usuario.id}>
                  <div className="usuario-info">
                    <strong>{usuario.nome} <span className="badge">ID: {usuario.id}</span></strong>
                    <span>{usuario.email}</span>
                  </div>
                  <div className="usuario-acoes">
                    <button className="botao botao-editar" type="button" onClick={() => iniciarEdicao(usuario)}>
                      Editar
                    </button>
                    <button className="botao botao-deletar" type="button" onClick={() => deletarUsuario(usuario.id)}>
                      Deletar
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
      <footer className="rodape">
        <span>© User Nexus - Full Stack - Todos os Direitos Reservados</span>
        <span>RNP - React + Node + Prisma</span>
      </footer>
    </>
  );
}
