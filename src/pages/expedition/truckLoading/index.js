import { useState, useContext, useRef, useEffect } from "react";
import PageTitle from "../../../components/layout/PageTitle";
import { Container, Form, Button, Table } from "react-bootstrap";
import {
  GetAnaliseCreditoDB,
  GetViewExpedicaoDB,
  postLeituraExpedicaoDB,
} from "../../../services/api";
import { AuthContext } from "../../../AuthContext";
import { toast } from "sonner";

const TruckLoading = () => {
  const { decryptText } = useContext(AuthContext);
  const [codEmpresa, setCodEmpresa] = useState("");
  const [codFilial, setCodFilial] = useState("");
  const [numeroPedido, setNumeroPedido] = useState("");
  const [desabilitado, setDesabilitado] = useState(false);  

  const [dados, setDados] = useState([]);
  const [codBarras, setCodBarras] = useState([]);
  const [retorno, setRetorno] = useState([]);
  const fieldCodBarras = useRef(null);

  function handleVoltar() {
    fieldCodBarras.current.focus();
    setCodBarras("");
  }

  useEffect(() => {
    if (localStorage.getItem("ewa_codEmpresa")) {
      setCodEmpresa(localStorage.getItem("ewa_codEmpresa"));
      setCodFilial(localStorage.getItem("ewa_codFilial"));
    }
  }, [decryptText]);

  const handleBuscarPedidos = async (e) => {
    if (!codFilial) {
      setRetorno("ERRO: Informe o código da filial");
      return;
    }

    if (!numeroPedido) {
      setRetorno("ERRO: Informe o número do pedido");
      return;
    } else {
      const analise = await GetAnaliseCreditoDB(
        codEmpresa,
        codFilial,
        numeroPedido
      );

      if (analise) {
        alert(
          "O PEDIDO NÃO PODE SER CARREGADO PORQUE HÁ PENDÊNCIAS FINANCEIRAS"
        );
      } else {
        try {
          const data = await GetViewExpedicaoDB(
            codEmpresa,
            codFilial,
            numeroPedido
          );
          if (data.erroExecucao) {
            toast(data.erroExecucao);
          } else {
            setDados(data);
          }
        } catch (err) {
          toast("Erro na conexão para buscar informações do pedido");
        }
      }
    }
  };

  const handlePostLeituraExpedicaoDB = async (e) => {
    if (!codBarras) {
      setRetorno("ERRO: Informe o código de barras");
      return;
    } else {
      setDesabilitado(true);
      const codBarrasCorrigido =
        codBarras.length === 13 ? codBarras.slice(0, 12) : codBarras;

      try {
        const retornoLeitura = await postLeituraExpedicaoDB(
          codEmpresa,
          codFilial,
          numeroPedido,
          codBarrasCorrigido
        );

        setCodBarras("");
        setDesabilitado(false);        
        setRetorno(retornoLeitura);

        /* handleBuscarPedidos(); */
        const data = await GetViewExpedicaoDB(
          codEmpresa,
          codFilial,
          numeroPedido
        );

        setDados(data);

        fieldCodBarras.current.focus();
      } catch (err) {
        toast("Erro na conexão para buscar informações do código de barras");
      }

      handleVoltar();
      
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handlePostLeituraExpedicaoDB();
    }
  };

  return (
    <Container className="container-fluid">
      <br></br>
      <PageTitle title="Expedição" subtitle="Carregamento" />
      <br></br>
      <div className="row">
        <div className="col-xs-6 col-md-6">
          <div className="d-flex gap-3">
            <Form.Group controlId="codFilial" className="col-md-2">
              <Form.Label className="text-start d-block">
                <i className="bi bi-building me-2"></i>FILIAL
              </Form.Label>
              <Form.Control
                type="text"
                placeholder="FILIAL"
                value={codFilial}
                onChange={(e) => setCodFilial(e.target.value)}
                required
                autoComplete="off"
                className={
                  !codFilial && retorno.includes("FILIAL") ? "is-invalid" : ""
                }
              />
            </Form.Group>
            <Form.Group controlId="numeroPedido" className="col-md-5">
              <Form.Label className="text-start d-block">
                <i className="bi bi-file-earmark-text me-2"></i>PEDIDO
              </Form.Label>
              <Form.Control
                type="text"
                placeholder=""
                value={numeroPedido}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, "");
                  setNumeroPedido(value);
                }}
                required
                autoComplete="off"
                className={
                  !numeroPedido && retorno.includes("PEDIDO")
                    ? "is-invalid"
                    : ""
                }
              />
            </Form.Group>
            <Button
              variant="primary"
              type="submit"
              className="align-self-end"
              onClick={handleBuscarPedidos}
            >
              BUSCAR
            </Button>
          </div>
        </div>

        <div className="row">
          <br></br>
        </div>

        {dados && dados.length > 0 && (
          <div className="row mt-3">
            <div className="col-md-4">
              <Form.Group controlId="codBarras">
                <Form.Label className="text-start d-block">
                  <i className="bi bi-upc-scan me-2"></i>CÓDIGO DE BARRAS
                </Form.Label>
                <Form.Control
                  name="codBarras"
                  placeholder="Digite ou escaneie o código"
                  ref={fieldCodBarras}
                  type="text"
                  value={codBarras}
                  onBlur={handleKeyDown}
                  onKeyDown={handleKeyDown}
                  onChange={(e) => setCodBarras(e.target.value)}
                  autoComplete="off"
                  className={
                    !codBarras && retorno.includes("BARRAS") ? "is-invalid" : ""
                  }
                  autoFocus
                />
              </Form.Group>
            </div>
            <div className="col-md-8">
              <Form.Group controlId="retorno">
                <Form.Label className="text-start d-block">STATUS</Form.Label>
                <Form.Control
                  type="text"
                  placeholder=""
                  value={retorno}
                  onFocus={handleVoltar}
                  onChange={(e) => setRetorno(e.target.value)}
                  readOnly
                  className={
                    retorno.includes("ERRO")
                      ? "text-danger"
                      : retorno.includes("SUCESSO")
                      ? "text-success"
                      : ""
                  }
                />
              </Form.Group>
            </div>
          </div>
        )}

        <div className="row">
          <div className="col-md-12">
            {dados && dados.length > 0 && (
              <Table striped bordered hover className="mt-4">
                <thead>
                  <tr>
                    <th>Código</th>
                    <th>Produto</th>
                    <th>Múltiplo</th>
                    <th>Em Aberto</th>
                    <th>Carregado</th>
                    <th>Pendente</th>
                  </tr>
                </thead>
                <tbody>
                  {dados.map((pedido, index) => (
                    <tr key={index}>
                      <td>{pedido.CodPro}</td>
                      <td>{pedido.CplIpd}</td>
                      <td>{pedido.USU_QtdMul}</td>
                      <td>{pedido.QtdAbe}</td>
                      <td>{pedido.QtdCar}</td>
                      <td>
                        {pedido.QtdAbe === 0
                          ? 0
                          : (pedido.QtdAbe * pedido.USU_QtdMul ?? 0) - (pedido.QtdCar ?? 0)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </div>
        </div>
      </div>
    </Container>
  );
};

export default TruckLoading;
