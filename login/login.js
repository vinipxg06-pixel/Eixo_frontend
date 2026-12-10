const loginForm = document.getElementById('login-form');
const emailInput = document.getElementById('email');
const senhaInput = document.getElementById('senha');
const toggleSenhaButton = document.getElementById('toggle-senha');
const entrarButton = document.getElementById('btn-entrar');
const entrarButtonText = entrarButton.querySelector('.btn-text');

function setLoading(isLoading) {
  entrarButton.disabled = isLoading;
  entrarButtonText.textContent = isLoading ? 'Entrando...' : 'Entrar no Sistema';
}

function toggleSenha() {
  const senhaVisivel = senhaInput.type === 'text';

  senhaInput.type = senhaVisivel ? 'password' : 'text';
  toggleSenhaButton.setAttribute('aria-label', senhaVisivel ? 'Mostrar senha' : 'Ocultar senha');
  toggleSenhaButton.setAttribute('title', senhaVisivel ? 'Mostrar senha' : 'Ocultar senha');
}

toggleSenhaButton.addEventListener('click', toggleSenha);

// Chegou aqui porque o token venceu ou o usuário foi inativado: avisa antes de pedir o login de novo.
if (new URLSearchParams(window.location.search).get('motivo') === 'expirada') {
  showToast('Sua sessão expirou. Entre novamente para continuar.', 'warning');
  window.history.replaceState(null, '', window.location.pathname);
}

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const email = emailInput.value.trim();
  const senha = senhaInput.value;

  if (!email || !senha) {
    showToast('Informe o email e a senha para continuar.', 'warning');
    return;
  }

  setLoading(true);

  try {
    const dados = await apiRequest('/usuarios/login', {
      method: 'POST',
      body: JSON.stringify({ email, senha })
    });

    if (!dados?.token) {
      showToast('O servidor não devolveu o token de acesso. Verifique a versão da API.', 'error');
      return;
    }

    Session.saveLogin(dados);

    showToast('Login realizado com sucesso!', 'success');

    setTimeout(() => {
      window.location.href = '../dashboard/dashboard.html';
    }, 500);

  } catch (erro) {
    console.error('Erro ao realizar login:', erro);

    // 400: campos inválidos | 401: e-mail ou senha inválidos (a API não diz qual dos dois, de propósito)
    // 403: usuário inativo | 429: muitas tentativas erradas, precisa aguardar
    if ([400, 401, 403, 429].includes(erro.status)) {
      showToast(ApiErros.mensagem(erro, 'Email ou senha inválidos.'), 'error');
      return;
    }

    showToast('Não foi possível conectar ao servidor.', 'error');

  } finally {
    setLoading(false);
  }
});