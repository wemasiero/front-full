import { useState, useEffect, useContext } from "react";
import PageTitle from "../../components/layout/PageTitle";
import { AuthContext } from "../../AuthContext";
import { useNavigate } from "react-router-dom";
import { Form, Button, Container } from "react-bootstrap";
import { toast, Toaster } from "sonner";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const { login } = useContext(AuthContext);
  const [loadingApi, setLoadingApi] = useState(false);
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    setLoadingApi(true); // começa o loading

    try {
      login(username, password);
    } catch (err) {
      toast("Erro na conexão para buscar informações do cliente");
    } finally {
      setLoadingApi(false); // começa o loading
    }
  };

  useEffect(() => {
    if (localStorage.getItem("ewa_username")) {
      navigate("/");
    }
  }, [navigate]);

  return (
    <Container className="d-flex justify-content-center align-items-center vh-100">
      {loadingApi ? (
        <div className="text-center my-4">
          <span className="spinner-border text-primary" role="status" />
          <p>Carregando dados...</p>
        </div>
      ) : (
        <Form
          onSubmit={handleLogin}
          className="w-50 p-4 border rounded card shadow p-4"
        >
          <PageTitle title="Login" className="text-center" />
          <Toaster />
          <Form.Group controlId="formBasicEmail">
            <Form.Label></Form.Label>
            <Form.Control
              type="text"
              placeholder="usuário"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </Form.Group>

          <Form.Group controlId="formBasicPassword">
            <Form.Label></Form.Label>
            <Form.Control
              type="password"
              placeholder="senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </Form.Group>

          <Button variant="primary" type="submit" className="w-100 mt-3">
            Entrar
          </Button>
        </Form>
      )}
    </Container>
  );
};

export default Login;
