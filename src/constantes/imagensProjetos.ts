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
  zjtechpdv: imagensDoProjeto('zjtechpdv', [
    '01-frente-de-caixa.webp',
    '02-login.webp',
    '03-produtos.webp',
    '04-vendas.webp',
    '05-caixa-do-turno.webp',
    '06-relatorios.webp',
    '07-configuracoes.webp',
    '08-backup.webp',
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
