# Meu Manhwa

Estante de recomendações de manhwas, mangás e webtoons da comunidade Refúgio Nerdolas. Feita com React e Vite.

[Site](https://meumanhwa.vercel.app/) · [API e instruções do servidor](https://github.com/SouBeatrizKaroline/Experiment_MeuManhwa_BackEnd)

## Usar a estante

- Em **Explorar**, pesquise por título ou sinopse, mesmo sem acentos. Ordene por novidades ou por título.
- Abra a capa para ler a sinopse e a opinião. Use o marcador para guardar uma cópia da indicação em **Minha lista**. As cópias ficam no navegador atual e podem ser consultadas se a API estiver indisponível. Limpar os dados do site apaga a lista.
- Em **Indicar obra**, informe título, link público da capa, sinopse e opinião. Todos os campos são públicos. Prefira imagens HTTPS que você possa compartilhar.
- Se o envio falhar, o formulário preserva o texto enquanto a página estiver aberta. Confira a estante antes de repetir uma solicitação sem confirmação.

## Executar localmente

Com Node.js 24 e npm, inicie a [API](https://github.com/SouBeatrizKaroline/Experiment_MeuManhwa_BackEnd) em outro terminal com `npm ci` e `npm run demo`. Esse modo inicia uma estante vazia em memória. Para persistir as indicações, configure o MongoDB na API e use `npm start`.

Na raiz deste repositório, execute

```sh
npm ci
npm run dev
```

Abra o endereço informado pelo Vite, geralmente `http://localhost:5173`. Em desenvolvimento, a interface consulta `http://127.0.0.1:3333/manhwas`. Para mudar o servidor, copie `.env.example` para `.env.local`, ajuste `VITE_API_URL` para a origem da API **sem** o caminho `/manhwas` e reinicie o Vite. Libere a origem da interface em `CORS_ORIGINS` no servidor, se configurada.

## Testar e publicar

| Comando | Resultado |
| --- | --- |
| `npm test` | Testa busca, ordenação, lista local, links e tratamento das respostas da API. |
| `npm run build` | Gera a versão estática em `dist/`. |
| `npm run preview` | Serve localmente o último build. |

A compilação usa `VITE_API_URL` quando definida e, por padrão, usa `https://meumanhwa-backend.onrender.com`. Para testar o build com a API local, defina a variável antes de compilar. No provedor, configure a URL HTTPS, o comando de build e o diretório `dist`. Variáveis com prefixo `VITE_` são públicas. Mantenha as credenciais e o token de moderação apenas no servidor.

## Comunidade

SouCodigo em parceria com o Refúgio Nerdolas · [YouTube](https://www.youtube.com/@refugionerdolas) · [Instagram](https://www.instagram.com/refugionerdolas/) · [TikTok](https://www.tiktok.com/@refugionerdolas) · [Contato](mailto:ebeatrizkaroline@gmail.com)
