import axios from "axios";
import { toast } from "sonner";

let apiUrl = 0;

if (process.env.NODE_ENV === "development") {
  apiUrl = "https://localhost:44371/Api";
} else if (process.env.NODE_ENV === "production") {
  apiUrl = "http://179.190.19.6:85/Api";
}

const api = axios.create({
  baseURL: apiUrl,
});

export const userLoginParams = async (username, password) => {
  try {
    const response = await api.post(
      `/Login`,
      {},
      { params: { username, password } }
    );

    return response.data;
  } catch (error) {
    toast("Erro ao conectar à API");
  }
};

export const getClientes = async (
  username,
  password,
  codEmpresa,
  codFilial,
  limitePagina,
  numCgcCpf
) => {
  try {
    const response = await api.post(
      `/GetClientes`,
      {},
      {
        params: {
          username,
          password,
          codEmpresa,
          codFilial,
          limitePagina,
          numCgcCpf,
        },
      }
    );

    return response.data;
  } catch (error) {
    toast("Erro ao conectar à API");
  }
};

export const getEstoques = async (
  username,
  password,
  codEmpresa,
  codProduto,
  codDerivacao,
  codDeposito,
  ignLote
) => {              
  try {
    const response = await api.post(
      `/GetEstoques`,
      {},
      {
        params: {
          username,
          password,
          codEmpresa,
          codProduto,
          codDerivacao,
          codDeposito,
          ignLote,
        },
      }
    );

    return response.data;
  } catch (error) {
    toast("Erro ao conectar à API");
  }
};

export const getViewExpedicao = async (
  username,
  password,
  codEmpresa,
  codFilial,
  numPedido
) => {
  try {
    const response = await api.post(
      `/GetViewExpedicao`,
      {},
      {
        params: {
          username,
          password,
          codEmpresa,
          codFilial,
          numPedido,
        },
      }
    );

    return response.data;
  } catch (error) {
    toast("Erro ao conectar à API");
  }
};

export const postLeituraExpedicao = async (
  username,
  password,
  codEmpresa,
  codFilial,
  numPedido,
  codBarras
) => {
  try {
    const response = await api.post(
      `/PostLeituraExpedicao`,
      {},
      {
        params: {
          username,
          password,
          codEmpresa,
          codFilial,
          numPedido,
          codBarras,
        },
      }
    );

    return response.data;
  } catch (error) {
    toast("Erro ao conectar à API");
  }
};

export default api;
