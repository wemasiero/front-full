import { useEffect, useState, useContext } from "react";
import { AuthContext } from "../../../AuthContext";
import {
  Container,
  Row,
  Col,
  Form,
  Button,
  Table,
  Spinner,
} from "react-bootstrap";
import { toast, Toaster } from "sonner";
import PageTitle from "../../../components/layout/PageTitle";
import { GetAcompanhamentoPedidosDB } from "../../../services/api";

const CustomersOrders = () => {
  const { username, password } = useContext(AuthContext);
  const [codEmpresa, setCodEmpresa] = useState("");
  const [codFilial, setCodFilial] = useState("");
  const [database, setDatabase] = useState("");
  const today = new Date().toISOString().split("T")[0];
  const [codRepresentante, setCodRepresentante] = useState("");
  const [nomeCliente, setNomeCliente] = useState("");
  const [codGrupo, setCodGrupo] = useState("");
  const [numCgcCpf, setCgcCpf] = useState("");
  const [loadingApi, setLoadingApi] = useState(false);
  const [dados, setDados] = useState([]);

  const formatDateToMMDDYYYY = (dateString) => {
    if (!dateString) return "";
    const [year, month, day] = dateString.split("-");
    return `${month}/${day}/${year}`;
  };

  const formatCurrency = (value) => {
    if (value === null || value === undefined) return "-";
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  useEffect(() => {
    if (localStorage.getItem("ewa_codEmpresa")) {
      setCodEmpresa(localStorage.getItem("ewa_codEmpresa"));
      setCodFilial(localStorage.getItem("ewa_codFilial"));
      setCodRepresentante(localStorage.getItem("ewa_codRepresentante"));
    }
  }, []);

  const handleBuscarPedidos = async () => {
    if (!database) {
      toast.error("Informe a Data para consulta!");
      return;
    }

    setLoadingApi(true);
    try {
      const datanova = formatDateToMMDDYYYY(database.toString());

      const dadosApi = await GetAcompanhamentoPedidosDB(
        codEmpresa,
        codFilial,
        datanova,
        codRepresentante,
        numCgcCpf,
        nomeCliente,
        codGrupo
      );

      setDados(dadosApi);
      console.log(dadosApi);
      console.log(
        codEmpresa,
        codFilial,
        database,
        codRepresentante,
        numCgcCpf,
        nomeCliente,
        codGrupo,
        datanova
      );

      toast.success("Busca concluída!");
    } catch (err) {
      toast.error("Erro na conexão para buscar informações dos pedidos");
    } finally {
      setLoadingApi(false);
    }
  };

  return (
    <Container
      className="container-fluid"
      style={{ fontFamily: "system-ui, -apple-system, sans-serif" }}
    >
      <br />
      <PageTitle title="Pedidos" subtitle="Pedidos" />
      <br />
      <Toaster />

      {/* Filtros */}
      <Row className="g-3 align-items-end">
        <Col xs={12} sm={6} md={2}>
          <Form.Group controlId="codFilial">
            <Form.Label className="text-start w-100">FILIAL</Form.Label>
            <Form.Control
              type="text"
              onChange={(e) => setCodFilial(e.target.value)}
              value={codFilial}
              required
            />
          </Form.Group>
        </Col>

        <Col xs={12} sm={6} md={2}>
          <Form.Group controlId="dataPedido">
            <Form.Label className="text-start w-100">DATA</Form.Label>
            <Form.Control
              type="date"
              onChange={(e) => setDatabase(e.target.value)}
              value={database}
              max={today}
              required
            />
          </Form.Group>
        </Col>

        <Col xs={12} sm={6} md={2}>
          <Form.Group controlId="numCgcCpf">
            <Form.Label className="text-start w-100">
              CPF / CNPJ CLIENTE
            </Form.Label>
            <Form.Control
              type="text"
              onChange={(e) => setCgcCpf(e.target.value)}
              value={numCgcCpf}
            />
          </Form.Group>
        </Col>

        <Col xs={12} sm={6} md={4}>
          <Form.Group controlId="nomeCliente">
            <Form.Label className="text-start w-100">
              NOME DO CLIENTE
            </Form.Label>
            <Form.Control
              type="text"
              onChange={(e) => setNomeCliente(e.target.value)}
              value={nomeCliente}
            />
          </Form.Group>
        </Col>

        <Col xs={12} sm={6} md={2}>
          <Form.Group controlId="codGrupo">
            <Form.Label className="text-start w-100">GRUPO CLIENTE</Form.Label>
            <Form.Control
              type="text"
              onChange={(e) => setCodGrupo(e.target.value)}
              value={codGrupo}
            />
          </Form.Group>
        </Col>
      </Row>

      {/* Botão */}
      <Row className="mt-3">
        <Col>
          <div className="d-flex justify-content-end">
            <Button variant="primary" onClick={handleBuscarPedidos}>
              BUSCAR
            </Button>
          </div>
        </Col>
      </Row>

      <br />

      {/* Loading ou tabela */}
      {loadingApi ? (
        <div className="loading-container my-4 text-center">
          <Spinner animation="border" />
          <p className="loading-text pulse-loading">
            Buscando informações do cliente...
          </p>
        </div>
      ) : (
        <div className="row">
          <div className="col-md-12">
            {dados && dados.length > 0 ? (
              dados.map((pedido, index) => (
                <div key={index} className="mb-4 card shadow-sm">
                  <div className="card-header bg-light">
                    <h5 className="mb-0">
                      Pedido #{pedido.NUMPED ?? index + 1} -{" "}
                      {pedido.NOMCLI ?? "Cliente"}
                    </h5>
                  </div>
                  <div className="card-body">
                    <Table striped bordered hover>
                      <tbody>
                        {Object.entries(pedido).map(([key, value]) => (
                          <tr key={key}>
                            <td>
                              <strong>{key}</strong>
                            </td>
                            <td>
                              {value !== null && value !== undefined
                                ? value
                                : "-"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>
                </div>
              ))
            ) : (
              /*
              <Table striped bordered hover className="mt-4">
                <thead>
                  <tr>
                    {Object.keys(dados[0]).map((col) => (
                      <th key={col}>{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {dados.map((row, index) => (
                    <tr key={index}>
                      {Object.keys(row).map((col) => (
                        <td key={col}>
                          {typeof row[col] === "number"
                            ? formatCurrency(row[col])
                            : row[col] ?? "-"}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </Table>
              */

              <p>Nenhum pedido encontrado.</p>
            )}
          </div>
        </div>
      )}
    </Container>
  );
};

export default CustomersOrders;
