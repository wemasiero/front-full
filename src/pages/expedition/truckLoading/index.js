import { useState, useContext, useRef, useEffect } from "react";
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
      setRetorno('INFORME O CÓDIGO DA FILIAL!');      
    }

    if (!numeroPedido) {
      setRetorno('INFORME O NÚMERO DO PEDIDO!');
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
        setRetorno('INFORME O CÓDIGO DE BARRAS!');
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
          setRetorno(retornoLeitura.result.retorno);
          handleBuscarPedidos();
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
      <h2>PLUMATEX | EXPEDIÇÃO</h2>
      <br></br>
      <div className="row">
        <div className="col-xs-6 col-md-6">
          <div className="d-flex gap-3">
            <Form.Group controlId="codFilial" className="col-md-2">
              <Form.Label className="text-start d-block">FILIAL</Form.Label>
              <Form.Control
                type="text"
                placeholder="FILIAL"
                value={codFilial}
                onChange={(e) => setCodFilial(e.target.value)}
                required
                autoComplete="off"
              />
            </Form.Group>
            <Form.Group controlId="numeroPedido" className="col-md-5">
              <Form.Label className="text-start d-block">PEDIDO</Form.Label>
              <Form.Control
                type="text"
                placeholder="PEDIDO"
                value={numeroPedido}
                onChange={(e) => setNumeroPedido(e.target.value)}
                required
                autoComplete="off"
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

        <div className="row">
          <div className="col-md-4">
            <Form.Group controlId="codBarras">
              <Form.Control
                name="codBarras"
                placeholder="CÓDIGO DE BARRAS"
                ref={fieldCodBarras}
                type="number"
                value={codBarras}
                onBlur={handleKeyDown}
                onKeyDown={handleKeyDown}
                onChange={(e) => setCodBarras(e.target.value)}
                autoComplete="off"
              />
            </Form.Group>
          </div>
          <div className="col-md-8">
            <Form.Group controlId="retorno">
              <Form.Control
                type="text"
                placeholder="RETORNO"
                value={retorno}
                onFocus={handleVoltar}
                onChange={(e) => setRetorno(e.target.value)}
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
