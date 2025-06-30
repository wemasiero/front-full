import { useEffect, useState, useContext } from "react";
import { getClientes } from "../../../services/api";
import { AuthContext } from "../../../AuthContext";
import { Container, Row, Col, Form, Button, ListGroup } from "react-bootstrap";
import { toast, Toaster } from "sonner";
import { Accordion } from "react-bootstrap";

const CustomersPosition = () => {
  const { username, password } = useContext(AuthContext);
  const [codEmpresa, setCodEmpresa] = useState("");
  const [codFilial, setCodFilial] = useState("");
  const [numFilial, setNumFilial] = useState("");
  const [numCgcCpf, setCgcCpf] = useState("");
  const [retornoCliente, setRetornoCliente] = useState("");
  const [retornoCliente2, setRetornoCliente2] = useState([]);
  const [loadingApi, setLoadingApi] = useState(false);
  const [limitePagina] = useState(1);

  useEffect(() => {
    if (localStorage.getItem("ewa_codEmpresa")) {
      setCodEmpresa(localStorage.getItem("ewa_codEmpresa"));
      setCodFilial(localStorage.getItem("ewa_codFilial"));
    }
  }, []);

  const handleBuscarDadosCliente = async (numFilial) => {
    setLoadingApi(true);
    try {
      const data = await getClientes(
        username,
        password,
        codEmpresa,
        numFilial,
        limitePagina,
        numCgcCpf
      );

      setRetornoCliente(data.cliente);  

      if (retornoCliente?.tipoRetorno < 0) {
        toast(retornoCliente?.erros[0]?.mensagemErro);
      }

      return data

    } catch (err) {
      toast("Erro na conexão para buscar informações do cliente");
    } finally {
      setLoadingApi(false); // começa o loading
    }
  };

  const handleSepararFilial = async () => {
    const ids = codFilial.split(",").map(Number);
    setRetornoCliente2([])

    for (const id of ids) {
      const data = await handleBuscarDadosCliente(id);  
      setRetornoCliente2(prev => [...prev, data])
    }
  };

  return (
    <Container className="container-fluid">
      <br></br>
      <h2>PLUMATEX | CLIENTE</h2>
      <br></br>
      <Toaster />
      <Row className="g-3 align-items-end">
        <Col xs={12} sm={6} md={10}>
          <Form.Group controlId="numCgcCpf">
            <Form.Label className="text-start w-100">CPF / CNPJ</Form.Label>
            <Form.Control
              type="text"
              placeholder=""
              onChange={(e) => setCgcCpf(e.target.value)}
              value={numCgcCpf}
              required
            />
          </Form.Group>
        </Col>

        <Col xs={12} sm={6} md={2}>
          <Form.Group controlId="codFilial">
            <Form.Label className="text-start w-100">FILIAL</Form.Label>
            <Form.Control
              type="text"
              placeholder=""
              onChange={(e) => setCodFilial(e.target.value)}
              value={codFilial}
              required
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
              onClick={handleSepararFilial}
            >
              BUSCAR
            </Button>
          </div>
        </Col>
      </Row>

      <br></br>

      {loadingApi ? (
        <div className="text-center my-4">
          <span className="spinner-border text-primary" role="status" />
          <p>Carregando dados...</p>
        </div>
      ) : (
        <div>
          <Accordion>
            {retornoCliente2?.length > 0 && (
              <div>
                {retornoCliente2.map((cli, idxCli) => (
                  <div
                    key={cli.cliente[idxCli].codCli}
                    className="border rounded card shadow p-4"
                  >
                    <Accordion.Item
                      eventKey={`${cli.codCli}-${"DG"}`.toString()}
                      key={`${cli.codCli}-${"DG"}`}
                    >
                      <Accordion.Header>
                        DADOS GERAIS
                      </Accordion.Header>
                      <Accordion.Body>
                        <ListGroup variant="flush">
                          <ListGroup.Item>
                            <strong>CÓDIGO:</strong> {cli.cliente[idxCli].codCli}
                          </ListGroup.Item>
                          <ListGroup.Item>
                            <strong>NOME:</strong> {cli.cliente[idxCli].nomCli}
                          </ListGroup.Item>
                          <ListGroup.Item>
                            <strong>ENDEREÇO:</strong> {cli.cliente[idxCli].endCli} |{" "}
                            {cli.cliente[idxCli].nenCli} | {cli.cliente[idxCli].cplEnd} | {cli.cliente[idxCli].baiCli} |{" "}
                            {cli.cliente[idxCli].cepCli} | {cli.cliente[idxCli].cidCli} | {cli.cliente[idxCli].sigUfs}
                          </ListGroup.Item>
                          <ListGroup.Item>
                            <strong>TELEFONE(S):</strong> {cli.cliente[idxCli].fonCli}
                          </ListGroup.Item>
                          <ListGroup.Item>
                            <strong>EMAIL:</strong> {cli.cliente[idxCli].intNet}
                          </ListGroup.Item>
                        </ListGroup>
                        <span className="badge bg-info me-2">VIP</span>
                        <span className="badge bg-success me-2">Ativo</span>
                        <span className="badge bg-warning text-dark me-2">
                          Pendente
                        </span>
                        <span className="badge bg-secondary">Cliente Ouro</span>
                      </Accordion.Body>
                    </Accordion.Item>
                   
                    {cli.cliente[idxCli]?.historico && (
                      <Accordion.Item
                        eventKey={`${cli.codCli}-${"FIN"}`.toString()}
                        key={`${cli.codCli}-${"FIN"}`}
                      >
                        <Accordion.Header>FINANCEIRO | {cli.cliente[idxCli]?.historico[idxCli]?.codFil}</Accordion.Header>
                        <Accordion.Body>
                          <ListGroup variant="flush">
                            <ListGroup.Item>
                              <strong>CRÉDITO BLOQUEADO:</strong> {cli.cliente[idxCli].bloCre}
                            </ListGroup.Item>
                            <ListGroup.Item>
                              <strong>DATA DO LIMITE:</strong>{" "}
                              {cli.cliente[idxCli].historico[idxCli].datLim}
                            </ListGroup.Item>
                            <ListGroup.Item>
                              <strong>LIMITE APROVADO:</strong>{" "}
                              {cli.cliente[idxCli].historico[idxCli].limApr}
                            </ListGroup.Item>
                            <ListGroup.Item>
                              <strong>VALOR DO LIMITE:</strong>{" "}
                              {cli.cliente[idxCli].historico[idxCli].vlrLim}
                            </ListGroup.Item>
                            <ListGroup.Item>
                              <strong>TOTAL EM CRÉDITOS:</strong>{" "}
                              {cli.cliente[idxCli].historico[idxCli].salCre}
                            </ListGroup.Item>
                            <ListGroup.Item>
                              <strong>TOTAL EM DUPLICATAS:</strong>{" "}
                              {cli.cliente[idxCli].historico[idxCli].salDup}
                            </ListGroup.Item>
                            <ListGroup.Item>
                              <strong>DATA ULT. NF:</strong>{" "}
                              {cli.cliente[idxCli].historico[idxCli].datUfa}
                            </ListGroup.Item>
                            <ListGroup.Item>
                              <strong>ÚLTIMA NF:</strong>{" "}
                              {cli.cliente[idxCli].historico[idxCli].ultNfv}
                            </ListGroup.Item>
                            <ListGroup.Item>
                              <strong>DATA ULT. PEDIDO:</strong>{" "}
                              {cli.cliente[idxCli].historico[idxCli].datUpe}
                            </ListGroup.Item>
                            <ListGroup.Item>
                              <strong>VLR. ULT. PEDIDO:</strong>{" "}
                              {cli.cliente[idxCli].historico[idxCli].vlrUpe}
                            </ListGroup.Item>
                          </ListGroup>
                        </Accordion.Body>
                      </Accordion.Item>
                    )}

                    <Accordion.Item
                      eventKey={`${cli.codCli}-${"PED"}`.toString()}
                      key={`${cli.codCli}-${"PED"}`}
                    >
                      <Accordion.Header>COMERCIAL</Accordion.Header>
                      <Accordion.Body></Accordion.Body>
                    </Accordion.Item>

                    <Accordion.Item
                      eventKey={`${idxCli}-${"PED"}`.toString()}
                      key={`${idxCli}-${"PED"}`}
                    >
                      <Accordion.Header>PRODUÇÃO</Accordion.Header>
                      <Accordion.Body></Accordion.Body>
                    </Accordion.Item>
                  </div>
                ))}
              </div>
            )}
          </Accordion>
        </div>
      )}
    </Container>
  );
};

export default CustomersPosition;
