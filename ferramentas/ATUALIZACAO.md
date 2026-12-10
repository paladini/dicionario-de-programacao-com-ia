# Comparar com o projeto original

O arquivo `original-referencia.txt` registra o commit original usado como ponto de partida. Ele não significa que a tradução esteja pronta ou revisada.

Para identificar mudanças desde essa referência, com Node.js e Git instalados:

```sh
git remote add upstream https://github.com/mattpocock/dictionary-of-ai-coding.git
git fetch upstream
node ferramentas/comparar-original.mjs
```

O primeiro comando é necessário apenas uma vez, se o repositório ainda não tiver um remoto chamado `upstream`. Para as consultas seguintes, basta buscar as atualizações e executar a comparação novamente.

O relatório compara árvores de commits e lista todos os arquivos adicionados, alterados ou removidos, inclusive o currículo, o modelo do README e os scripts. Uma renomeação aparece como remoção e adição. Para examinar o conteúdo de uma mudança, use `git diff <referência> upstream/main -- <caminho>`.

Também é possível comparar outras revisões: `node ferramentas/comparar-original.mjs <base> <destino>`. Revise os verbetes e as alterações estruturais, atualize a tradução e valide o resultado antes de substituir a referência pelo commit examinado. A ferramenta não traduz nem verifica a qualidade ou a completude da tradução.

O projeto original não declara licença. A publicação de uma tradução depende de esclarecer com os titulares dos direitos a autorização e suas condições.
