/**
 * Sessão do usuário no navegador.
 *
 * O login devolve um token (JWT) que prova para a API quem é o usuário e de qual oficina ele é.
 * O api.js envia esse token em toda chamada; sem ele, ou com ele vencido, a API responde 401.
 *
 * Importante: as checagens feitas aqui servem só para a experiência do usuário
 * (não abrir telas vazias, voltar para o login). Quem protege os dados de verdade é a API.
 */
const Session = {
  saveLogin(data) {
    this.clear();
    localStorage.setItem('token', data.token);
    localStorage.setItem('oficinaId', data.oficinaId);
  },

  getToken() {
    return localStorage.getItem('token');
  },

  getOficinaId() {
    return localStorage.getItem('oficinaId');
  },

  /** Existe um token salvo e ele ainda não venceu. */
  estaLogado() {
    const token = this.getToken();
    if (!token || !this.getOficinaId()) return false;
    const venceEm = this.lerValidadeDoToken(token);
    // Se não der para ler a validade, deixa a API decidir (ela responde 401 se estiver vencido).
    return venceEm === null || venceEm > Date.now();
  },

  /**
   * Lê o campo "exp" (validade) de dentro do token. O conteúdo do JWT não é secreto,
   * só é assinado: dá para ler aqui, mas não dá para alterar sem a API perceber.
   */
  lerValidadeDoToken(token) {
    try {
      const conteudo = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const dados = JSON.parse(atob(conteudo));
      return typeof dados.exp === 'number' ? dados.exp * 1000 : null;
    } catch {
      return null;
    }
  },

  /**
   * Regra: telas internas só abrem com sessão ativa.
   * Sem sessão, volta para o login e retorna false para a tela interromper o carregamento.
   */
  exigirLogin() {
    if (this.estaLogado()) return true;
    this.irParaLogin(this.getToken() ? 'expirada' : null);
    return false;
  },

  /** Apaga a sessão e volta para o login. Com motivo 'expirada', o login avisa o usuário. */
  irParaLogin(motivo = null) {
    this.clear();
    const parametro = motivo ? `?motivo=${motivo}` : '';
    window.location.replace(`../login/login.html${parametro}`);
  },

  clear() {
    localStorage.removeItem('token');
    localStorage.removeItem('oficinaId');
  }
};