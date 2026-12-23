const BASE = '/assets/projetos';

function imagensDoProjeto(pasta: string, arquivos: string[]) {
  return arquivos.map(arquivo => `${BASE}/${pasta}/${arquivo}`);
}

/** Imagens por projeto — adicione arquivos na pasta correspondente em public/assets/projetos/ */
export const IMAGENS_PROJETOS = {
  motionstudio: imagensDoProjeto('motionstudio', [
    '01-editor.png',
    '02-biblioteca-de-movimento.png',
    '03-react-bits.png',
    '04-exportacao.png',
    '05-redimensionar.png',
    '06-efeito-de-cursor.png',
  ]),
  fincontrol: imagensDoProjeto('fincontrol', [
    '01-capa.webp',
    '02-login.webp',
    '03-dashboard.webp',
    '04-extrato-1.webp',
    '05-extrato-2.webp',
    '06-fatura.webp',
  ]),
  zjsolutions: imagensDoProjeto('zjsolutions', [
    '01-inicio.webp',
    '02-avaliou.webp',
    '03-pedido.webp',
    '04-elogiou.webp',
    '05-encosta.webp',
    '06-seguidor.webp',
    '07-sites.webp',
  ]),
  zjtechpdvWeb: imagensDoProjeto('zjtechpdv-web', [
    '01-venda.webp',
    '02-relatorios.webp',
    '03-estoque.webp',
    '04-receber.webp',
    '05-produtos.webp',
    '06-caixa-do-turno.webp',
    '07-vendas.webp',
    '08-cupom-demonstracao.webp',
  ]),
  zjtechpdvNativo: imagensDoProjeto('zjtechpdv-nativo', [
    '01-venda.webp',
    '02-painel.webp',
    '03-loja-esmeralda.webp',
    '04-loja-coral.webp',
    '05-troco.webp',
    '06-analises.webp',
    '07-relatorios.webp',
    '08-aparencia.webp',
  ]),
  seakalm: imagensDoProjeto('seakalm', ['01-capa.webp']),
  sonorus: imagensDoProjeto('sonorus', ['01-capa.webp']),
  mario: imagensDoProjeto('mario', ['01-capa.webp', 'MarioGameOver.webp']),
  omsys: imagensDoProjeto('omsys', [
    '01-capa.webp',
    'OmSysComercial.webp',
    'OmSysServicos.webp',
    'OmSysDocs.webp',
  ]),
  imip: imagensDoProjeto('projetoImip', [
    'ImipTrilha.webp',
    'educadoratividades.webp',
    'educadorDashboard.webp',
    'educadorMissoes.webp',
    'ImipAtividade.webp',
    'ImipLogin.webp',
    'ImipLoja.webp',
    'ImipPalavras.webp',
    'ImipPerfil.webp',
  ]),
} as const;

export type IdProjetoComImagens = keyof typeof IMAGENS_PROJETOS;
