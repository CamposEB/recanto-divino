// Menu: fica sólido ao rolar
const nav = document.getElementById('nav');
const onScroll = () => nav.classList.toggle('solid', window.scrollY > 40);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

// Lightbox da galeria (com anterior/próxima)
const lb = document.getElementById('lb');
const lbImg = lb.querySelector('img');
const lbCap = document.getElementById('lbcap');
const fotos = Array.from(document.querySelectorAll('#grid img'));
let atual = 0;

const mostrar = (i) => {
  atual = (i + fotos.length) % fotos.length;
  const f = fotos[atual];
  lbImg.src = f.currentSrc || f.src;
  lbImg.alt = f.alt;
  lbCap.textContent = f.alt;
};

fotos.forEach((f, i) => {
  f.tabIndex = 0;
  f.setAttribute('role', 'button');
  const abrir = () => { mostrar(i); lb.showModal(); };
  f.addEventListener('click', abrir);
  f.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(); }
  });
});

lb.addEventListener('click', (e) => {
  const acao = e.target.dataset && e.target.dataset.act;
  if (acao === 'prev') return mostrar(atual - 1);
  if (acao === 'next') return mostrar(atual + 1);
  // fecha no botão X ou clicando fora da foto
  if (acao === 'close' || e.target === lb) lb.close();
});

lb.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') mostrar(atual - 1);
  if (e.key === 'ArrowRight') mostrar(atual + 1);
});

// Ano do rodapé
document.getElementById('ano').textContent = new Date().getFullYear();

// Vídeo do YouTube: toca no próprio site; se o dono bloqueou a incorporação, cai para o YouTube
const VIDEO_ID = 'Fpm2scubFwU';
const videoWrap = document.getElementById('video');
const videoCard = document.getElementById('videoCard');
const videoMsg = document.getElementById('videoMsg');
let apiYT = null;

const carregarAPI = () => apiYT || (apiYT = new Promise((ok, erro) => {
  if (window.YT && window.YT.Player) return ok(window.YT);
  const s = document.createElement('script');
  s.src = 'https://www.youtube.com/iframe_api';
  s.onerror = erro;
  window.onYouTubeIframeAPIReady = () => ok(window.YT);
  document.head.appendChild(s);
}));

const voltarAoCartao = (player, holder) => {
  try { player && player.destroy(); } catch (_) {}
  holder.remove();
  videoCard.hidden = false;
  videoCard.dataset.externo = '1';
  videoMsg.textContent = 'Toque novamente para abrir no YouTube';
};

videoCard.addEventListener('click', async (e) => {
  // arquivo aberto direto do computador (file://) não permite o player; abre no YouTube
  if (videoCard.dataset.externo === '1' || location.protocol === 'file:') return;
  e.preventDefault();
  videoMsg.textContent = 'Carregando...';
  const holder = document.createElement('div');
  holder.className = 'yt';
  const alvo = document.createElement('div');
  holder.appendChild(alvo);
  try {
    const YT = await carregarAPI();
    videoCard.hidden = true;
    videoWrap.appendChild(holder);
    const player = new YT.Player(alvo, {
      videoId: VIDEO_ID,
      width: '100%',
      height: '100%',
      playerVars: { autoplay: 1, rel: 0, playsinline: 1, modestbranding: 1 },
      events: {
        onReady: (ev) => ev.target.playVideo(),
        onError: () => voltarAoCartao(player, holder)
      }
    });
  } catch (_) {
    holder.remove();
    videoCard.hidden = false;
    videoCard.dataset.externo = '1';
    videoMsg.textContent = 'Não foi possível carregar. Toque para abrir no YouTube';
  }
});

// Formulário de orçamento: monta a mensagem e abre o WhatsApp
const form = document.getElementById('orcamento');
const campoData = document.getElementById('f-data');
campoData.min = new Date().toISOString().split('T')[0];

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const v = (n) => form.elements[n].value.trim();
  const linhas = [
    'Olá! Vi o site do Sítio Recanto Divino e gostaria de um orçamento.',
    '',
    'Nome: ' + v('nome'),
    'Tipo de evento: ' + v('tipo')
  ];
  if (v('data')) linhas.push('Data prevista: ' + v('data').split('-').reverse().join('/'));
  linhas.push('Nº aproximado de convidados: ' + v('pessoas'));
  if (v('obs')) linhas.push('Observações: ' + v('obs'));
  const url = 'https://wa.me/5521988481134?text=' + encodeURIComponent(linhas.join('\n'));
  window.open(url, '_blank', 'noopener');
});