// ==========================================
// IDENTIFICAÇÃO DO GRUPO
// ==========================================

// Informe o número do grupo:
const grupo = "GRUPO 11";

// Informe os nomes completos dos integrantes:
const integrantes = ["Antonio Alex Dayson Tomaz", "Maria Alexsandra Tomaz"];

console.log(`Executando testes do ${grupo}`);
console.log(`Integrantes: ${integrantes.join(", ")}`);

// ==========================================
// TESTES AUTOMATIZADOS
// ==========================================

// Substitui o módulo de consulta externa por um mock automático do Jest,
// tornando os testes determinísticos e isolados do sistema externo.
jest.mock("../src/consultaCliente");

const { consultarInadimplencia } = require("../src/consultaCliente");
const { solicitarCartao } = require("../src/solicitaCartao");

// CPF padrão utilizado nos cenários em que o valor não é o foco do teste.
const CPF = "12345678901";

describe("solicitarCartao", () => {
  // Limpa o histórico de chamadas e os retornos configurados no mock,
  // garantindo que nenhum teste interfira no resultado de outro.
  beforeEach(() => {
    jest.resetAllMocks();
  });

  // ==========================================
  // A. VALIDAÇÃO DA IDADE
  // ==========================================

  describe("A. Validação da idade", () => {
    test("[CT-01] deve lançar erro de idade inválida para idade inferior a 18 anos", () => {
      const solicitar = () => solicitarCartao("João Silva", 17, CPF, 5000);

      expect(solicitar).toThrow(Error);
      expect(solicitar).toThrow(/^Idade inválida$/);
    });

    test("[CT-02] deve lançar erro de idade inválida para idade não inteira", () => {
      const solicitar = () => solicitarCartao("João Silva", 18.5, CPF, 5000);

      expect(solicitar).toThrow(Error);
      expect(solicitar).toThrow(/^Idade inválida$/);
    });

    test("[CT-03] não deve consultar a inadimplência quando a idade for inválida", () => {
      // Exercita as duas causas de rejeição: inteira menor que 18 e não inteira.
      expect(() => solicitarCartao("João Silva", 17, CPF, 5000)).toThrow(
        /^Idade inválida$/
      );
      expect(() => solicitarCartao("João Silva", 18.5, CPF, 5000)).toThrow(
        /^Idade inválida$/
      );

      expect(consultarInadimplencia).not.toHaveBeenCalled();
    });

    test("[CT-04] deve prosseguir para a análise quando a idade for igual a 18 anos", () => {
      consultarInadimplencia.mockReturnValue(false);

      const resultado = solicitarCartao("João Silva", 18, CPF, 3000);

      expect(consultarInadimplencia).toHaveBeenCalledTimes(1);
      expect(resultado).toEqual({
        nome: "João Silva",
        modalidade: "Padrão",
        limite: 1500,
        motivo: "Solicitação aprovada"
      });
    });
  });

  // ==========================================
  // B. CONSULTA DE INADIMPLÊNCIA
  // ==========================================

  describe("B. Consulta de inadimplência", () => {
    test("[CT-05] deve negar a solicitação de cliente inadimplente", () => {
      consultarInadimplencia.mockReturnValue(true);

      const resultado = solicitarCartao("Maria Souza", 30, CPF, 3000);

      expect(consultarInadimplencia).toHaveBeenCalledTimes(1);
      expect(resultado).toEqual({
        nome: "Maria Souza",
        modalidade: "Não aprovado",
        limite: 0,
        motivo: "Cliente possui inadimplência"
      });
    });

    test("[CT-06] deve encaminhar o CPF informado para a consulta de inadimplência", () => {
      // CPF diferente do padrão, para provar que o valor recebido é repassado.
      const cpfInformado = "98765432100";
      consultarInadimplencia.mockReturnValue(false);

      solicitarCartao("Maria Souza", 30, cpfInformado, 3000);

      expect(consultarInadimplencia).toHaveBeenCalledTimes(1);
      expect(consultarInadimplencia).toHaveBeenCalledWith(cpfInformado);
    });

    test("[CT-07] deve negar o cartão Premium quando o cliente for inadimplente", () => {
      consultarInadimplencia.mockReturnValue(true);

      const resultado = solicitarCartao("Carlos Alves", 45, CPF, 10000);

      expect(resultado.modalidade).not.toBe("Premium");
      expect(resultado).toEqual({
        nome: "Carlos Alves",
        modalidade: "Não aprovado",
        limite: 0,
        motivo: "Cliente possui inadimplência"
      });
    });
  });

  // ==========================================
  // C. ANÁLISE DA RENDA
  // ==========================================

  describe("C. Análise da renda", () => {
    test("[CT-08] deve reprovar cliente adimplente com renda inferior a R$ 1.500", () => {
      consultarInadimplencia.mockReturnValue(false);

      const resultado = solicitarCartao("Pedro Lima", 25, CPF, 1499.99);

      expect(resultado).toEqual({
        nome: "Pedro Lima",
        modalidade: "Não aprovado",
        limite: 0,
        motivo: "Renda insuficiente"
      });
    });

    test("[CT-09] deve aprovar o cartão Padrão com renda igual a R$ 1.500", () => {
      consultarInadimplencia.mockReturnValue(false);

      const resultado = solicitarCartao("Ana Costa", 28, CPF, 1500);

      expect(resultado).toEqual({
        nome: "Ana Costa",
        modalidade: "Padrão",
        limite: 1500,
        motivo: "Solicitação aprovada"
      });
    });

    test("[CT-10] deve aprovar o cartão Padrão com renda de R$ 4.999,99", () => {
      consultarInadimplencia.mockReturnValue(false);

      const resultado = solicitarCartao("Carlos Alves", 35, CPF, 4999.99);

      expect(resultado).toEqual({
        nome: "Carlos Alves",
        modalidade: "Padrão",
        limite: 1500,
        motivo: "Solicitação aprovada"
      });
    });

    test("[CT-11] deve aprovar o cartão Premium com renda igual a R$ 5.000", () => {
      consultarInadimplencia.mockReturnValue(false);

      const resultado = solicitarCartao("Juliana Reis", 40, CPF, 5000);

      expect(resultado).toEqual({
        nome: "Juliana Reis",
        modalidade: "Premium",
        limite: 10000,
        motivo: "Solicitação aprovada"
      });
    });

    test("[CT-12] deve aprovar o cartão Premium com renda superior a R$ 5.000", () => {
      consultarInadimplencia.mockReturnValue(false);

      const resultado = solicitarCartao("Roberto Dias", 45, CPF, 8000);

      expect(resultado).toEqual({
        nome: "Roberto Dias",
        modalidade: "Premium",
        limite: 10000,
        motivo: "Solicitação aprovada"
      });
    });
  });

  // ==========================================
  // D. RETORNO DA FUNÇÃO
  // ==========================================

  describe("D. Retorno da função", () => {
    test("[CT-13] deve retornar os campos nome, modalidade, limite e motivo", () => {
      consultarInadimplencia.mockReturnValue(false);

      const resultado = solicitarCartao("Fernanda Silva", 30, CPF, 5000);

      // Exatamente as 4 chaves exigidas, sem campos ausentes ou extras.
      expect(Object.keys(resultado).sort()).toEqual([
        "limite",
        "modalidade",
        "motivo",
        "nome"
      ]);
      // Tipo esperado de cada campo.
      expect(resultado).toEqual({
        nome: expect.any(String),
        modalidade: expect.any(String),
        limite: expect.any(Number),
        motivo: expect.any(String)
      });
    });

    test("[CT-14] deve remover os espaços do início e do final do nome", () => {
      consultarInadimplencia.mockReturnValue(false);

      const resultado = solicitarCartao("  Ana Lima  ", 30, CPF, 3000);

      expect(resultado.nome).toBe("Ana Lima");
      expect(resultado).toEqual({
        nome: "Ana Lima",
        modalidade: "Padrão",
        limite: 1500,
        motivo: "Solicitação aprovada"
      });
    });
  });

  // ==========================================
  // E. CENÁRIOS COMPLEMENTARES DE ROBUSTEZ
  // ==========================================

  describe("E. Cenários complementares de robustez", () => {
    test.todo("[CE-01] deve rejeitar idades abaixo do mínimo e frações de 18");
    test.todo("[CE-02] deve rejeitar idades de tipos inválidos");
    test.todo("[CE-03] deve aplicar a faixa correta logo acima dos limites");
    test.todo("[CE-04] deve reprovar rendas zeradas ou negativas");
    test.todo("[CE-05] deve remover espaços do nome em todas as saídas");
    test.todo("[CE-06] deve priorizar a inadimplência sobre a renda");
    test.todo("[CE-07] deve consultar cada CPF isoladamente");
    test.todo("[CE-08] deve substituir a consulta real por uma função mock");
  });
});
