import { useContext, useState, useEffect } from "react";
import { getEstoques } from "../../../services/api";
import { AuthContext } from "../../../AuthContext";
import { Container, Form, Col, Row, Button } from "react-bootstrap";
import { toast, Toaster } from "sonner";
import Accordion from "react-bootstrap/Accordion";
import OverlayTrigger from "react-bootstrap/OverlayTrigger";
import Tooltip from "react-bootstrap/Tooltip";

const PosicaoEstoque = () => {
  const { username, password } = useContext(AuthContext);
  const [codEmpresa, setCodEmpresa] = useState("");
  const [codProduto, setCodProduto] = useState("");
  const [codDerivacao, setCodDerivacao] = useState("");
  const [codDeposito, setCodDeposito] = useState("");
  const [saldoEstoquePrd, setSaldoEstoquePrd] = useState([]);
  const [checked, setChecked] = useState(false);
  const [loadingApi, setLoadingApi] = useState(false);

  const handleCheckboxChange = (event) => {
    setChecked(event.target.checked);
  };

  useEffect(() => {
    if (localStorage.getItem("ewa_codEmpresa")) {
      setCodEmpresa(localStorage.getItem("ewa_codEmpresa"));
    }
  }, []);

  const handleBuscarSaldoEstoque = async (e) => {
    const ignLote = checked ? "N" : "S";

    if (!codProduto) {
      toast("INFORME O CÓDIGO DO PRODUTO!");
    } else {
      setLoadingApi(true); // começa o loading
      try {
        const saldoEstoque = await getEstoques(
          username,
          password,
          codEmpresa,
          codProduto,
          codDerivacao,
          codDeposito,
          ignLote
        );

        if (saldoEstoque?.erroExecucao) {
          toast(saldoEstoque.erroExecucao);
        }

        setSaldoEstoquePrd(saldoEstoque.produtos);

        if (saldoEstoque?.produtos[0]?.retorno !== "OK") {
          toast(saldoEstoque.produtos[0].retorno);
        }
      } catch (err) {
        toast("Erro na conexão para buscar informações do estoque");
      } finally {
        setLoadingApi(false); // começa o loading
      }
    }
  };

  return (
    <Container className="container-fluid">
      <br></br>
      <h2>PLUMATEX | ESTOQUE</h2>
      <br></br>
      <Toaster />
      <Row className="g-3 align-items-end">
        <Col xs={12} sm={6} md={4}>
          <Form.Group controlId="codProduto">
            <Form.Label className="text-start w-100">PRODUTO</Form.Label>
            <Form.Control
              type="text"
              placeholder=""
              onChange={(e) => setCodProduto(e.target.value)}
            />
          </Form.Group>
        </Col>

        <Col xs={12} sm={6} md={2}>
          <Form.Group controlId="codDerivacao">
            <Form.Label className="text-start w-100">DERIVAÇÃO</Form.Label>
            <Form.Control
              type="text"
              placeholder=""
              onChange={(e) => setCodDerivacao(e.target.value)}
            />
          </Form.Group>
        </Col>

        <Col xs={12} sm={6} md={3}>
          <Form.Group controlId="codDeposito">
            <Form.Label className="text-start w-100">DEPÓSITO</Form.Label>
            <Form.Control
              type="text"
              placeholder=""
              onChange={(e) => setCodDeposito(e.target.value)}
            />
          </Form.Group>
        </Col>

        <Col xs={12} sm={6} md={3}>
          <Form.Group controlId="ignLote">
            <Form.Check
              type="checkbox"
              label="MOSTRAR LOTES?"
              className="mt-4"
              onChange={handleCheckboxChange}
            />
          </Form.Group>
        </Col>
      </Row>

      <Row className="mt-3">
        <Col>
          <div className="d-flex justify-content-end">
            <Button
              variant="primary"
              type="submit"
              className="align-self-end"
              onClick={handleBuscarSaldoEstoque}
            >
              BUSCAR
            </Button>
          </div>
        </Col>
      </Row>

      <br></br>

      <div>
        {loadingApi ? (
          <div className="text-center my-4">
            <span className="spinner-border text-primary" role="status" />
            <p>Carregando dados...</p>
          </div>
        ) : (
          <div>
            {saldoEstoquePrd.length > 0 && (
              <div>
                {saldoEstoquePrd
                  .filter((prod) => prod.qtdDis !== "0")
                  .map((prod, idxProd) => (
                    <div key={idxProd} className="border rounded card shadow p-4">
                      <div>
                        {prod.derivacoes
                          ?.filter(
                            (prod) =>
                              prod.qtdDis !== "0" ||
                              prod.der?.some((der) => der.qtdDis !== "0")
                          )
                          .map((der, idxDer) => (
                            <div key={`${idxProd}-${idxDer}`}>
                              <div className="card-body">
                                <h6>
                                  DERIVAÇÃO: {der.codDer} | DISPONÍVEL:{" "}
                                  {der.qtdDis}
                                </h6>
                                <Accordion>
                                  {der.depositos
                                    ?.filter(
                                      (dep) =>
                                        dep.qtdDis !== "0" ||
                                        dep.lotes?.some(
                                          (lot) => lot.qtdDis !== "0"
                                        )
                                    )
                                    .map((dep, idxDep) => (
                                      <Accordion.Item
                                        eventKey={`${idxProd}-${idxDer}-${idxDep}`.toString()}
                                        key={`${idxProd}-${idxDer}-${idxDep}`}
                                      >
                                        <Accordion.Header>
                                          {dep.codDep} | {dep.qtdDis}
                                        </Accordion.Header>
                                        <Accordion.Body>
                                          {dep.lotes
                                            ?.filter(
                                              (lot) => lot.qtdDis !== "0"
                                            )
                                            .map((lot, idxLote) => (
                                              <div key={idxLote}
                                                className="card mb-2 border-0 shadow-sm transition-hover"
                                                style={{ cursor: "pointer" }}
                                              >
                                                <div className="card-body p-3">
                                                  <div className="d-flex justify-content-between align-items-center mb-2">
                                                    <span className="badge bg-secondary">
                                                      LOTE: {lot.codLot}
                                                    </span>
                                                  </div>

                                                  <div className="d-flex flex-wrap gap-2">
                                                    <OverlayTrigger
                                                      placement="top"
                                                      overlay={
                                                        <Tooltip>
                                                          Quantidade disponível
                                                          para uso imediato
                                                        </Tooltip>
                                                      }
                                                    >
                                                      <span className="badge rounded-pill bg-success">
                                                        DISPONÍVEL: {lot.qtdDis}
                                                      </span>
                                                    </OverlayTrigger>

                                                    <OverlayTrigger
                                                      placement="top"
                                                      overlay={
                                                        <Tooltip>
                                                          Total atual em estoque
                                                        </Tooltip>
                                                      }
                                                    >
                                                      <span className="badge rounded-pill bg-primary">
                                                        ESTOQUE: {lot.qtdEst}
                                                      </span>
                                                    </OverlayTrigger>

                                                    <OverlayTrigger
                                                      placement="top"
                                                      overlay={
                                                        <Tooltip>
                                                          Quantidade bloqueada
                                                          por controle de
                                                          qualidade, auditoria,
                                                          etc.
                                                        </Tooltip>
                                                      }
                                                    >
                                                      <span className="badge rounded-pill bg-warning text-dark">
                                                        BLOQUEADO: {lot.qtdBlo}
                                                      </span>
                                                    </OverlayTrigger>

                                                    <OverlayTrigger
                                                      placement="top"
                                                      overlay={
                                                        <Tooltip>
                                                          Quantidade já
                                                          reservada para pedidos
                                                        </Tooltip>
                                                      }
                                                    >
                                                      <span className="badge rounded-pill bg-danger">
                                                        RESERVADO: {lot.qtdRes}
                                                      </span>
                                                    </OverlayTrigger>
                                                  </div>
                                                </div>
                                              </div>
                                            ))}
                                        </Accordion.Body>
                                      </Accordion.Item>
                                    ))}
                                </Accordion>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}
      </div>
    </Container>
  );
};

export default PosicaoEstoque;
