import { useState, useContext, useRef, useEffect } from "react";
import PageTitle from "../../../components/layout/PageTitle";
import { Container, Form, Button, Table } from "react-bootstrap";
import { getViewExpedicao, postLeituraExpedicao } from "../../../services/api";
import { AuthContext } from "../../../AuthContext";
import { toast } from "sonner";

const TruckLoading = () => {
  const { decryptText, username, password } = useContext(AuthContext);
  const [codEmpresa, setCodEmpresa] = useState("");
  const [codFilial, setCodFilial] = useState("");
  const [numeroPedido, setNumeroPedido] = useState(""); 

  const [dados, setDados] = useState([]);
  const [codBarras, setCodBarras] = useState([]);
  const [retorno, setRetorno] = useState([]);
  const fieldCodBarras = useRef(null);
 
  function handleVoltar() {
    fieldCodBarras.current.focus();
    setCodBarras("");
  }

  useEffect(() => {
  if(localStorage.getItem('ewa_codEmpresa')){
      setCodEmpresa(localStorage.getItem("ewa_codEmpresa"));
      setCodFilial(localStorage.getItem("ewa_codFilial"));
    }
  },[decryptText]);

  const handleBuscarPedidos = async (e) => {
    if(!codFilial){
      setRetorno('ERRO: Informe o código da filial');
      return;
    }

    if (!numeroPedido) {
      setRetorno('ERRO: Informe o número do pedido');
      return;
    } else {
      try {
        const data = await getViewExpedicao(
          username,
          password,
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
  };

  const handlePostLeituraExpedicao = async (e) => {
    if (!codBarras) {
        setRetorno('ERRO: Informe o código de barras');
        return;
    } else {
      try {
        const retornoLeitura = await postLeituraExpedicao(
          username,
          password,
          codEmpresa,
          codFilial,
          numeroPedido,
          codBarras
        );

        if (retornoLeitura.erroExecucao) {
          toast(retornoLeitura.erroExecucao);
        } else {
          setRetorno('SUCESSO: ' + retornoLeitura.result.retorno);
          handleBuscarPedidos();
          setCodBarras('');
          fieldCodBarras.current.focus();
        }
      } catch (err) {
        toast("Erro na conexão para buscar informações do código de barras");
      }

      handleVoltar();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handlePostLeituraExpedicao();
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
                className={!codFilial && retorno.includes('FILIAL') ? 'is-invalid' : ''}
              />
            </Form.Group>
            <Form.Group controlId="numeroPedido" className="col-md-5">
              <Form.Label className="text-start d-block">
                <i className="bi bi-file-earmark-text me-2"></i>PEDIDO
              </Form.Label>
              <Form.Control
                type="text"
                placeholder="00000000"
                value={numeroPedido}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '');
                  setNumeroPedido(value);
                }}
                required
                autoComplete="off"
                className={!numeroPedido && retorno.includes('PEDIDO') ? 'is-invalid' : ''}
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
                className={!codBarras && retorno.includes('BARRAS') ? 'is-invalid' : ''}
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
                className={retorno.includes('ERRO') ? 'text-danger' :
                          retorno.includes('SUCESSO') ? 'text-success' : ''}
              />
            </Form.Group>
          </div>
        </div>

        <div className="row">
          <div className="col-md-12">
            {dados?.result?.retorno && (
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
                  {dados.result.retorno.map((pedido, index) => (
                    <tr key={index}>
                      <td>{dados.result.retorno[index].codPro}</td>
                      <td>{dados.result.retorno[index].cplIpd}</td>
                      <td>{dados.result.retorno[index].qtdMul}</td>
                      <td>{dados.result.retorno[index].qtdAbe}</td>
                      <td>{dados.result.retorno[index].qtdCar}</td>
                      <td>
                        {(dados.result.retorno[index].qtdAbe !== 0 &&
                          dados.result.retorno[index].qtdAbe -
                          dados.result.retorno[index].qtdCar) ||
                          0}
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
