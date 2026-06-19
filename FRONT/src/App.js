import Axios from 'axios';
import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import secureLocalStorage from 'react-secure-storage';
import './App.css';
import { AuthContext } from './Components/Contexts/AuthContext';
import Sidemenu from './Components/Sidemenu';
import axiosInstance from './Components/Axios/axios';
import { MdClose } from 'react-icons/md';


function App() {

  const Text = [
    "Teste seus limites de vez em quando, é muito bom perceber que você é incrível. ~Lucas",
    "Apenas sangue, suor, trabalho duro e muito café. ~Caio Jesus",
    "Você é o(a) melhor que nós temos! ~Bruno Barros",
    "O ontem é história, o amanhã é um mistério, o hoje é uma dádiva, por isso se chama presente. ~Rickson",
    "O trabalho duro ganha do talento quando o talento não trabalha duro. ~Renata Benevides",
    "Aperte F5 para uma frase legal e icônica. ~Bruno Carvalho",
    "Antes de fazer uma pergunta, procure no Google. ~Renata Benevides",
    "Acima de nós, só Deus e a roda da frente. ~Maia TOTVS",
    "Diga que não consigo e me verá trabalhar o dobro para mostrar que estava errado. ~Caio Jesus",
    "A vida é relativamente ingrata, nem sempre você é recompensado pelo que merece, mas é bom não poder ser ignorado. ~Lucas",
    "Igual a você, só sua foto. ~William Jerferson"
  ]

  const { userData, headers } = useContext(AuthContext);

  const [version, setVersion] = useState(true)

  useEffect(() => {
    axiosInstance.get("/user/version", { headers }).then(version => { console.log(version.data); setVersion(version.data) })

  }, [])

  return (
    <div className='div_home'>
      {!version ?
        <div className='patch_overlay'>
          <dialog className='patch_dialog' open>
            <h2 className='patch_dialog_title'>Notas da atualização '01.01.07'</h2>
            <p className='patch_dialog_text'>Esta atualização traz o sistema de chamados internos e melhorias gerais:</p>

            <p className='patch_dialog_text'><strong>Sistema de Chamados</strong></p>
            <p className='patch_dialog_text'>• Novo ícone de chamados disponível em todas as páginas (ícone no canto inferior direito)</p>
            <p className='patch_dialog_text'>• Abra um chamado direcionado a qualquer setor com título e descrição</p>
            <p className='patch_dialog_text'>• Usuários do setor recebem o chamado em tempo real e podem assumí-lo — somente quem assumiu pode responder pelo lado do setor</p>
            <p className='patch_dialog_text'>• Troca de mensagens em tempo real (sem necessidade de atualizar a página)</p>
            <p className='patch_dialog_text'>• Ícone indica mensagens e chamados novos não lidos</p>
            <p className='patch_dialog_text'>• Notificação do browser ao receber nova mensagem ou chamado</p>
            <p className='patch_dialog_text'>• Chamados podem ser marcados como resolvidos — ambos os lados são notificados instantaneamente</p>

            <p className='patch_dialog_text'><strong>Sugestões — Respostas</strong></p>
            <p className='patch_dialog_text'>• Agora é possível responder sugestões diretamente na página</p>
            <p className='patch_dialog_text'>• Respostas do ADMIN têm destaque visual em dourado; respostas do autor da sugestão em verde</p>

            <div className='patch_dialog_warning'>
              <strong>Atenção! </strong>DETALHE IMPORTANTE!!!! PELA HORA QUE EU TERMINEI AS ATUALIZAÇÕES, NÃO PUDE TESTAR TODAS AS FUNÇÕES, UMA COISA OU OUTRA PODE FUNCIONAR DE FORMA INCORRETA E, SENDO O CASO, ME AVISEM
            </div>
            <p className='patch_dialog_footer' style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Atenciosamente, Lucas Failasse.</span>
              <span>09/06/2026 (Segunda-Feira) — 23:55</span>
            </p>
            <div className='patch_dialog_close_row' onClick={() => setVersion(true)}>
              <span className='app_close_dialog'><MdClose size={14} /> Fechar</span>
            </div>
          </dialog>
        </div>
        : null}
      <div className='home_welcome'>
        <h1 style={{ color: "white" }}>Bem-vindo(a), {userData.name}!</h1>
        <div className='div_home_gifs'>
          <img style={{ maxWidth: '50%', maxHeight: '320px', marginTop: '38px' }} src='./assets/logo.png'></img>
        </div>
      </div>
    </div>
  );
}

export default App;