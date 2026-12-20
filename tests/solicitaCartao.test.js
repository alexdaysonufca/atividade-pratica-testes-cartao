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
    test.each([0, -1, 17.99])(
      "[CE-01] deve rejeitar a idade %p, abaixo do mínimo ou fração de 18",
      (idade) => {
        expect(() => solicitarCartao("João Silva", idade, CPF, 5000)).toThrow(
          /^Idade inválida$/
        );
        expect(consultarInadimplencia).not.toHaveBeenCalled();
      }
    );

    // "18" é o caso mais incisivo: "18" < 18 resulta em false no JavaScript,
    // então somente Number.isInteger impede que a solicitação prossiga.
    test.each(["18", "25", NaN, null, undefined])(
      "[CE-02] deve rejeitar a idade %p por não ser um número inteiro",
      (idade) => {
        expect(() => solicitarCartao("João Silva", idade, CPF, 5000)).toThrow(
          /^Idade inválida$/
        );
        expect(consultarInadimplencia).not.toHaveBeenCalled();
      }
    );

    test.each([
      [1500.01, "Padrão", 1500],
      [5000.01, "Premium", 10000]
    ])(
      "[CE-03] deve classificar a renda %p como %s com limite de %p",
      (renda, modalidade, limite) => {
        consultarInadimplencia.mockReturnValue(false);

        const resultado = solicitarCartao("Ana Costa", 28, CPF, renda);

        expect(resultado).toEqual({
          nome: "Ana Costa",
          modalidade,
          limite,
          motivo: "Solicitação aprovada"
        });
      }
    );

    test.each([0, -100])(
      "[CE-04] deve reprovar por renda insuficiente a renda %p",
      (renda) => {
        consultarInadimplencia.mockReturnValue(false);

        const resultado = solicitarCartao("Pedro Lima", 25, CPF, renda);

        expect(resultado).toEqual({
          nome: "Pedro Lima",
          modalidade: "Não aprovado",
          limite: 0,
          motivo: "Renda insuficiente"
        });
      }
    );

    test.each([
      {
        saida: "inadimplência",
        inadimplente: true,
        renda: 8000,
        modalidade: "Não aprovado",
        motivo: "Cliente possui inadimplência"
      },
      {
        saida: "renda insuficiente",
        inadimplente: false,
        renda: 1000,
        modalidade: "Não aprovado",
        motivo: "Renda insuficiente"
      },
      {
        saida: "cartão Padrão",
        inadimplente: false,
        renda: 3000,
        modalidade: "Padrão",
        motivo: "Solicitação aprovada"
      },
      {
        saida: "cartão Premium",
        inadimplente: false,
        renda: 8000,
        modalidade: "Premium",
        motivo: "Solicitação aprovada"
      }
    ])(
      "[CE-05] deve remover espaços, tabulações e quebras de linha do nome na saída de $saida",
      ({ inadimplente, renda, modalidade, motivo }) => {
        consultarInadimplencia.mockReturnValue(inadimplente);

        const resultado = solicitarCartao(
          "\t  Beatriz Rocha \n",
          30,
          CPF,
          renda
        );

        expect(resultado.nome).toBe("Beatriz Rocha");
        // Confirma que o caso percorreu a saída indicada no nome do teste.
        expect(resultado).toMatchObject({ modalidade, motivo });
      }
    );

    test("[CE-06] deve priorizar a inadimplência sobre a renda insuficiente", () => {
      consultarInadimplencia.mockReturnValue(true);

      const resultado = solicitarCartao("Lucas Prado", 22, CPF, 1000);

      expect(resultado).toEqual({
        nome: "Lucas Prado",
        modalidade: "Não aprovado",
        limite: 0,
        motivo: "Cliente possui inadimplência"
      });
    });

    test("[CE-07] deve consultar cada CPF isoladamente em chamadas sucessivas", () => {
      const cpfInadimplente = "11111111111";
      const cpfAdimplente = "22222222222";
      consultarInadimplencia
        .mockReturnValueOnce(true)
        .mockReturnValueOnce(false);

      const primeiro = solicitarCartao("Rita Gomes", 33, cpfInadimplente, 6000);
      const segundo = solicitarCartao("Davi Nunes", 41, cpfAdimplente, 6000);

      expect(consultarInadimplencia).toHaveBeenCalledTimes(2);
      expect(consultarInadimplencia).toHaveBeenNthCalledWith(
        1,
        cpfInadimplente
      );
      expect(consultarInadimplencia).toHaveBeenNthCalledWith(2, cpfAdimplente);
      expect(primeiro.motivo).toBe("Cliente possui inadimplência");
      expect(segundo.modalidade).toBe("Premium");
    });

    test("[CE-08] deve substituir a consulta real por uma função mock determinística", () => {
      consultarInadimplencia.mockReturnValue(false);

      // A função real sorteia inadimplência em cerca de 30% das chamadas;
      // com o mock, 20 solicitações seguidas produzem sempre o mesmo resultado.
      const modalidades = Array.from(
        { length: 20 },
        () => solicitarCartao("Paula Freitas", 29, CPF, 8000).modalidade
      );

      expect(jest.isMockFunction(consultarInadimplencia)).toBe(true);
      expect(consultarInadimplencia).toHaveBeenCalledTimes(20);
      expect(modalidades.every((modalidade) => modalidade === "Premium")).toBe(
        true
      );
    });
  });
});
