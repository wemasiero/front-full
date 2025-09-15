import { useEffect, useState, useContext } from "react";
import PageTitle from "../../../components/layout/PageTitle";
import { getClientes, getTitulosDB, getPedidosDB } from "../../../services/api";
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
  const [titulosGrupo, setTitulosGrupo] = useState([]);
  const [titulosPorFilial, setTitulosPorFilial] = useState({});
  const [filiaisExpandidas, setFiliaisExpandidas] = useState({});
  const [loadingTitulosGrupo, setLoadingTitulosGrupo] = useState(false);
  const [showTitulosGrupo, setShowTitulosGrupo] = useState(false);
  const [pedidos, setPedidos] = useState([]);
  const [loadingPedidos, setLoadingPedidos] = useState(false);
  const [showPedidos, setShowPedidos] = useState(false);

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

    const clientesArray = Object.values(clientesAgrupados);
    setRetornoCliente2(clientesArray);
    
    // Abrir modal automaticamente se houver resultados
    if (clientesArray.length > 0) {
      setSelectedClient(clientesArray[0]);
      setShowModal(true);
    }
  };

  const fetchTitulosGrupo = async (codGrupo) => {
    if (!codGrupo || codGrupo === '0' || codGrupo === 0) return;
    
    setLoadingTitulosGrupo(true);
    try {
      const data = await getTitulosDB(
        "1",  // codEmpresa sempre = 1
        "",   // codFilial sempre vazio
        "",   // numCNPJ sempre vazio
        codGrupo
      );
      setTitulosGrupo(data);
    } catch (error) {
      toast.error('Erro ao consultar títulos do grupo');
    } finally {
      setLoadingTitulosGrupo(false);
    }
  };

  useEffect(() => {
    if (showModal && selectedClient?.codGre && selectedClient.codGre !== '0' && selectedClient.codGre !== 0) {
      fetchTitulosGrupo(selectedClient.codGre);
    }
  }, [showModal, selectedClient?.codGre]);

  useEffect(() => {
    // Agrupar títulos por filial quando os dados do grupo forem carregados
    if (titulosGrupo.length > 0) {
      const agrupadoPorFilial = titulosGrupo.reduce((acc, titulo) => {
        const codFil = titulo.CODFIL;
        if (!acc[codFil]) {
          acc[codFil] = [];
        }
        acc[codFil].push(titulo);
        return acc;
      }, {});
      setTitulosPorFilial(agrupadoPorFilial);
    }
  }, [titulosGrupo]);

  const toggleFilialExpandida = (codFil) => {
    setFiliaisExpandidas(prev => ({
      ...prev,
      [codFil]: !prev[codFil]
    }));
  };

  const fetchPedidos = async () => {
    if (!numCgcCpf) {
      console.log('CNPJ não disponível para buscar pedidos');
      return;
    }
    
    setLoadingPedidos(true);
    try {
      console.log('Buscando pedidos para CNPJ:', numCgcCpf);
      const data = await getPedidosDB("1", numCgcCpf);
      console.log('Dados retornados da API de pedidos:', data);
      setPedidos(data);
    } catch (error) {
      console.error('Erro ao buscar pedidos:', error);
      toast.error('Erro ao consultar pedidos');
    } finally {
      setLoadingPedidos(false);
    }
  };

  useEffect(() => {
    if (showModal && numCgcCpf) {
      fetchPedidos();
    }
  }, [showModal, numCgcCpf]);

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
        <div className="loading-container my-4">
          <div className="gradient-spinner"></div>
          <p className="loading-text pulse-loading">Buscando informações do cliente...</p>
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
        <Modal.Body className="modern-modal-body">
          {selectedClient && (
            <div className="container-fluid">
              {/* Header Section with Status */}
              <Row className="mb-4">
                <Col md={8}>
                  <div className="client-header">
                    <h4 className="mb-1 text-dark fw-bold">{selectedClient.nomCli}</h4>
                    <div className="text-muted">
                      <span className="me-3"><i className="fas fa-hashtag me-1"></i>Código: {selectedClient.codCli}</span>
                      <span><i className="fas fa-id-card me-1"></i>{selectedClient.numCgc}</span>
                    </div>
                  </div>
                </Col>
                <Col md={4} className="text-end">
                  {!loadingTitulos && Object.values(titulosVencidos).flat().some(t => t.SALDEV > 0) ? (
                    <div className="status-badge status-blocked">
                      <i className="fas fa-lock"></i>
                      <span className="status-text">BLOQUEADO</span>
                    </div>
                  ) : (
                    <div className="status-badge status-released">
                      <i className="fas fa-check-circle"></i>
                      <span className="status-text">LIBERADO</span>
                    </div>
                  )}
                </Col>
              </Row>

              {/* Financial Summary Section */}
              <Row className="mb-4">
                <Col>
                  <Card className="financial-summary-card">
                    <Card.Header className="financial-header">
                      <h5 className="mb-0"><i className="fas fa-chart-line me-2"></i>RESUMO FINANCEIRO</h5>
                    </Card.Header>
                    <Card.Body>
                      {(() => {
                        const totais = selectedClient.historicoPorFilial?.reduce((acc, filial) => ({
                          vlrLim: (acc.vlrLim || 0) + (Number(filial.vlrLim) || 0),
                          salCre: (acc.salCre || 0) + (Number(filial.salCre) || 0),
                          salDup: (acc.salDup || 0) + (Number(filial.salDup) || 0)
                        }), { vlrLim: 0, salCre: 0, salDup: 0 });

                        // Para grupos, usa LIMGRP e DUPGRP, para clientes sem grupo mantém cálculo normal
                        const limiteTotal = selectedClient?.codGre && selectedClient.codGre !== '0' && selectedClient.codGre !== 0 && titulosGrupo?.length > 0
                          ? Number(titulosGrupo[0]?.LIMGRP || 0)
                          : totais.vlrLim || 0;

                        const duplicatasTotal = selectedClient?.codGre && selectedClient.codGre !== '0' && selectedClient.codGre !== 0 && titulosGrupo?.length > 0
                          ? Number(titulosGrupo[0]?.DUPGRP || 0)
                          : totais.salDup || 0;

                        const disponivelPedidos = (limiteTotal || 0) + (totais.salCre || 0) - (duplicatasTotal || 0);

                        return (
                          <>
                            <Row className="mb-4">
                              <Col md={4} className="text-center">
                                <div className="financial-metric">
                                  <div className="metric-value text-primary">
                                    R$ {Number(limiteTotal || 0).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                                  </div>
                                  <div className="metric-label">Limite Total</div>
                                </div>
                              </Col>
                              <Col md={4} className="text-center">
                                <div className="financial-metric">
                                  <div className="metric-value text-success">
                                    R$ {Number(totais?.salCre || 0).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                                  </div>
                                  <div className="metric-label">Saldo Crédito</div>
                                </div>
                              </Col>
                                <Col md={4} className="text-center">
                                  <div className="financial-metric">
                                    <div className="metric-value text-warning">
                                      R$ {Number(duplicatasTotal || 0).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                                    </div>
                                    <div className="metric-label">Duplicatas</div>
                                  </div>
                                </Col>
                            </Row>

                            <Row className="mb-4">
                              <Col>
                                <Card className="availability-card">
                                  <Card.Body className="text-center p-4">
                                    <h6 className="mb-3"><i className="fas fa-shopping-cart me-2"></i>DISPONÍVEL PARA PEDIDOS</h6>
                                    {!loadingTitulos && Object.values(titulosVencidos).flat().some(t => t.SALDEV > 0) ? (
                                      <div className="fs-2 text-danger fw-bold mb-2">
                                        R$ 0,00
                                      </div>
                                    ) : (
                                      <div className="fs-2 text-success fw-bold mb-2">
                                        R$ {Number(disponivelPedidos).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                                      </div>
                                    )}
                                    <small className="text-muted">
                                      {!loadingTitulos && Object.values(titulosVencidos).flat().some(t => t.SALDEV > 0) 
                                        ? 'Cliente bloqueado devido a títulos vencidos' 
                                        : 'Cliente liberado para novos pedidos'}
                                    </small>
                                  </Card.Body>
                                </Card>
                              </Col>
                            </Row>

                            <Row>
                              <Col>
                                {!loadingTitulos && Object.values(titulosVencidos).flat().some(t => t.SALDEV > 0) && 
                                 !(selectedClient?.codGre && selectedClient.codGre !== '0' && selectedClient.codGre !== 0) ? (
                                  <>
                                    <Button 
                                      variant="outline-danger" 
                                      className="w-100 text-start mb-3"
                                      onClick={() => setShowTitulos(!showTitulos)}
                                    >
                                      <i className="fas fa-exclamation-triangle me-2"></i>
                                      VER TÍTULOS VENCIDOS
                                      <i className={`fas fa-chevron-${showTitulos ? 'up' : 'down'} float-end mt-1`}></i>
                                    </Button>

                                    <Collapse in={showTitulos}>
                                      <Card className="border-0">
                                        <Card.Body className="p-0">
                                          {Object.entries(titulosVencidos).map(([codFil, titulos]) => (
                                            <div key={codFil} className="mb-3">
                                              <Card className="mb-2">
                                                <Card.Header className="bg-light">
                                                  <span className="fw-bold">FILIAL {codFil}</span>
                                                </Card.Header>
                                              </Card>
                                              <Table striped bordered hover size="sm">
                                                <thead className="table-light">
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
                                ) : !loadingTitulos && !Object.values(titulosVencidos).flat().some(t => t.SALDEV > 0) && (
                                  <div className="text-center p-3 bg-success bg-opacity-10 text-success rounded">
                                    <i className="fas fa-check-circle me-2"></i>
                                    CLIENTE LIBERADO - SEM RESTRIÇÕES
                                  </div>
                                )}
                              </Col>
                            </Row>

                            {/* Títulos do Grupo Section */}
                            {selectedClient?.codGre && selectedClient.codGre !== '0' && selectedClient.codGre !== 0 && titulosGrupo?.length > 0 && (
                              <Row className="mt-4">
                                <Col>
                                  <Card className="mb-4">
                                    <Card.Header className="section-header">
                                      <h5 className="mb-0"><i className="fas fa-users me-2"></i>GRUPO DE EMPRESA</h5>
                                    </Card.Header>
                                    <Card.Body>
                                      <Row>
                                        <Col md={6}>
                                          <div className="info-grid">
                                            <div className="info-item">
                                              <div className="info-label"><i className="fas fa-building me-2"></i>Grupo</div>
                                              <div className="info-value">{titulosGrupo[0]?.NOMGRE || 'Não informado'} ({titulosGrupo[0]?.CODGRE || '-'})</div>
                                            </div>
                                            <div className="info-item">
                                              <div className="info-label"><i className="fas fa-chart-line me-2"></i>Limite do Grupo</div>
                                              <div className="info-value">R$ {Number(titulosGrupo[0]?.LIMGRP || 0).toLocaleString('pt-BR', {minimumFractionDigits: 2})}</div>
                                            </div>
                                          </div>
                                        </Col>
                                        <Col md={6}>
                                          <div className="info-grid">
                                            <div className="info-item">
                                              <div className="info-label"><i className="fas fa-file-invoice me-2"></i>Duplicatas do Grupo</div>
                                              <div className="info-value">R$ {Number(titulosGrupo[0]?.DUPGRP || 0).toLocaleString('pt-BR', {minimumFractionDigits: 2})}</div>
                                            </div>
                                            <div className="info-item">
                                              <div className="info-label"><i className="fas fa-credit-card me-2"></i>Créditos do Grupo</div>
                                              <div className="info-value">R$ {Number(titulosGrupo[0]?.CREGRP || 0).toLocaleString('pt-BR', {minimumFractionDigits: 2})}</div>
                                            </div>
                                          </div>
                                        </Col>
                                      </Row>
                                    </Card.Body>
                                  </Card>

                                  <Button 
                                    variant="outline-primary" 
                                    className="w-100 text-start mb-3"
                                    onClick={() => setShowTitulosGrupo(!showTitulosGrupo)}
                                  >
                                    <i className="fas fa-list me-2"></i>
                                    {loadingTitulosGrupo ? (
                                      <>
                                        <span className="spinner-border spinner-border-sm me-2" role="status" />
                                        CARREGANDO DETALHES DO GRUPO...
                                      </>
                                    ) : (
                                      <>
                                        VER DETALHES COMPLETOS DO GRUPO ({titulosGrupo?.length || 0} títulos)
                                        <i className={`fas fa-chevron-${showTitulosGrupo ? 'up' : 'down'} float-end mt-1`}></i>
                                      </>
                                    )}
                                  </Button>

                                  <Collapse in={showTitulosGrupo}>
                                    <Card className="border-0">
                                      <Card.Body className="p-0">
                                        <Table striped bordered hover responsive size="sm">
                                          <thead className="table-primary">
                                            <tr>
                                              <th>Nº Título</th>
                                              <th>Descrição</th>
                                              <th>Valor (R$)</th>
                                              <th>Emissão</th>
                                              <th>Vencimento</th>
                                              <th>Forma Pag.</th>
                                              <th>Cód. Tipo de Título</th>
                                            </tr>
                                          </thead>
                                          <tbody>
                                            {titulosGrupo.map((titulo, i) => (
                                              <tr key={i}>
                                                <td>{titulo.NUMTIT || '-'}</td>
                                                <td>{titulo.DESTPT || '-'}</td>
                                                <td>{Number(titulo.VLRABE || 0).toLocaleString('pt-BR', {minimumFractionDigits: 2})}</td>
                                                <td>{titulo.DATEMI ? new Date(titulo.DATEMI).toLocaleDateString('pt-BR') : '-'}</td>
                                                <td>{titulo.DATPPT ? new Date(titulo.DATPPT).toLocaleDateString('pt-BR') : '-'}</td>
                                                <td>{titulo.DESFPG || titulo.CODFPG || '-'}</td>
                                                <td>{titulo.CODTPT || '-'}</td>
                                              </tr>
                                            ))}
                                          </tbody>
                                        </Table>
                                      </Card.Body>
                                    </Card>
                                  </Collapse>

                                  {/* Detalhes por Filial Section - Mesmo formato de quando não é grupo */}
                                  {Object.keys(titulosPorFilial).length > 0 && (
                                    <div className="mt-4">
                                      <Card>
                                        <Card.Header className="section-header">
                                          <h5 className="mb-0"><i className="fas fa-store me-2"></i>DETALHES POR FILIAL</h5>
                                        </Card.Header>
                                        <Card.Body>
                                          {Object.entries(titulosPorFilial).map(([codFil, titulos]) => {
                                            const valorTotal = titulos.reduce((sum, titulo) => sum + (Number(titulo.VLRABE) || 0), 0);
                                            const isExpanded = filiaisExpandidas[codFil];
                                            const titulosVencidos = titulos.filter(t => new Date(t.DATPPT) < new Date());
                                            const valorVencido = titulosVencidos.reduce((sum, t) => sum + (Number(t.VLRABE) || 0), 0);
                                            
                                            return (
                                              <Card key={codFil} className="mb-4 branch-card">
                                                <Card.Header className="branch-header d-flex justify-content-between align-items-center">
                                                  <h6 className="mb-0"><i className="fas fa-store me-2"></i>Filial {codFil}</h6>
                                                  <Button
                                                    variant="outline-primary"
                                                    size="sm"
                                                    onClick={() => toggleFilialExpandida(codFil)}
                                                  >
                                                    <i className={`fas fa-chevron-${isExpanded ? 'up' : 'down'} me-1`}></i>
                                                    {isExpanded ? 'OCULTAR' : 'VER TÍTULOS'}
                                                  </Button>
                                                </Card.Header>
                                                <Card.Body>
                                                  <Row className="mb-3">
                                                    <Col md={4} className="text-center">
                                                      <div className="branch-metric">
                                                        <div className="metric-value text-primary">
                                                          {titulos.length}
                                                        </div>
                                                        <div className="metric-label">Total de Títulos</div>
                                                      </div>
                                                    </Col>
                                                    <Col md={4} className="text-center">
                                                      <div className="branch-metric">
                                                        <div className="metric-value text-warning">
                                                          R$ {valorTotal.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                                                        </div>
                                                        <div className="metric-label">Valor Total</div>
                                                      </div>
                                                    </Col>
                                                    <Col md={4} className="text-center">
                                                      <div className="branch-metric">
                                                        <div className="metric-value text-danger">
                                                          R$ {valorVencido.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                                                        </div>
                                                        <div className="metric-label">Títulos Vencidos</div>
                                                      </div>
                                                    </Col>
                                                  </Row>

                                                  <Collapse in={isExpanded}>
                                                    <div>
                                                      <Card className="mb-3">
                                                        <Card.Header className="branch-subheader">
                                                          <h6 className="mb-0"><i className="fas fa-list me-2"></i>DETALHES DOS TÍTULOS</h6>
                                                        </Card.Header>
                                                        <Card.Body className="p-0">
                                                          <Table striped bordered hover responsive size="sm">
                                                            <thead className="table-light">
                                                              <tr>
                                                                <th>Nº Título</th>
                                                                <th>Descrição</th>
                                                                <th>Valor (R$)</th>
                                                                <th>Emissão</th>
                                                                <th>Vencimento</th>
                                                                <th>Forma Pag.</th>
                                                                <th>Situação</th>
                                                              </tr>
                                                            </thead>
                                                            <tbody>
                                                              {titulos.map((titulo, i) => {
                                                                const isVencido = new Date(titulo.DATPPT) < new Date();
                                                                return (
                                                                  <tr key={i} className={isVencido ? 'table-danger' : ''}>
                                                                    <td>{titulo.NUMTIT || '-'}</td>
                                                                    <td>{titulo.DESTPT || '-'}</td>
                                                                    <td>{Number(titulo.VLRABE || 0).toLocaleString('pt-BR', {minimumFractionDigits: 2})}</td>
                                                                    <td>{titulo.DATEMI ? new Date(titulo.DATEMI).toLocaleDateString('pt-BR') : '-'}</td>
                                                                    <td>{titulo.DATPPT ? new Date(titulo.DATPPT).toLocaleDateString('pt-BR') : '-'}</td>
                                                                    <td>{titulo.DESFPG || titulo.CODFPG || '-'}</td>
                                                                    <td>
                                                                      {titulo.RECSOM === 'D' ? 'DUPLICATA' : 
                                                                       titulo.RECSOM === 'C' ? 'CRÉDITO' : 
                                                                       titulo.RECSOM === 'O' ? 'OUTROS' : '-'}
                                                                      {isVencido && ' (VENCIDO)'}
                                                                    </td>
                                                                  </tr>
                                                                );
                                                              })}
                                                            </tbody>
                                                          </Table>
                                                        </Card.Body>
                                                      </Card>
                                                    </div>
                                                  </Collapse>
                                                </Card.Body>
                                              </Card>
                                            );
                                          })}
                                        </Card.Body>
                                      </Card>
                                    </div>
                                  )}
                                </Col>
                              </Row>
                            )}
                          </>
                        );
                      })()}
                    </Card.Body>
                  </Card>
                </Col>
              </Row>

              {/* Client Details Sections */}
              <Row>
                <Col md={6}>
                  {/* General Information */}
                  <Card className="mb-4">
                    <Card.Header className="section-header">
                      <h5 className="mb-0"><i className="fas fa-info-circle me-2"></i>DADOS GERAIS</h5>
                    </Card.Header>
                    <Card.Body>
                      <div className="info-grid">
                        <div className="info-item">
                          <div className="info-label"><i className="fas fa-hashtag me-2"></i>Código</div>
                          <div className="info-value">{selectedClient.codCli}</div>
                        </div>
                        <div className="info-item">
                          <div className="info-label"><i className="fas fa-user me-2"></i>Nome</div>
                          <div className="info-value">{selectedClient.nomCli}</div>
                        </div>
                        <div className="info-item">
                          <div className="info-label"><i className="fas fa-tag me-2"></i>Tipo</div>
                          <div className="info-value">{selectedClient.tipCli === 'F' ? 'Pessoa Física' : 'Pessoa Jurídica'}</div>
                        </div>
                        <div className="info-item">
                          <div className="info-label"><i className="fas fa-id-card me-2"></i>CPF/CNPJ</div>
                          <div className="info-value">{numCgcCpf || selectedClient.numCgc || 'Não informado'}</div>
                        </div>
                        <div className="info-item">
                          <div className="info-label"><i className="fas fa-key me-2"></i>Código GRE</div>
                          <div className="info-value">
                            {selectedClient.codGre || 'Não disponível'}
                          </div>
                        </div>
                      </div>
                    </Card.Body>
                  </Card>

                  {/* Contact Information */}
                  <Card className="mb-4">
                    <Card.Header className="section-header">
                      <h5 className="mb-0"><i className="fas fa-address-book me-2"></i>CONTATOS</h5>
                    </Card.Header>
                    <Card.Body>
                      <div className="info-grid">
                        <div className="info-item">
                          <div className="info-label"><i className="fas fa-phone me-2"></i>Telefone</div>
                          <div className="info-value">{selectedClient.fonCli || 'Não informado'}</div>
                        </div>
                        <div className="info-item">
                          <div className="info-label"><i className="fas fa-envelope me-2"></i>Email</div>
                          <div className="info-value">{selectedClient.intNet || 'Não informado'}</div>
                        </div>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>

                <Col md={6}>
                  {/* Address Information */}
                  <Card className="mb-4">
                    <Card.Header className="section-header">
                      <h5 className="mb-0"><i className="fas fa-map-marker-alt me-2"></i>ENDEREÇO</h5>
                    </Card.Header>
                    <Card.Body>
                      <div className="info-grid">
                        <div className="info-item">
                          <div className="info-label"><i className="fas fa-road me-2"></i>Logradouro</div>
                          <div className="info-value">{selectedClient.endCli || 'Não informado'}</div>
                        </div>
                        <div className="info-item">
                          <div className="info-label"><i className="fas fa-building me-2"></i>Número</div>
                          <div className="info-value">{selectedClient.nenCli || 'Não informado'}</div>
                        </div>
                        <div className="info-item">
                          <div className="info-label"><i className="fas fa-map me-2"></i>Bairro</div>
                          <div className="info-value">{selectedClient.baiCli || 'Não informado'}</div>
                        </div>
                        <div className="info-item">
                          <div className="info-label"><i className="fas fa-mail-bulk me-2"></i>CEP</div>
                          <div className="info-value">{selectedClient.cepCli || 'Não informado'}</div>
                        </div>
                        <div className="info-item">
                          <div className="info-label"><i className="fas fa-city me-2"></i>Cidade/UF</div>
                          <div className="info-value">{selectedClient.cidCli || 'Não informado'}/{selectedClient.sigUfs || 'Não informado'}</div>
                        </div>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>

              {/* Branch Details Section - Mostrar apenas quando NÃO for grupo */}
              {selectedClient?.historicoPorFilial?.length > 0 && 
               !(selectedClient?.codGre && selectedClient.codGre !== '0' && selectedClient.codGre !== 0) && (
                <Row className="mt-4">
                  <Col>
                    <Card>
                      <Card.Header className="section-header">
                        <h5 className="mb-0"><i className="fas fa-store me-2"></i>DETALHES POR FILIAL</h5>
                      </Card.Header>
                      <Card.Body>
                        {selectedClient.historicoPorFilial.map((hist, index) => (
                          <Card key={index} className="mb-4 branch-card">
                            <Card.Header className="branch-header">
                              <h6 className="mb-0"><i className="fas fa-store me-2"></i>Filial {hist.codFil}</h6>
                            </Card.Header>
                            <Card.Body>
                              <Row className="mb-3">
                                <Col md={4} className="text-center">
                                  <div className="branch-metric">
                                    <div className="metric-value text-primary">
                                      R$ {Number(hist.vlrLim || 0).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                                    </div>
                                    <div className="metric-label">Limite Aprovado</div>
                                  </div>
                                </Col>
                                <Col md={4} className="text-center">
                                  <div className="branch-metric">
                                    <div className="metric-value text-success">
                                      R$ {Number(hist.salCre || 0).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                                    </div>
                                    <div className="metric-label">Saldo Crédito</div>
                                  </div>
                                </Col>
                                <Col md={4} className="text-center">
                                  <div className="branch-metric">
                                    <div className="metric-value text-warning">
                                      R$ {Number(hist.salDup || 0).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                                    </div>
                                    <div className="metric-label">Duplicatas</div>
                                  </div>
                                </Col>
                              </Row>

                              <Row>
                                <Col md={6}>
                                  <Card className="h-100">
                                    <Card.Header className="branch-subheader">
                                      <h6 className="mb-0"><i className="fas fa-file-invoice me-2"></i>Última Nota Fiscal</h6>
                                    </Card.Header>
                                    <Card.Body>
                                      <div className="branch-info">
                                        <div><strong>Número:</strong> {hist.ultNfv || 'N/A'}</div>
                                        <div><strong>Data:</strong> {hist.datUfa || 'N/A'}</div>
                                      </div>
                                    </Card.Body>
                                  </Card>
                                </Col>
                                <Col md={6}>
                                  <Card className="h-100">
                                    <Card.Header className="branch-subheader">
                                      <h6 className="mb-0"><i className="fas fa-shopping-cart me-2"></i>Último Pedido</h6>
                                    </Card.Header>
                                    <Card.Body>
                                      <div className="branch-info">
                                        <div><strong>Valor:</strong> R$ {Number(hist.vlrUpe || 0).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>
                                        <div><strong>Data:</strong> {hist.datUpe || 'N/A'}</div>
                                      </div>
                                    </Card.Body>
                                  </Card>
                                </Col>
                              </Row>
                            </Card.Body>
                          </Card>
                        ))}
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>
              )}

              {/* Pedidos Section - Nova seção */}
              <Row className="mt-4">
                <Col>
                  <Card>
                    <Card.Header className="section-header">
                      <h5 className="mb-0"><i className="fas fa-shopping-cart me-2"></i>PEDIDOS</h5>
                    </Card.Header>
                    <Card.Body>
                      <Button 
                        variant="outline-primary" 
                        className="w-100 text-start mb-3"
                        onClick={() => setShowPedidos(!showPedidos)}
                      >
                        <i className="fas fa-list me-2"></i>
                        {loadingPedidos ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status" />
                            CARREGANDO PEDIDOS...
                          </>
                        ) : (
                          <>
                            VER PEDIDOS ({pedidos?.length || 0})
                            <i className={`fas fa-chevron-${showPedidos ? 'up' : 'down'} float-end mt-1`}></i>
                          </>
                        )}
                      </Button>

                      <Collapse in={showPedidos}>
                        <Card className="border-0">
                          <Card.Body className="p-0">
                            {pedidos?.length > 0 ? (
                              <Table striped bordered hover responsive size="sm">
                                <thead className="table-primary">
                                  <tr>
                                    <th>CODEMP</th>
                                    <th>CODFIL</th>
                                    <th>NUMPED</th>
                                    <th>SEQIPD</th>
                                    <th>CODCLI</th>
                                    <th>NOMCLI</th>
                                    <th>CODGRE</th>
                                    <th>NOMGRE</th>
                                    <th>DATEMI</th>
                                    <th>CODPRO</th>
                                    <th>CODDER</th>
                                    <th>CPLIPD</th>
                                    <th>QTDPED</th>
                                    <th>QTDABE</th>
                                    <th>QTDCAN</th>
                                    <th>QTDFAT</th>
                                    <th>PREUNI</th>
                                    <th>NUMNFV</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {pedidos.map((pedido, i) => (
                                    <tr key={i}>
                                      <td>{pedido.CODEMP || '-'}</td>
                                      <td>{pedido.CODFIL || '-'}</td>
                                      <td>{pedido.NUMPED || '-'}</td>
                                      <td>{pedido.SEQIPD || '-'}</td>
                                      <td>{pedido.CODCLI || '-'}</td>
                                      <td>{pedido.NOMCLI || '-'}</td>
                                      <td>{pedido.CODGRE || '-'}</td>
                                      <td>{pedido.NOMGRE || '-'}</td>
                                      <td>{pedido.DATEMI ? new Date(pedido.DATEMI).toLocaleDateString('pt-BR') : '-'}</td>
                                      <td>{pedido.CODPRO || '-'}</td>
                                      <td>{pedido.CODDER || '-'}</td>
                                      <td>{pedido.CPLIPD || '-'}</td>
                                      <td>{pedido.QTDPED || '-'}</td>
                                      <td>{pedido.QTDABE || '-'}</td>
                                      <td>{pedido.QTDCAN || '-'}</td>
                                      <td>{pedido.QTDFAT || '-'}</td>
                                      <td>{pedido.PREUNI ? Number(pedido.PREUNI).toLocaleString('pt-BR', {minimumFractionDigits: 2}) : '-'}</td>
                                      <td>{pedido.NUMNFV || '-'}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </Table>
                            ) : (
                              !loadingPedidos && (
                                <div className="text-center p-4 text-muted">
                                  <i className="fas fa-info-circle me-2"></i>
                                  Nenhum pedido encontrado
                                </div>
                              )
                            )}
                          </Card.Body>
                        </Card>
                      </Collapse>
                    </Card.Body>
                  </Card>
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
