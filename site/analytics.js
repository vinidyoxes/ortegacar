(() => {
  if (typeof window.gtag !== 'function') return;

  function registrarEvento(nome, parametros) {
    window.gtag('event', nome, {
      send_to: 'G-6C7499P15B',
      pagina: window.location.pathname,
      ...parametros
    });
  }

  if (document.body.dataset.analytics === 'ctas') {
    document.addEventListener('click', (evento) => {
      const link = evento.target.closest?.('a[data-evento-ga]');
      if (!link) return;
      registrarEvento(link.dataset.eventoGa, { local_clique: link.dataset.conversion });
    });
    return;
  }

  const linksDeContato = [
    'a[href^="https://api.whatsapp.com/"]',
    'a[href^="https://wa.me/"]',
    'a[href^="https://web.whatsapp.com/"]',
    'a[href^="whatsapp:"]',
    'a[href^="tel:"]'
  ].join(', ');

  document.addEventListener('click', (evento) => {
    const link = evento.target.closest?.(linksDeContato);
    if (!link) return;

    const nome = link.protocol === 'tel:' ? 'clique_telefone' : 'clique_whatsapp';
    const parametros = { url_destino: link.href };
    if (link.dataset.conversion) parametros.local_clique = link.dataset.conversion;
    registrarEvento(nome, parametros);
  });

  const marcosPendentes = [50, 75];
  let temporizador;

  function medirRolagem() {
    const pagina = document.scrollingElement;
    const alturaRolavel = pagina.scrollHeight - pagina.clientHeight;
    if (alturaRolavel <= 0) return;

    // A posição de rolagem pode ser arredondada pelo navegador.
    while (marcosPendentes.length && pagina.scrollTop >= Math.floor(alturaRolavel * marcosPendentes[0] / 100)) {
      const percentual = marcosPendentes.shift();
      registrarEvento(`rolagem_${percentual}`, { percentual_rolagem: percentual });
    }

    if (!marcosPendentes.length) {
      document.removeEventListener('scrollend', medirRolagem);
      document.removeEventListener('scroll', agendarMedicao);
    }
  }

  function agendarMedicao() {
    clearTimeout(temporizador);
    temporizador = setTimeout(medirRolagem, 120);
  }

  if ('onscrollend' in document) {
    document.addEventListener('scrollend', medirRolagem);
  } else {
    document.addEventListener('scroll', agendarMedicao, { passive: true });
  }
})();
