window.onload = main;

function main(){
    if (document.getElementById('gestao')){
        iniciar_cadastro();
    }
    if (document.getElementById('tabela-receitas')){
        iniciar_relatorio();
    }
}

function iniciar_cadastro(){
    
    let tipo = document.getElementById('tipo');
    tipo.addEventListener('change', criar_option);
    let formulario = document.getElementById('gestao');
    formulario.addEventListener('submit', validar_formulario)

    mostrar_saldo()
}

function iniciar_relatorio(){
    let lista = ler_movimentacoes()

    if (lista.length === 0){
        document.getElementById('conteudo').hidden = true;
        document.getElementById('vazio').hidden = false;
        return;
    }
    
    let total_receitas = preencher_tabela(lista, 'receita', 'tabela-receitas');
    let total_despesas = preencher_tabela(lista, 'despesa', 'tabela-despesas');

    document.getElementById('total-receitas').textContent = total_receitas.toFixed(2);
    document.getElementById('total-despesas').textContent = total_despesas.toFixed(2);
    let saldo = total_receitas - total_despesas;
    let elemento_saldo = document.getElementById('saldo');
    elemento_saldo.textContent = saldo.toFixed(2)

    if (saldo > 0){
        elemento_saldo.className = 'positivo'
    }else if (saldo < 0){
        elemento_saldo.className = 'negativo'
    }
}

function criar_option(){
    let tipo = document.getElementById('tipo').value;
    let select = document.getElementById('categoria');
    let divCategoria = document.querySelector('.divCategoria');
    
    const opcoes_receita = ['Mesada', 'Salário', 'Trabalho extra', 'Presente', 'Outros'];
    const opcoes_despesa = ['Alimentação', 'Transporte', 'Moradia', 'Saúde', 'Educação', 'Lazer', 'Outros'];

    

    if(tipo === ''){
        divCategoria.style.display = 'none';
        return;
    }

    divCategoria.style.display = 'block';

    select.innerHTML = '<option value="" disabled selected hidden> Selecione uma categoria...</option>'

    let opcoes = [];

    if (tipo === 'receita'){
        opcoes = opcoes_receita;
    }
    else if (tipo === 'despesa'){
        opcoes = opcoes_despesa;
    }

    for(let i = 0; i < opcoes.length; i++){
        let option = document.createElement('option');
        option.value = opcoes[i];
        option.text = opcoes[i];
        select.appendChild(option);
    }
}

function validar_formulario(evento){

    evento.preventDefault();

    let desc = document.getElementById('descricao').value.trim();
    let valor = Number(document.getElementById('valor').value);
    let data = document.getElementById('data').value;
    let msg = document.getElementById('mensagem');
    mensagem.textContent = "";

    if (desc === ''){
        mensagem.textContent = "Descrição vazia.";
        return;
    }
    if (valor <= 0){
        mensagem.textContent = "O valor deve ser maior que zero."
        return;
    }
    if (data === ''){
        mensagem.textContent = "Data vazia."
        return;
    }

    let tipo = document.getElementById('tipo').value
    let categoria = document.getElementById('categoria').value

    let movimento = {
        descricao: desc,
        valor: valor,
        data: data,
        tipo: tipo,
        categoria: categoria
    }

    let lista = ler_movimentacoes()
    lista.push(movimento)
    salvar_movimentacoes(lista)

    mensagem.textContent = "Movimentação cadastrada";
    evento.target.reset();
    document.querySelector('.divCategoria').style.display = 'none';

    mostrar_saldo()
}

function ler_movimentacoes(){
    let texto = localStorage.getItem('movimentacoes');
    if (texto === null){
        return []
    }
    return JSON.parse(texto)
}

function salvar_movimentacoes(lista){
    localStorage.setItem('movimentacoes', JSON.stringify(lista))
}

function mostrar_saldo(){
    let lista = ler_movimentacoes()
    let saldo = 0;

    for(let i=0;i<lista.length;i++){
        if(lista[i].tipo === 'receita'){
            saldo += lista[i].valor;
        }else{
            saldo -= lista[i].valor;
        }
    }
    document.getElementById('saldo').textContent = saldo.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

function preencher_tabela(lista, tipo, id_tabela){
    let corpo = document.querySelector('#' + id_tabela + ' tbody');
    let total = 0;

    for(let i = 0; i < lista.length; i++){
        if (lista[i].tipo !== tipo){
            continue;
        }

        let linha = corpo.insertRow();
        linha.insertCell().textContent = lista[i].data;
        linha.insertCell().textContent = lista[i].descricao;
        linha.insertCell().textContent = lista[i].categoria;
        linha.insertCell().textContent = lista[i].valor;

        let botao = document.createElement('button')
        botao.textContent = 'Remover'
        botao.addEventListener('click', function(){
            remover(i);
        })
        linha.insertCell().appendChild(botao)

        total += lista[i].valor;
    }

    return total;
}

function remover(indice){
    let lista = ler_movimentacoes()
    lista.splice(indice, 1)
    salvar_movimentacoes(lista)
    location.reload()
}

