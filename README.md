# FinTrack

Aplicativo de educação financeira para crianças e jovens com controle parental, desenvolvido para a disciplina **Práticas Extensionistas Integradoras III**, sob orientação da **Profa. Ma. Laila Alves Santos**.

## Sobre o projeto

O FinTrack ajuda crianças e adolescentes a controlar gastos do dia a dia, acompanhar metas de poupança e aprender conceitos básicos de finanças. Para os pais, o sistema oferece um painel separado de controle parental, permitindo definir limite diário e aprovar ou negar solicitações de despesas.

## Acesso online (PWA)

A aplicação está hospedada no Render para visualização e testes sem necessidade de instalação local:

- Link de acesso: https://fintrack-kiyt.onrender.com

O sistema também funciona como PWA (Progressive Web App), podendo ser instalado na tela inicial do celular:

- **iOS (Safari):** abra o link no Safari, toque em Compartilhar e selecione "Adicionar à Tela de Início".
- **Android (Chrome):** abra o link no Chrome, toque no menu (três pontos) e escolha "Instalar aplicativo" ou "Adicionar à tela inicial".
- **Desktop (Chrome/Edge):** use o ícone de instalação na barra de endereços.

## Funcionalidades

### Perfil Dependente (criança/jovem)
- **Início:** exibe o saldo atual, dias consecutivos de uso, resumo das metas de poupança e um card de dicas financeiras.
- **Minhas Metas:** listagem e acompanhamento de objetivos financeiros (como videogame ou bicicleta) com barra de progresso.
- **Nova Despesa:** registro de gastos com teclado numérico na tela, seleção de categoria e visualização do limite diário.
- **Confirmação:** feedback visual após enviar uma despesa para aprovação do responsável.
- **Aprender:** conteúdos educativos que geram pontos para resgate de recompensas combinadas com os pais.
- **Perfil:** informações da conta, pontuação e estatísticas de uso.

### Perfil Responsável (Controle Parental - RF08)
- **Painel dos Pais:** área separada para acompanhamento dos gastos do dependente.
- **Aprovação de despesas:** fila de pedidos pendentes com opção de aprovar (debitando o saldo) ou negar.
- **Limite diário:** configuração do teto de gastos diários do dependente.

## Tecnologias utilizadas

| Camada | Tecnologia | Uso no projeto |
| --- | --- | --- |
| Frontend | React Native (0.89X) (Expo SDK 52) | Interface mobile e versão web/PWA |
| Backend | Node.js (24 LTS) + Express (5.X) | API REST para regras de negócio e aprovações |
| Banco de Dados | MongoDB Atlas (Mongoose - M10 Free) | Persistência NoSQL com fallback em memória para testes offline |
| Prototipação | Figma | Design das telas do aplicativo |

Documentação adicional disponível no repositório:
- [Manual Técnico Parcial](docs/manual-tecnico-parcial.md) — arquitetura, diagrama de classes UML, requisitos e especificação da API.
- [Product Backlog](docs/product-backlog.csv) — histórico de itens priorizados (MoSCoW) e mudanças desde a entrega anterior.

## Como executar localmente

### Pré-requisitos
- Node.js 18 ou superior.
- Link do Node.js: https://nodejs.org/pt-br.
- Comando de verificação do Node: --version.

### Passo a passo

1. Clone o repositório e instale as dependências da raiz, frontend e backend:
```bash
npm run install:all
```

2. Para iniciar a interface web no navegador:
```bash
npm run web
```

3. (Opcional) Para subir a API REST localmente na porta 3000, execute em outro terminal:
```bash
npm run backend
```

### Observações sobre testes e avaliação

- **Seletor de perfil no topo:** nesta entrega parcial existe um seletor (`Filho (Léo)` / `Pais (Controle)`) para facilitar o teste dos dois lados na mesma sessão sem precisar cadastrar contas antes.
- **Execução Web vs. Expo Go:** o projeto usa Expo SDK 52, enquanto o aplicativo Expo Go nas lojas atualizou para o SDK 58, causando incompatibilidade ao escanear o QR Code em celulares físicos. Por isso, a forma recomendada para testar é pelo navegador (`npm run web`) ou pelo link hospedado no Render.

## Próximos passos (entrega final)

- Implementação das telas de Login e Cadastro (RF01 / RNF03), substituindo o seletor temporário no topo pela identificação automática do perfil (Dependente ou Responsável).
- Autenticação com criptografia de senhas e sessão por token entre frontend e backend.
- Conexão definitiva com o cluster MongoDB Atlas em produção.

## Integrantes

- Gabriel de Almeida Rezende Nunes
- Guilherme de Oliveira Ferreira
- João Pedro Penna de Oliveira Silva
- João Vitor Dias de Almeida
- Thiago Alves do Nascimento
- Thúlio da Silva Alves
