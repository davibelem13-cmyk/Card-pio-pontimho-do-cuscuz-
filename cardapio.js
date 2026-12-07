// Cardápio do Pontinho do Cuscuz (tirado do cardápio enviado pelo cliente).
// Cada item: nome, descricao, preco, imagem. "tamanhos" mostra porções com preços diferentes.
// Fotos dos espetos (menos o de boi) são provisórias: trocar quando chegar foto de cada um.
window.CARDAPIO = {
  comidas: [
    { grupo: "Espetinhos", itens: [
      { nome: "Coração bovino", descricao: "Assado na brasa.", preco: "R$ 6,00", imagem: "assets/img/espeto-assado.jpg" },
      { nome: "Calabresa", descricao: "Assado na brasa.", preco: "R$ 6,00", imagem: "assets/img/espeto-assado.jpg" },
      { nome: "Frango", descricao: "Assado na brasa.", preco: "R$ 7,00", imagem: "assets/img/espeto-assado.jpg" },
      { nome: "Espeto misto", selo: "Novo", descricao: "Frango + calabresa.", preco: "R$ 7,00", imagem: "assets/img/espeto-assado.jpg" },
      { nome: "Porco", descricao: "Assado na brasa.", preco: "R$ 7,00", imagem: "assets/img/espeto-assado.jpg" },
      { nome: "Boi", descricao: "Assado na brasa.", preco: "R$ 8,00", imagem: "assets/img/espeto-assado.jpg" },
      { nome: "Carneiro", descricao: "Assado na brasa.", preco: "R$ 8,00", imagem: "assets/img/espeto-assado.jpg" }
    ]},
    { grupo: "Acompanhamentos", itens: [
      { nome: "Macaxeira + vinagrete e farofa", descricao: "Escolha o tamanho da porção.", preco: "a partir de R$ 5,00",
        tamanhos: [["Pequena", "R$ 5,00"], ["Média", "R$ 7,00"], ["Grande", "R$ 10,00"]], imagem: "assets/img/macaxeira.jpg" },
      { nome: "Pão de alho", descricao: "", preco: "R$ 4,00", imagem: "assets/img/pao-de-alho.jpg" }
    ]}
  ],
  bebidas: [
    { grupo: "Refrigerante lata", itens: [
      { nome: "Coca-Cola", descricao: "Lata.", preco: "R$ 6,00", imagem: "assets/img/coca-cola.jpg" },
      { nome: "Guaraná Antarctica", descricao: "Lata.", preco: "R$ 6,00", imagem: "assets/img/guarana.jpg" },
      { nome: "Fanta Laranja", descricao: "Lata.", preco: "R$ 6,00", imagem: "assets/img/fanta.jpg" },
      { nome: "Sprite", descricao: "Lata.", preco: "R$ 6,00", imagem: "assets/img/sprite.jpg" }
    ]}
  ]
};
