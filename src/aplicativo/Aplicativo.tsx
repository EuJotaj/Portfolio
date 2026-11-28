import { useEffect } from 'react';
import { Cabecalho } from '@/componentes/layout/Cabecalho';
import { Rodape } from '@/componentes/layout/Rodape';
import { BarraRolagem } from '@/componentes/layout/BarraRolagem';
import { EnvoltorioTelaCarregamento } from '@/componentes/layout/TelaCarregamento';
import { SecaoHero } from '@/secoes/hero/SecaoHero';
import { FaixaTrajetory } from '@/secoes/faixa/FaixaTrajetory';
import { SecaoSobre } from '@/secoes/sobre/SecaoSobre';
import { SecaoTrajetoria } from '@/secoes/trajetoria/SecaoTrajetoria';
import { SecaoProjetos } from '@/secoes/projetos/SecaoProjetos';
import { SecaoTecnologias } from '@/secoes/tecnologias/SecaoTecnologias';
import { SecaoContato } from '@/secoes/contato/SecaoContato';
import { ProvedorAplicacao } from '@/aplicativo/provedores/ProvedorAplicacao';
import { ProvedorIdioma } from '@/aplicativo/provedores/ProvedorIdioma';
import { ProvedorModalProjeto } from '@/aplicativo/provedores/ProvedorModalProjeto';
import { ProvedorModalCurriculo } from '@/aplicativo/provedores/ProvedorModalCurriculo';
import { iniciarRolagemSuave } from '@/biblioteca/rolagem';
import styles from './Aplicativo.module.css';

export function Aplicativo() {
  useEffect(() => iniciarRolagemSuave(), []);

  return (
    <ProvedorIdioma>
      <ProvedorModalProjeto>
        <ProvedorModalCurriculo>
          <ProvedorAplicacao>
            <EnvoltorioTelaCarregamento>
              <div className={styles.aplicativo}>
                <Cabecalho />
                {/* Reduzida/escurecida quando o painel de projeto está aberto (ver global.css). */}
                <div className={styles.pagina} data-pagina>
                  <main>
                    <SecaoHero />
                    <FaixaTrajetory />
                    <SecaoSobre />
                    <SecaoTrajetoria />
                    <SecaoProjetos />
                    <SecaoTecnologias />
                    <SecaoContato />
                  </main>
                  <Rodape />
                </div>
                <BarraRolagem />
              </div>
            </EnvoltorioTelaCarregamento>
          </ProvedorAplicacao>
        </ProvedorModalCurriculo>
      </ProvedorModalProjeto>
    </ProvedorIdioma>
  );
}
