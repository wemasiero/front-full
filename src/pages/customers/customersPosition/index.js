import { useEffect, useState, useContext } from "react";
import PageTitle from "../../../components/layout/PageTitle";
import { getClientes } from "../../../services/api";
import { AuthContext } from "../../../AuthContext";
import { Container, Row, Col, Form, Button, ListGroup, Modal, Card, Collapse, Table } from "react-bootstrap";
import { toast, Toaster } from "sonner";
import "./customersPosition.css";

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
  const [showModal, setShowModal] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null);
  const [titulosVencidos, setTitulosVencidos] = useState([]);
  const [loadingTitulos, setLoadingTitulos] = useState(false);
  const [showTitulos, setShowTitulos] = useState(false);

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

      return data;

    } catch (err) {
      toast("Erro na conexão para buscar informações do cliente");
    } finally {
      setLoadingApi(false);
    }
  };

  const fetchTitulosVencidos = async (cnpj) => {
    setLoadingTitulos(true);
    try {
      const response = await fetch(`http://179.190.19.6:85/Api/GetTitulosVencidosDB?numCNPJ=${cnpj}`);
      const data = await response.json();
      
      // Agrupar títulos por CODFIL
      const titulosAgrupados = data.reduce((acc, titulo) => {
        const codFil = titulo.CODFIL;
        if (!acc[codFil]) {
          acc[codFil] = [];
        }
        acc[codFil].push(titulo);
        return acc;
      }, {});

      setTitulosVencidos(titulosAgrupados);
    } catch (error) {
      toast.error('Erro ao consultar títulos vencidos');
    } finally {
      setLoadingTitulos(false);
    }
  };

  const handleSepararFilial = async () => {
    const ids = codFilial.split(",").map(Number);
    setRetornoCliente2([]);
    if (numCgcCpf) {
      fetchTitulosVencidos(numCgcCpf);
    }
    
    const clientesAgrupados = {};

    for (const id of ids) {
      const data = await handleBuscarDadosCliente(id);
      
      if (data?.cliente?.length) {
        const cliente = data.cliente[0];
        const codCli = cliente.codCli;
        
        if (!clientesAgrupados[codCli]) {
          clientesAgrupados[codCli] = {
            ...cliente,
            historicoPorFilial: []
          };
        }
        
        if (cliente.historico?.length) {
          clientesAgrupados[codCli].historicoPorFilial.push({
            codFil: id,
            ...cliente.historico[0]
          });
        }
      }
    }

    setRetornoCliente2(Object.values(clientesAgrupados));
  };

  return (
    <Container className="container-fluid" style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      <br />
      <PageTitle title="Clientes" subtitle="Posição" />
      <br />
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

      <br />

      {loadingApi ? (
        <div className="text-center my-4">
          <span className="spinner-border text-primary" role="status" />
          <p>Carregando dados...</p>
        </div>
      ) : (
        <div className="mt-3">
          {retornoCliente2?.length > 0 && (
            <div>
              {retornoCliente2.map((cli) => (
                <div key={cli.codCli}>
                  <Card className="mb-4">
                    <Card.Header className="d-flex justify-content-between align-items-center">
                      <span>{cli.nomCli}</span>
                      <Button
                        variant="light"
                        size="sm"
                        onClick={() => {
                          setSelectedClient(cli);
                          setShowModal(true);
                        }}
                      >
                        Mais Detalhes
                      </Button>
                    </Card.Header>
                  </Card>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <Modal show={showModal} onHide={() => setShowModal(false)} size="xl" className="modern-modal">
        <Modal.Header closeButton className="modern-modal-header">
          <Modal.Title className="modern-modal-title">
            <i className="fas fa-user me-2"></i>
            {selectedClient?.nomCli || 'Detalhes do Cliente'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedClient && (
            <div className="container-fluid">
              <Row>
                <Col md={6}>
                  <Card className="mb-3">
                    <Card.Header className="card-header">
                      <h5 className="card-header-title"><i className="fas fa-info-circle me-2"></i>DADOS GERAIS</h5>
                    </Card.Header>
                    <Card.Body className="card-body">
                      <ListGroup variant="flush" className="list-group-flush">
                        <ListGroup.Item className="list-group-item">
                          <strong><i className="fas fa-hashtag me-2"></i>Código:</strong> {selectedClient.codCli}
                        </ListGroup.Item>
                        <ListGroup.Item className="list-group-item">
                          <strong><i className="fas fa-user me-2"></i>Nome:</strong> {selectedClient.nomCli}
                        </ListGroup.Item>
                        <ListGroup.Item className="list-group-item">
                          <strong><i className="fas fa-tag me-2"></i>Tipo:</strong> {selectedClient.tipCli === 'F' ? 'Pessoa Física' : 'Pessoa Jurídica'}
                        </ListGroup.Item>
                        <ListGroup.Item className="list-group-item">
                          <strong><i className="fas fa-id-card me-2"></i>CPF/CNPJ:</strong> {selectedClient.numCgc}
                        </ListGroup.Item>
                      </ListGroup>
                    </Card.Body>
                  </Card>

                  <Card className="mb-3 shadow-sm" style={{
                    borderRadius: '0.5rem',
                    border: 'none'
                  }}>
                    <Card.Header className="card-header">
                      <h5 className="card-header-title"><i className="fas fa-id-card me-2 text-primary"></i>DADOS CADASTRAIS</h5>
                    </Card.Header>
                    <Card.Body>
                      <ListGroup variant="flush">
                        <ListGroup.Item>
                          <strong><i className="fas fa-hashtag me-2"></i>Código:</strong> {selectedClient.codCli}
                        </ListGroup.Item>
                        <ListGroup.Item>
                          <strong><i className="fas fa-user me-2"></i>Nome:</strong> {selectedClient.nomCli}
                        </ListGroup.Item>
                        <ListGroup.Item>
                          <strong><i className="fas fa-map-marker-alt me-2"></i>Endereço:</strong> {selectedClient.endCli}, {selectedClient.nenCli}
                        </ListGroup.Item>
                        <ListGroup.Item>
                          <strong><i className="fas fa-map-pin me-2"></i>Bairro/CEP:</strong> {selectedClient.baiCli} - {selectedClient.cepCli}
                        </ListGroup.Item>
                        <ListGroup.Item>
                          <strong><i className="fas fa-city me-2"></i>Cidade/UF:</strong> {selectedClient.cidCli}/{selectedClient.sigUfs}
                        </ListGroup.Item>
                      </ListGroup>
                    </Card.Body>
                  </Card>

                  <Card className="mb-3">
                    <Card.Header className="card-header">
                      <h5 className="card-header-title"><i className="fas fa-address-book me-2"></i>CONTATOS</h5>
                    </Card.Header>
                    <Card.Body className="card-body">
                      <ListGroup variant="flush" className="list-group-flush">
                        <ListGroup.Item className="list-group-item">
                          <strong><i className="fas fa-phone me-2"></i>Telefone:</strong> {selectedClient.fonCli}
                        </ListGroup.Item>
                        <ListGroup.Item className="list-group-item">
                          <strong><i className="fas fa-envelope me-2"></i>Email:</strong> {selectedClient.intNet}
                        </ListGroup.Item>
                      </ListGroup>
                    </Card.Body>
                  </Card>
                </Col>

                <Col md={6}>
                  <Card className="mb-3">
                      <Card.Header className="card-header">
                        <h5 className="card-header-title"><i className="fas fa-chart-line me-2"></i>RESUMO FINANCEIRO (TOTAL FILIAIS)</h5>
                      </Card.Header>
                      <Card.Body className="card-body">
                        {(() => {
                          const totais = selectedClient.historicoPorFilial?.reduce((acc, filial) => ({
                            vlrLim: (acc.vlrLim || 0) + (Number(filial.vlrLim) || 0),
                            salCre: (acc.salCre || 0) + (Number(filial.salCre) || 0),
                            salDup: (acc.salDup || 0) + (Number(filial.salDup) || 0)
                          }), { vlrLim: 0, salCre: 0, salDup: 0 });

                          const disponivelPedidos = (totais.vlrLim || 0) + (totais.salCre || 0) - (totais.salDup || 0);

                          return (
                            <>
                              <Card className="mb-4 bg-primary-light bg-opacity-10 border-primary border-opacity-25 rounded-3">
                                <Card.Body className="p-3">
                                  <h6 className="text-center mb-3"><i className="fas fa-shopping-cart me-2"></i>DISPONÍVEL PARA PEDIDOS</h6>
                                  {!loadingTitulos && Object.values(titulosVencidos).flat().some(t => t.SALDEV > 0) ? (
                                    <div className="fs-3 text-center text-danger fw-bold">
                                      R$ 0,00
                                    </div>
                                  ) : (
                                    <div className="fs-3 text-center text-success fw-bold">
                                      R$ {Number(disponivelPedidos).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                                    </div>
                                  )}
                                </Card.Body>
                              </Card>
                              <div className="d-flex justify-content-between mb-3">
                                <div className="text-center">
                                  <div className="fs-4 text-primary">R$ {Number(totais?.vlrLim || 0).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>
                                  <small className="text-muted">Limite Total</small>
                                </div>
                                <div className="text-center">
                                  <div className="fs-4 text-success">R$ {Number(totais?.salCre || 0).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>
                                  <small className="text-muted">Saldo Crédito</small>
                                </div>
                                <div className="text-center">
                                  <div className="fs-4 text-warning">R$ {Number(totais?.salDup || 0).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>
                                  <small className="text-muted">Duplicatas</small>
                                </div>
                              </div>
                            </>
                          );
                      })()}
                      <div className="mt-4">
                        {!loadingTitulos && Object.values(titulosVencidos).flat().some(t => t.SALDEV > 0) ? (
                          <>
                            <Button 
                              variant="danger" 
                              size="lg"
                              className="shadow-lg w-100 text-start"
                              onClick={() => setShowTitulos(!showTitulos)}
                            >
                              <i className="fas fa-lock me-2"></i>
                              BLOQUEADO - TÍTULOS VENCIDOS
                              <i className={`fas fa-chevron-${showTitulos ? 'up' : 'down'} float-end mt-1`}></i>
                            </Button>

                            <Collapse in={showTitulos}>
                              <Card className="border-top-0 rounded-top-0">
                                <Card.Body className="p-0">
                                  {Object.entries(titulosVencidos).map(([codFil, titulos]) => (
                                    <div key={codFil} className="mb-4">
                                      <Card className="mb-2 border-0">
                                        <Card.Header className="bg-info bg-opacity-10 text-dark">
                                          <span className="fw-bold">FILIAL {codFil}</span>
                                        </Card.Header>
                                      </Card>
                                      <Table striped className="mb-0">
                                        <thead className="bg-light">
                                          <tr>
                                            <th>Nº Título</th>
                                            <th>Valor (R$)</th>
                                            <th>Vencimento</th>
                                            <th>Cód. Barras</th>
                                          </tr>
                                        </thead>
                                        <tbody>
                                          {titulos.map((titulo, i) => (
                                            <tr key={i}>
                                              <td>{titulo.NUMTIT}</td>
                                              <td>{Number(titulo.VLRABE).toLocaleString('pt-BR', {minimumFractionDigits: 2})}</td>
                                              <td>{new Date(titulo.DATPPT).toLocaleDateString('pt-BR')}</td>
                                              <td>{titulo.CODBAR || '-'}</td>
                                            </tr>
                                          ))}
                                        </tbody>
                                      </Table>
                                    </div>
                                  ))}
                                </Card.Body>
                              </Card>
                            </Collapse>
                          </>
                        ) : (
                          <div className="w-100 p-3 bg-success text-white rounded text-center status-liberado">
                            <i className="fas fa-check-circle me-2"></i>
                            LIBERADO
                          </div>
                        )}
                      </div>
                    </Card.Body>
                  </Card>

                  {selectedClient?.historicoPorFilial?.length > 0 && (
                    <Card className="mb-3">
                      <Card.Header className="card-header">
                        <h5 className="card-header-title"><i className="fas fa-store me-2"></i>DETALHES POR FILIAL</h5>
                      </Card.Header>
                      <Card.Body className="card-body">
                        {selectedClient.historicoPorFilial.map((hist, index) => (
                          <Card key={index} className="mb-4">
                            <Card.Header className="card-header">
                              <h6><i className="fas fa-store me-2"></i>Filial {hist.codFil}</h6>
                            </Card.Header>
                            <Card.Body className="card-body">
                              <div className="d-flex justify-content-between mb-4">
                                <div className="text-center">
                                  <div className="fs-4 text-primary">R$ {Number(hist.vlrLim || 0).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>
                                  <small className="text-muted">Limite Aprovado</small>
                                </div>
                                <div className="text-center">
                                  <div className="fs-4 text-success">R$ {Number(hist.salCre || 0).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>
                                  <small className="text-muted">Saldo Crédito</small>
                                </div>
                                <div className="text-center">
                                  <div className="fs-4 text-warning">R$ {Number(hist.salDup || 0).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>
                                  <small className="text-muted">Duplicatas</small>
                                </div>
                              </div>

                              <Row className="mt-3">
                                <Col md={6}>
                                  <Card className="mb-3">
                                    <Card.Header className="card-header-sm">
                                      <h6><i className="fas fa-file-invoice me-2"></i>Última Nota Fiscal</h6>
                                    </Card.Header>
                                    <Card.Body>
                                      <p className="mb-1">
                                        <strong>Número:</strong> {hist.ultNfv}
                                      </p>
                                      <p className="mb-1">
                                        <strong>Data:</strong> {hist.datUfa}
                                      </p>
                                    </Card.Body>
                                  </Card>
                                </Col>
                                <Col md={6}>
                                  <Card className="mb-3">
                                    <Card.Header className="card-header-sm">
                                      <h6><i className="fas fa-shopping-cart me-2"></i>Último Pedido</h6>
                                    </Card.Header>
                                    <Card.Body>
                                      <p className="mb-1">
                                        <strong>Valor:</strong> R$ {Number(hist.vlrUpe || 0).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                                      </p>
                                      <p className="mb-1">
                                        <strong>Data:</strong> {hist.datUpe}
                                      </p>
                                    </Card.Body>
                                  </Card>
                                </Col>
                              </Row>
                            </Card.Body>
                          </Card>
                        ))}
                      </Card.Body>
                    </Card>
                  )}
                </Col>
              </Row>
            </div>
          )}
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default CustomersPosition;
